from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Ticker = Literal["TLKM", "ISAT", "EXCL", "MTEL", "TBIG"]
Metric = Literal[
    "revenue",
    "profit",
    "assets",
    "liabilities",
    "equity",
    "profit_before_tax",
    "comprehensive_income",
]
METRICS = {
    "revenue": "Pendapatan",
    "profit": "Laba tahun berjalan",
    "assets": "Total aset",
    "liabilities": "Total liabilitas",
    "equity": "Ekuitas",
    "profit_before_tax": "Laba sebelum pajak",
    "comprehensive_income": "Laba rugi komprehensif",
}


class Plan(BaseModel):
    model_config = ConfigDict(extra="forbid")
    intent: Literal[
        "overview", "compare", "peer", "ranking", "document", "investigate", "unknown"
    ]
    ticker: Ticker
    metric: Metric
    year: int = Field(ge=2024, le=2025)
    peer: Ticker | None = None
    ranking_basis: Literal["value", "change"] = "value"
    document_tool: Literal["search", "catalog", "page"] = "search"
    page: int | None = Field(default=None, ge=1)

    @model_validator(mode="after")
    def validate_peer(self):
        if self.ranking_basis == "change" and self.intent != "ranking":
            raise ValueError("Year-on-year ranking requires ranking intent")
        if self.intent == "peer" and (not self.peer or self.peer == self.ticker):
            raise ValueError("A comparison needs two distinct issuers")
        if self.document_tool != "search" and self.intent != "document":
            raise ValueError("Document tool requires document intent")
        if (self.document_tool == "page") != (self.page is not None):
            raise ValueError("Explicit page lookup requires a page number")
        return self


class PageRef(BaseModel):
    ticker: Ticker
    page: int = Field(ge=1)
    file: str = Field(min_length=1, max_length=200)


class Trail(BaseModel):
    excel: Plan | None = None
    pages: list[PageRef] = Field(default_factory=list, max_length=4)


class Ask(BaseModel):
    question: str = Field(min_length=1, max_length=800, pattern=r"\S")
    context: Plan
    previousQuestion: str = Field(default="", max_length=800)
    trail: Trail = Field(default_factory=Trail)
    preview_plan: Plan | None = Field(default=None, exclude=True)


class Interpretation(BaseModel):
    commentary: str = Field(max_length=2800)
    evidence_ids: list[int] = Field(max_length=4)
