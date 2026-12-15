from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SerializerFunctionWrapHandler,
    StringConstraints,
    field_validator,
    model_serializer,
)


MAX_URL_LENGTH = 4096
MAX_SEARCH_PAGE = 10
Url = Annotated[str, StringConstraints(min_length=1, max_length=MAX_URL_LENGTH)]


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    url: Url


class SearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    query: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)
    ]
    language: Literal["tr", "en"] = "tr"
    page: int = Field(default=1, ge=1, le=MAX_SEARCH_PAGE)
    safe_search: bool = True

    @field_validator("query")
    @classmethod
    def validate_query_encoding(cls, value: str) -> str:
        value.encode("utf-8")
        return value


class Analysis(BaseModel):
    status: Literal["official", "suspicious", "unknown"]
    hostname: str
    domain: str
    reason: str
    organization: str | None
    source: str | None
    verified_at: str | None


class AnalysisError(BaseModel):
    status: Literal["error"] = "error"
    hostname: str
    reason: Literal["analysis_unavailable"] = "analysis_unavailable"


class SearchResult(BaseModel):
    url: str
    title: str
    snippet: str
    analysis: Annotated[Analysis | AnalysisError, Field(discriminator="status")]
    sources: list[str] = Field(default_factory=list)

    @model_serializer(mode="wrap")
    def omit_empty_sources(self, handler: SerializerFunctionWrapHandler):
        data = handler(self)
        if not self.sources:
            data.pop("sources", None)
        return data


class SearchResponse(BaseModel):
    page: int
    results: list[SearchResult]
    has_more: bool
