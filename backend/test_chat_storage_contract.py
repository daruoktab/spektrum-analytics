"""Offline HTTP contracts against the application's real embedded SurrealKV store.

Run from the repository root: python -m unittest -v backend.test_chat_storage_contract
"""

import hashlib
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Event
from unittest.mock import patch

from fastapi.testclient import TestClient

# A standalone run must not read a developer's API key or deployment settings.
with patch.dict(os.environ, {"PYTHON_DOTENV_DISABLED": "1", "PAGES_ORIGIN": ""}):
    from . import app as service
    from . import gemini, uploads
    from .upload_decisions import UploadPlan


API = "/api/uploads"
TOKEN_A, TOKEN_B, TOKEN_EMPTY = (digit * 64 for digit in "abc")
ACCESS = {"Authorization": "Bearer synthetic-access-code"}
SHARED = b"Synthetic shared memo: the lantern is made of cobalt.\n"
ALPHA = b"Synthetic alpha memo: the orchard grows apricots.\n"
BETA = b"Synthetic beta memo: the meadow grows bluebells.\n"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def fake_embeddings(texts):
    return [[1.0] + [0.0] * (uploads.DIM - 1) for _ in texts]


def fake_synthesis(_question, _decision, evidence, *_args, **_kwargs):
    ids = [row["id"] for row in evidence]
    return uploads.UploadInterpretation(
        commentary="Synthetic evidence: " + " ".join(f"[{i}]" for i in ids),
        evidence_ids=ids,
    )


