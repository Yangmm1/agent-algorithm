from typing import Any

from pydantic import BaseModel, Field

from app.schemas.step import StepEvent


class RunRequest(BaseModel):
    algorithm_id: str
    input: dict[str, Any]
    options: dict[str, Any] = Field(default_factory=dict)


class RunResponse(BaseModel):
    algorithm_id: str
    input: dict[str, Any]
    steps: list[StepEvent]
    summary: dict[str, Any]
