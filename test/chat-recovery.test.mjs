import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import {
  ASK_TIMEOUT_MS, UPLOAD_TIMEOUT_MS, ChatRequestError, askRecoveryMessage,
  postChatRequest, runUploadBatch, uploadFeedback, withChatLock,
} from "../docs/lib/chat-recovery.js";

const url = new URL("https://example.invalid/uploads");
const options = { method: "POST" };
const noCompletion = () => new Promise(() => {});

test("deadlines leave headroom over configured no-retry budgets", () => {
  assert.ok(ASK_TIMEOUT_MS > (4 * 90 + 5 * 45) * 1000);
  assert.ok(UPLOAD_TIMEOUT_MS > (6 + 16 + 3 + 3 + 10) * 45 * 1000);
});

test("ask times out, aborts fetch once, and releases the lock", async () => {
  const transitions = [];
  let transport, attempts = 0;
  await assert.rejects(withChatLock((locked) => transitions.push(locked), () => (
    postChatRequest(url, options, 10, (_, { signal }) => {
      attempts++;
      transport = signal;
      return noCompletion();
    })
  )), (error) => {
    assert.equal(error.kind, "timeout");
    assert.match(askRecoveryMessage(error), /Waktu tunggu.*Draf pertanyaan tetap tersimpan/);
    assert.doesNotMatch(askRecoveryMessage(error), /Koneksi.*terputus/);
    return true;
  });
  assert.deepEqual(transitions, [true, false]);
  assert.equal(attempts, 1);
  assert.equal(transport.aborted, true);
});

test("the ask handler keeps exact draft text and does not commit a turn if the request times out", async () => {
  const source = readFileSync(new URL("../docs/chat.js", import.meta.url), "utf8");
  const submitSource = source.slice(source.indexOf("async function submit("), source.indexOf('$("composer").onsubmit'));
  const chat = { token: "test", docs: [], turns: [], previousUpload: "previous" };
  const question = { value: "  Draf dengan spasi  ", focus: () => {} };
  const elements = { question, "retry-ask": { hidden: true }, sources: {} };
  const askFailures = new Map(), saved = new Map(), locks = [], thinking = [];
  let attempts = 0, stopped = 0;
  const submit = runInNewContext(submitSource + "\nsubmit", {
    $: (id) => elements[id],
    current: () => chat,
    chatScope: (c) => ({ endpoint: url, token: c.token }),
    base: url,
    busy: false,
    activeView: "percakapan",
    isInterrupted: () => false,
    canAsk: () => true,
    showConnection: () => {},
    rememberDraft: (c, value) => saved.set(c.token, value),
    runChatOperation: (operation) => withChatLock((value) => locks.push(value), operation),
    setThinking: (value) => thinking.push(value),
    crypto, watchQuery: () => () => { stopped++; },
    chatRequest: (scope, path, body) => {
      assert.equal(scope.token, chat.token);
      assert.equal(path, "uploads/ask");
      assert.equal(body.question, question.value.trim());
      return postChatRequest(url, options, 10, () => { attempts++; return noCompletion(); });
    },
    ASK_TIMEOUT_MS,
    askFailures,
    askRecoveryMessage,
    drawAttachments: () => {},
    activeDrawer: () => null,
    preview: { open: false },
    rejectAccessCode: () => false,
  });
  await submit(question.value.trim());
  assert.equal(question.value, "  Draf dengan spasi  ");
  assert.equal(saved.get(chat.token), question.value);
  assert.equal(chat.turns.length, 0);
  assert.equal(chat.previousUpload, "previous");
  assert.deepEqual(locks, [true, false]);
  assert.deepEqual(thinking, [true, false]);
  assert.equal(stopped, 1);
  assert.equal(attempts, 1);
  assert.match(askFailures.get(chat.token), /Waktu tunggu/);
});

test("deadline also covers a stalled response body", async () => {
  let bodyRead = false, transport;
  await assert.rejects(postChatRequest(url, options, 10, (_, { signal }) => {
    transport = signal;
    return { ok: true, json: () => { bodyRead = true; return noCompletion(); } };
  }), { kind: "timeout" });
  assert.equal(bodyRead, true);
  assert.equal(transport.aborted, true);
});