class ChatStorageContractTest(unittest.TestCase):
    def setUp(self):
        folder = self.enterContext(tempfile.TemporaryDirectory(prefix="spektrum-chat-contract-"))
        self.database = Path(folder).resolve() / "test.surrealkv"
        self.enterContext(patch.object(service, "database", self.database))
        self.enterContext(patch.dict(os.environ, {
            "SPEKTRUM_ACCESS_CODE": ACCESS["Authorization"].removeprefix("Bearer "),
            "SPEKTRUM_UPLOAD_TTL_HOURS": "24",
            "SPEKTRUM_MAX_UPLOADS": "64",
            "GEMINI_API_KEY": "synthetic-provider-key",
        }))
        gemini.readiness.reset()
        self.addCleanup(gemini.readiness.reset)
        self.enterContext(patch.object(gemini, "probe_provider", return_value=None))
        self.embedding = self.enterContext(patch.object(uploads, "embed", side_effect=fake_embeddings))
        self.route = self.enterContext(patch.object(
            uploads, "decide_upload",
            return_value=UploadPlan(action="summarize", model="synthetic-router", language="en"),
        ))
        self.synthesis = self.enterContext(patch.object(uploads, "ask_for_synthesis", side_effect=fake_synthesis))
        # Patch only external-provider seams; fail closed if another path tries to use a real SDK.
        self.enterContext(patch.object(
            gemini.genai, "Client", side_effect=AssertionError("Real provider is not allowed"),
        ))

    def test_clear_retries_an_aborted_transaction_once_in_the_same_scope(self):
        with TestClient(service.app) as client:
            self.upload(client, TOKEN_A, "a.txt", ALPHA)
            self.upload(client, TOKEN_B, "b.txt", BETA)
            store = service.app.state.uploads
            original, attempts = store.query, []

            def abort_once(sql, variables=None):
                attempts.append(variables["scope"])
                if len(attempts) == 1:
                    raise uploads.EvidenceQueryError("The query was not executed due to a failed transaction")
                return original(sql, variables)

            with patch.object(store, "query", side_effect=abort_once):
                self.assert_status(self.post(client, TOKEN_A, "/clear"))
            self.assertEqual(attempts, [digest(TOKEN_A.encode())] * 2)
            self.assertEqual(self.library(client, TOKEN_A), [])
            self.assertEqual(len(self.library(client, TOKEN_B)), 1)

    def post(self, client, token, path="", **kwargs):
        headers = ACCESS | {"X-Chat-Token": token} | kwargs.pop("headers", {})
        return client.post(API + path, headers=headers, **kwargs)

    def assert_status(self, response, expected=200):
        self.assertEqual(response.status_code, expected, response.text)
        return response

    def upload(self, client, token, name, data):
        response = self.post(client, token, headers={
            "X-Filename": name, "X-Use-Google": "1", "Content-Type": "application/octet-stream",
        }, content=data)
        receipt = self.assert_status(response).json()
        self.assertEqual((receipt["doc"], receipt["name"], receipt["model"]), (digest(data), name, uploads.MODEL))
        self.assertGreater(receipt["chunks"], 0)
        return receipt["doc"]

    def library(self, client, token):
        return self.assert_status(self.post(client, token, "/library")).json()

    def ask(self, client, token, documents, question="Summarize the selected material.", **kwargs):
        return self.post(client, token, "/ask", json={
            "question": question, "documents": documents, "cloud": True, **kwargs,
        })

    def assert_readable(self, client, token, doc, name, data):
        original = self.assert_status(self.post(client, token, "/original", json={"doc": doc}))
        self.assertEqual(original.content, data)
        self.assertEqual(original.headers["cache-control"], "no-store")
        preview = self.assert_status(self.post(client, token, "/read", json={"doc": doc})).json()
        self.assertEqual(preview["name"], name)
        self.assertTrue(preview["has_original"])
        self.assertIn(data.decode().strip(), "\n".join(row["body"] for row in preview["passages"]))
        return preview["passages"]

    def assert_unavailable(self, client, token, doc):
        for path in ("/original", "/read"):
            with self.subTest(path=path):
                self.assert_status(self.post(client, token, path, json={"doc": doc}), 404)
        before = (self.route.call_count, self.embedding.call_count, self.synthesis.call_count)
        response = self.assert_status(self.ask(client, token, [doc]), 404)
        self.assertNotIn("evidence", response.json())
        self.assertEqual((self.route.call_count, self.embedding.call_count, self.synthesis.call_count), before)

    def assert_answer_sources(self, response, expected):
        result = self.assert_status(response).json()
        self.assertEqual({row["doc"] for row in result["evidence"]}, set(expected))
        self.assertCountEqual(result["used"], [row["id"] for row in result["evidence"]])
        for row in result["evidence"]:
            self.assertIn(expected[row["doc"]], row["body"])
            self.assertRegex(row["source_key"], r"^[a-f0-9]{64}$")
        return result["evidence"]

    def assert_storage_scopes(self, expected):
        # Verify both tables because an empty library alone cannot prove passages were cleared.
        store = service.app.state.uploads
        for table in ("attachment", "passage"):
            with self.subTest(table=table):
                records = store.query(f"SELECT scope,doc FROM {table}")
                self.assertEqual({(row["scope"], row["doc"]) for row in records}, expected)
                if table == "attachment":
                    self.assertEqual(len(records), len(expected))

    def test_same_name_and_bytes_are_isolated_and_clear_is_scoped(self):
        name = "same.txt"
        scope_a, scope_b = digest(TOKEN_A.encode()), digest(TOKEN_B.encode())
        with TestClient(service.app) as client:
            shared = self.upload(client, TOKEN_A, name, SHARED)
            alpha = self.upload(client, TOKEN_A, "alpha.txt", ALPHA)
            self.assertEqual(self.library(client, TOKEN_B), [])
            self.assert_unavailable(client, TOKEN_B, shared)

            before = self.embedding.call_count
            self.assertEqual(self.upload(client, TOKEN_A, name, SHARED), shared)
            self.assertEqual(self.embedding.call_count, before, "A retry must reuse its own index")
            self.assertEqual(self.upload(client, TOKEN_B, name, SHARED), shared)
            self.assertGreater(self.embedding.call_count, before, "B must get its own index")
            beta = self.upload(client, TOKEN_B, "beta.txt", BETA)

            self.assertCountEqual(
                [(file["doc"], file["name"]) for file in self.library(client, TOKEN_A)],
                [(shared, name), (alpha, "alpha.txt")],
            )
            self.assertCountEqual(
                [(file["doc"], file["name"]) for file in self.library(client, TOKEN_B)],
                [(shared, name), (beta, "beta.txt")],
            )
            self.assert_storage_scopes({(scope_a, shared), (scope_a, alpha), (scope_b, shared), (scope_b, beta)})
            for token in (TOKEN_A, TOKEN_B):
                with self.subTest(token=token[0]):
                    self.assert_readable(client, token, shared, name, SHARED)
                    self.assert_answer_sources(self.ask(client, token, [shared]), {shared: "cobalt"})
            self.assert_unavailable(client, TOKEN_B, alpha)
            self.assert_unavailable(client, TOKEN_A, beta)
            self.assertEqual(self.library(client, TOKEN_EMPTY), [])
            self.assert_unavailable(client, TOKEN_EMPTY, shared)

            with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
                self.assert_status(self.post(client, TOKEN_A, "/clear", headers={"Authorization": ""}), 401)
                self.assert_status(self.post(client, "", "/clear"), 400)
                self.assertEqual(self.assert_status(self.post(client, TOKEN_A, "/clear")).json(), {"cleared": True})
            self.assertEqual(self.library(client, TOKEN_A), [])
            for doc in (shared, alpha):
                self.assert_unavailable(client, TOKEN_A, doc)
            self.assertEqual({row["doc"] for row in self.library(client, TOKEN_B)}, {shared, beta})
            self.assert_storage_scopes({(scope_b, shared), (scope_b, beta)})
            self.assert_readable(client, TOKEN_B, shared, name, SHARED)
            self.assert_answer_sources(
                self.ask(client, TOKEN_B, [shared, beta]), {shared: "cobalt", beta: "bluebells"},
            )

    def test_ask_honors_source_changes_and_only_reopens_selected_citations(self):
        name = "same.txt"
        with TestClient(service.app) as client:
            alpha = self.upload(client, TOKEN_A, name, ALPHA)
            beta = self.upload(client, TOKEN_A, name, BETA)
            self.assertNotEqual(alpha, beta)
            self.assert_readable(client, TOKEN_A, alpha, name, ALPHA)
            self.assert_readable(client, TOKEN_A, beta, name, BETA)

            both = self.assert_answer_sources(
                self.ask(client, TOKEN_A, [alpha, beta]), {alpha: "apricots", beta: "bluebells"},
            )
            alpha_citation = next(row for row in both if row["doc"] == alpha)
            marker = alpha_citation["id"]
            reference = {key: alpha_citation[key] for key in ("doc", "ordinal", "source_key")}
            refs = {"references": [reference | {"evidence_id": marker}]}
            question = f"Open source [{marker}]"
            self.assert_answer_sources(self.ask(client, TOKEN_A, [alpha], question, **refs), {alpha: "apricots"})

            # A previously valid reference cannot reinstate a deselected source.
            self.assert_answer_sources(self.ask(client, TOKEN_A, [beta], **refs), {beta: "bluebells"})
            self.assert_answer_sources(self.ask(client, TOKEN_A, [beta], question, **refs), {})
            self.assert_answer_sources(self.ask(client, TOKEN_A, [], **refs), {})
            self.assert_answer_sources(self.ask(client, TOKEN_A, [], question, **refs), {})
            self.assert_answer_sources(self.ask(client, TOKEN_A, [alpha], **refs), {alpha: "apricots"})
            self.assertCountEqual([file["doc"] for file in self.library(client, TOKEN_A)], [alpha, beta])

    def test_follow_up_opens_the_ninth_and_tenth_history_references(self):
        fixture = ('Evidence from the synthetic logistics register. ' * 500).encode()
        with TestClient(service.app) as client:
            status = self.assert_status(client.get('/api/status')).json()
            self.assertEqual(status['historyReferenceLimit'], 10)
            doc = self.upload(client, TOKEN_A, 'logistics.txt', fixture)
            answer = self.assert_status(self.ask(client, TOKEN_A, [doc])).json()
            references = [
                {key: row[key] for key in ('doc', 'ordinal', 'source_key')}
                | {'evidence_id': row['id']}
                for row in answer['evidence']
            ]
            self.assertEqual(len(references), 10)
            for marker in (9, 10):
                with self.subTest(marker=marker):
                    source = self.assert_status(self.ask(
                        client, TOKEN_A, [doc], f'Open source [{marker}]', references=references,
                    )).json()
                    [reopened] = source['evidence']
                    self.assertEqual(reopened['ordinal'], references[marker - 1]['ordinal'])
                    self.assertEqual(reopened['source_key'], references[marker - 1]['source_key'])
            too_many = references + [references[-1] | {'evidence_id': 11}]
            self.assert_status(self.ask(client, TOKEN_A, [doc], references=too_many), 422)

    def test_clear_rejects_preclear_upload_work_without_revoking_new_uploads(self):
        reached_provider, finish_work = Event(), Event()

        def held_embedding(texts):
            if any(text.startswith("title: pending.txt ") for text in texts):
                reached_provider.set()
                if not finish_work.wait(timeout=10):
                    raise AssertionError("Timed out waiting to release synthetic upload work")
            return fake_embeddings(texts)

        with TestClient(service.app) as client, ThreadPoolExecutor(max_workers=1) as worker:
            shared = self.upload(client, TOKEN_A, "shared.txt", SHARED)
            self.assertEqual(self.upload(client, TOKEN_B, "shared.txt", SHARED), shared)
            with patch.object(uploads, "embed", side_effect=held_embedding):
                pending = worker.submit(
                    self.post, client, TOKEN_A,
                    headers={"X-Filename": "pending.txt", "X-Use-Google": "1"}, content=ALPHA,
                )
                try:
                    self.assertTrue(reached_provider.wait(timeout=10), "Upload never reached synthetic provider")
                    self.assert_status(self.post(client, TOKEN_A, "/clear"))
                    self.assertEqual(self.library(client, TOKEN_A), [])
                    fresh = self.upload(client, TOKEN_A, "fresh.txt", ALPHA)
                finally:
                    finish_work.set()
                self.assert_status(pending.result(timeout=10), 409)
            self.assertEqual([(row["doc"], row["name"]) for row in self.library(client, TOKEN_A)], [(fresh, "fresh.txt")])
            self.assert_readable(client, TOKEN_A, fresh, "fresh.txt", ALPHA)
            self.assert_unavailable(client, TOKEN_A, shared)
            self.assert_readable(client, TOKEN_B, shared, "shared.txt", SHARED)
            self.assert_storage_scopes({(digest(TOKEN_A.encode()), fresh), (digest(TOKEN_B.encode()), shared)})

    def test_reopening_database_preserves_uploads_and_committed_clear(self):
        name = "same.txt"
        with TestClient(service.app) as client:
            first_store = service.app.state.uploads
            doc = self.upload(client, TOKEN_A, name, SHARED)
            self.assertEqual(self.upload(client, TOKEN_B, name, SHARED), doc)
            before = self.assert_readable(client, TOKEN_A, doc, name, SHARED)
        self.assertIsNone(service.app.state.uploads)
        self.assertTrue(self.database.with_name(self.database.name + "-uploads").exists())

        with TestClient(service.app) as client:
            self.assertIsNot(service.app.state.uploads, first_store)
            for token in (TOKEN_A, TOKEN_B):
                with self.subTest(token=token[0]):
                    self.assertEqual([file["doc"] for file in self.library(client, token)], [doc])
                    after = self.assert_readable(client, token, doc, name, SHARED)
                    self.assertEqual([row["source_key"] for row in before], [row["source_key"] for row in after])
                    self.assert_answer_sources(self.ask(client, token, [doc]), {doc: "cobalt"})
            self.assert_status(self.post(client, TOKEN_A, "/clear"))

        with TestClient(service.app) as client:
            self.assertEqual(self.library(client, TOKEN_A), [])
            self.assert_unavailable(client, TOKEN_A, doc)
            self.assertEqual([file["doc"] for file in self.library(client, TOKEN_B)], [doc])
            self.assert_storage_scopes({(digest(TOKEN_B.encode()), doc)})
            self.assert_readable(client, TOKEN_B, doc, name, SHARED)

    def test_live_question_progress_is_scoped_transient_and_follows_actual_work(self):
        request_id = '8' * 32
        routing, routed, composing, composed = (Event() for _ in range(4))

        def choose(*args, **kwargs):
            routing.set()
            if not routed.wait(8):
                raise AssertionError('Did not release routing')
            return UploadPlan(action='summarize', model='synthetic', language='en')

        def compose(*args, **kwargs):
            composing.set()
            if not composed.wait(8):
                raise AssertionError('Did not release composition')
            return fake_synthesis(*args, **kwargs)

        with TestClient(service.app) as client, ThreadPoolExecutor(max_workers=1) as worker:
            doc = self.upload(client, TOKEN_A, 'note.txt', SHARED)
            self.route.side_effect = choose
            self.synthesis.side_effect = compose

            def progress(token, key=request_id):
                r = self.assert_status(self.post(client, token, '/progress', json={'request_id': key}))
                self.assertEqual(r.headers.get('cache-control'), 'no-store')
                return r.json()

            self.assertEqual(client.post(API + '/progress', json={'request_id': request_id}).status_code, 401)
            self.assertEqual(progress(TOKEN_A), {'stage': None})
            pending = worker.submit(self.ask, client, TOKEN_A, [doc], request_id=request_id)
            try:
                self.assertTrue(routing.wait(8))
                self.assertEqual(progress(TOKEN_A), {'stage': 'routing'})
                self.assertEqual(progress(TOKEN_B), {'stage': None})
                self.assertEqual(progress(TOKEN_A, '7' * 32), {'stage': None})
                self.assert_status(self.ask(client, TOKEN_A, [doc], request_id=request_id), 409)
                routed.set()
                self.assertTrue(composing.wait(8))
                self.assertEqual(progress(TOKEN_A), {'stage': 'synthesis'})
            finally:
                routed.set()
                composed.set()
            self.assert_status(pending.result(timeout=8))
            self.assertEqual(progress(TOKEN_A), {'stage': None})
            self.assert_status(self.ask(client, TOKEN_A, ['b' * 64], request_id=request_id), 404)
            self.assertEqual(progress(TOKEN_A), {'stage': None})

    def test_greeting_skips_retrieval_and_arithmetic_does_not_claim_synthesis(self):
        with TestClient(service.app) as client, patch.object(uploads, 'report_stage', wraps=uploads.report_stage) as stages:
            self.route.return_value = UploadPlan(action='greet', model='synthetic')
            self.assert_status(self.ask(client, TOKEN_A, [], question='Halo'))
            self.assertEqual([c.args[0] for c in stages.call_args_list], ['readiness', 'routing'])
            data = b'Item,Count\na,11\nb,13\n'
            doc = self.upload(client, TOKEN_A, 'table.csv', data)
            grid = self.assert_status(self.post(client, TOKEN_A, '/read', json={'doc': doc})).json()['passages'][0]['grid']
            self.route.return_value = UploadPlan(action='sum', model='synthetic', column='Count', table={
                'doc': doc, 'name': grid['table'], 'columns': grid['header'],
            })
            stages.reset_mock()
            result = self.assert_status(self.ask(client, TOKEN_A, [doc], question='Hitung total kolom Count.')).json()
            self.assertIn('24', result['text'])
            emitted = [c.args[0] for c in stages.call_args_list]
            self.assertIn('retrieval', emitted)
            self.assertIn('calculation', emitted)
            self.assertNotIn('synthesis', emitted)
