from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class StepAction(str, Enum):
    INIT = "init"
    HIGHLIGHT = "highlight"
    COMPARE = "compare"
    SWAP = "swap"
    SET = "set"
    VISIT = "visit"
    PUSH = "push"
    POP = "pop"
    POINTER = "pointer"
    NOTE = "note"
    DONE = "done"


class StepEvent(BaseModel):
    step: int
    action: StepAction
    indices: list[int] = Field(default_factory=list)
    values: list[int | str | None] = Field(default_factory=list)
    pointers: dict[str, int] = Field(default_factory=dict)
    array: list[int] | None = None
    tree: dict[str, Any] | None = None
    meta: dict[str, Any] = Field(default_factory=dict)
    explanation: str