test("manual cancellation aborts in-flight work without reporting loss of connection", async () => {
  const wait = new AbortController();
  let transport;
  const result = postChatRequest(url, { ...options, signal: wait.signal }, 1000, (_, { signal }) => {
    transport = signal;
    return noCompletion();
  });
  wait.abort();
  await assert.rejects(result, { kind: "cancelled" });
  assert.equal(transport.aborted, true);
  assert.match(askRecoveryMessage(transport.reason), /berhenti menunggu.*tidak ada pengiriman ulang otomatis/i);
  await assert.rejects(postChatRequest(url, { ...options, signal: wait.signal }, 1000, () => {
    assert.fail("an already cancelled operation must not dispatch a POST");
  }), { kind: "cancelled" });
});

test("fetch or response-stream network failure is distinct from HTTP failure", async () => {
  for (const send of [
    async () => { throw new TypeError("network lost"); },
    async () => ({ ok: true, json: async () => { throw new TypeError("stream broken"); } }),
  ]) {
    await assert.rejects(postChatRequest(url, options, 1000, send), (error) => {
      assert.equal(error.kind, "disconnected");
      assert.match(askRecoveryMessage(error), /Koneksi.*terputus.*Periksa koneksi/);
      return true;
    });
  }
  await assert.rejects(postChatRequest(url, options, 1000, () => Response.json(
    { detail: "Layanan tidak tersedia" }, { status: 503 },
  )), { status: 503, message: "Layanan tidak tersedia" });
  await assert.rejects(postChatRequest(url, options, 1000, () => new Response(
    "Gateway timeout", { status: 504 },
  )), { status: 504, message: "Permintaan gagal (504)." });
  await assert.rejects(postChatRequest(url, options, 1000, () => new Response("Not JSON")), { kind: "response" });
  assert.deepEqual(await postChatRequest(url, options, 1000, () => Response.json({ doc: "ok" })), { doc: "ok" });
});

const files = ["one.pdf", "two.pdf", "three.pdf", "four.pdf"].map(name => ({ name }));

test("upload accepts earlier receipts and stops once transport is lost, with an exact skipped count", async () => {
  const attempted = [], accepted = [];
  const result = await runUploadBatch(files, (file) => {
    attempted.push(file.name);
    if (file === files[1]) throw new ChatRequestError("disconnected");
    return file.name;
  }, (receipt) => accepted.push(receipt));
  assert.deepEqual(attempted, ["one.pdf", "two.pdf"]);
  assert.deepEqual(accepted, ["one.pdf"]);
  assert.equal(result.succeeded, 1);
  assert.deepEqual(result.stopped, { kind: "disconnected", skipped: 2 });
  const feedback = uploadFeedback(files.length, result);
  assert.match(feedback, /1 dari 4.*two\.pdf.*2 berkas berikutnya belum dikirim.*Periksa koneksi.*Berkas/);
  assert.doesNotMatch(feedback, /three\.pdf|four\.pdf/);
});

test("upload does not repeat a timed-out or cancelled file or dispatch the remainder", async () => {
  for (const kind of ["timeout", "cancelled"]) {
    let attempts = 0;
    const result = await runUploadBatch(files, () => {
      attempts++;
      throw new ChatRequestError(kind);
    }, () => assert.fail("an uncertain receipt cannot be accepted"));
    assert.equal(attempts, 1);
    assert.deepEqual(result.stopped, { kind, skipped: 3 });
    assert.match(uploadFeedback(files.length, result), /Server mungkin masih memprosesnya.*3 berkas berikutnya belum dikirim/);
    assert.doesNotMatch(uploadFeedback(files.length, result), /Koneksi.*terputus/);
  }
});

test("ordinary file failures do not block subsequent uploads", async () => {
  const attempted = [], accepted = [];
  const result = await runUploadBatch(files, (file, i) => {
    attempted.push(file.name);
    if (i === 0) throw Error("Ukuran berkas melebihi 8 MiB.");
    if (i === 1) throw Object.assign(Error("Berkas tidak dapat dibaca."), { status: 422 });
    return file.name;
  }, (receipt) => accepted.push(receipt));
  assert.deepEqual(attempted, files.map(file => file.name));
  assert.deepEqual(accepted, ["three.pdf", "four.pdf"]);
  assert.equal(result.stopped, undefined);
  assert.equal(result.failures.length, 2);
  assert.match(uploadFeedback(files.length, result), /^2 dari 4/);
});
