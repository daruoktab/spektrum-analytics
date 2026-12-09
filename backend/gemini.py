import logging
import os
from contextlib import contextmanager
from json import JSONDecodeError

from google import genai
from google.genai import errors, types

try:
    from google.genai._interactions import APIError as DecisionsAPIError
except ImportError:
    DecisionsAPIError = errors.APIError
from google.genai.decisions import ChoiceAnswer
from httpx2 import RequestError
from pydantic import ValidationError

from . import configure, prompts
from .schema import Ask, Interpretation, Plan

logger = logging.getLogger(__name__)

ROUTES = {
    "overview": "One audited Excel KPI for one issuer and year.",
    "compare": "Year-on-year change of one audited KPI for one issuer.",
    "peer": "Compare two issuers for an audited KPI.",
    "ranking": "Rank issuers by an audited KPI or by its nominal year-on-year increases and decreases.",
    "document": "Search or compare PDF narrative evidence from one or two issuers, open a page, or list available sources.",
    "investigate": "Investigate a year-on-year KPI change together with management commentary.",
    "unknown": "Ambiguous or unsupported question, forecasts, financial advice, or unavailable period.",
}

LLM_TIERS = {
    "fast": "Lightweight, low-latency model for straightforward single-metric lookups, simple parameter extraction, or brief factual summaries.",
    "hydrogen": "Full reasoning model for multi-issuer comparisons, causal investigations, or nuanced management narrative synthesis.",
}


class ProviderUnavailable(RuntimeError):
    """The model request failed or returned an unusable response."""


@contextmanager
def provider_operation(operation=None):
    try:
        yield
    except (
        errors.APIError,
        DecisionsAPIError,
        RequestError,
        ValidationError,
        JSONDecodeError,
    ) as error:
        if operation:
            detail = (
                error.errors(include_url=False)[:3]
                if isinstance(error, ValidationError)
                else getattr(error, "code", None)
                or getattr(error, "status_code", None)
            )
            logger.warning(
                "Gemini %s failed (%s, detail %s)",
                operation,
                type(error).__name__,
                detail,
            )
        raise ProviderUnavailable(
            "Gemini tidak dapat menyelesaikan permintaan."
        ) from error


def close_clients():
    pass


class DecisionAgent:
    def __init__(self):
        key = os.getenv("GEMINI_API_KEY")
        if not key:
            raise ProviderUnavailable("GEMINI_API_KEY belum disetel.")
        self.key = key
        self.router = configure.FAST_MODEL
        self.writer = configure.SYNTHESIS_MODEL
        self.decision_model = configure.DECISION_MODEL
        self.selected_model = configure.SYNTHESIS_MODEL
        self.language = prompts.DEFAULT_LANGUAGE
        self.routing = {}
        self._client = None
        self._sdk = None

    @contextmanager
    def client(self):
        if self._sdk is None:
            self._client = genai.Client(
                api_key=self.key,
                http_options=types.HttpOptions(
                    api_version="v1",
                    timeout=15000,
                    retry_options=types.HttpRetryOptions(
                        attempts=2,
                        initial_delay=0.25,
                        max_delay=0.5,
                        jitter=0.1,
                        http_status_codes=[408, 429, 500, 502, 503, 504],
                    ),
                ),
            )
            self._sdk = self._client.__enter__()
        yield self._sdk

    def close(self):
        if self._client is not None:
            self._client.__exit__(None, None, None)
            self._client = None
            self._sdk = None

    def generate(self, client, model, schema, instruction, payload):
        result = client.models.generate_content(
            model=model,
            contents=payload,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_json_schema=schema.model_json_schema(),
                system_instruction=instruction,
            ),
        )
        text = (result.text or "").strip()
        if not text:
            raise ProviderUnavailable("Gemini tidak memberikan respons.")
        return schema.model_validate_json(text)

    def decide(self, ask: Ask) -> Plan:
        with provider_operation(), self.client() as client:
            response = client.decisions.create(
                api_version="v1beta",
                model=self.decision_model,
                input=ask.model_dump_json(),
                questions={
                    "route": {
                        "type": "choice",
                        "instructions": "Select the operation for the latest question. Resolve follow-ups using the supplied conversation context. Excel covers FY2024 and FY2025.",
                        "criteria": ROUTES,
                    },
                    "llm": {
                        "type": "choice",
                        "instructions": "Select which generative model tier should handle parameter extraction and narrative synthesis for this request.",
                        "criteria": LLM_TIERS,
                    },
                    "lang": {
                        "type": "choice",
                        "instructions": "Select the response language based on the user's latest question (Indonesian or English only).",
                        "criteria": prompts.LANGUAGE_CRITERIA,
                    },
                },
            )
            answers = response.answers or {}
            route = answers.get("route")
            if (
                not isinstance(route, ChoiceAnswer)
                or route.choice not in ROUTES
                or not 0 <= route.confidence <= 1
            ):
                raise ProviderUnavailable("Gemini belum menghasilkan rute yang valid.")
            llm = answers.get("llm")
            tier = None
            if llm is not None:
                if (
                    not isinstance(llm, ChoiceAnswer)
                    or llm.choice not in LLM_TIERS
                    or not 0 <= llm.confidence <= 1
                ):
                    raise ProviderUnavailable(
                        "Gemini belum memilih tingkat model yang valid."
                    )
                tier = llm.choice
            chosen = configure.MODEL_TIERS[tier] if tier is not None else None
            lang_ans = answers.get("lang")
            lang_choice = None
            if lang_ans is not None:
                if (
                    not isinstance(lang_ans, ChoiceAnswer)
                    or lang_ans.choice not in prompts.LANGUAGE_CRITERIA
                    or not 0 <= lang_ans.confidence <= 1
                ):
                    raise ProviderUnavailable(
                        "Gemini belum memilih bahasa yang valid."
                    )
                lang_choice = lang_ans.choice
            self.language = prompts.normalize_language(lang_choice)
            self.selected_model = chosen or self.writer
            self.routing = {
                "model": self.decision_model,
                "choice": route.choice,
                "confidence": route.confidence,
                "language": self.language,
                **({"llm": tier, "generative_model": chosen} if tier and chosen else {}),
            }
            if route.choice == "unknown":
                return Plan(
                    intent="unknown",
                    ticker=ask.context.ticker,
                    year=ask.context.year,
                    metric=ask.context.metric,
                )
            plan = self.generate(
                client,
                chosen or self.router,
                Plan,
                prompts.corpus_router_prompt(self.language),
                f"Selected operation: {route.choice}. Extract its parameters or return unknown if unsupported.\n"
                + ask.model_dump_json(),
            )
        if plan.intent != route.choice:
            return Plan(
                intent="unknown", ticker=plan.ticker, year=plan.year, metric=plan.metric
            )
        return plan

    def explain(self, payload) -> Interpretation:
        with provider_operation(), self.client() as client:
            return self.generate(
                client,
                self.selected_model,
                Interpretation,
                prompts.corpus_explain_prompt(self.language),
                payload,
            )
