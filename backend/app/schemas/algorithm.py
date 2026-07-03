from typing import Literal

from pydantic import BaseModel, Field


class AlgorithmReference(BaseModel):
    type: Literal["paper", "textbook", "documentation", "tutorial"]
    title: str
    authors: str | None = None
    year: int | None = None
    url: str
    doi: str | None = None
    locator: str | None = None
    role: Literal["primary", "secondary"] = "primary"


class AlgorithmMeta(BaseModel):
    id: str
    name: str
    name_en: str | None = None
    category: str
    chapter: str
    difficulty: int = 1
    time_complexity: str
    space_complexity: str
    stable: bool | None = None
    visualizer: str = "array"
    tags: list[str] = Field(default_factory=list)
    prerequisites: list[str] = Field(default_factory=list)
    default_input: dict = Field(default_factory=dict)
    code_python: str
    code_line_map: dict[str, int] = Field(default_factory=dict)
    content_level: Literal["introductory", "standard"] = "introductory"
    disclaimer: str | None = None
    last_reviewed: str | None = None
    references: list[AlgorithmReference] = Field(default_factory=list)
