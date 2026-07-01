from typing import Any

from app.schemas.step import StepAction, StepEvent


def make_step(
    step: int,
    action: StepAction,
    *,
    explanation: str,
    indices: list[int] | None = None,
    values: list[int | str | None] | None = None,
    pointers: dict[str, int] | None = None,
    array: list[int] | None = None,
    meta: dict[str, Any] | None = None,
) -> StepEvent:
    return StepEvent(
        step=step,
        action=action,
        indices=indices or [],
        values=values or [],
        pointers=pointers or {},
        array=array,
        meta=meta or {},
        explanation=explanation,
    )
