from typing import Any

from app.algorithms.helpers import make_step
from app.schemas.step import StepAction, StepEvent


def flow_step(
    step: int,
    *,
    explanation: str,
    panel: str,
    nodes: list[dict[str, Any]],
    edges: list[dict[str, Any]],
    metrics: dict[str, Any] | None = None,
    viz: dict[str, Any] | None = None,
    action: StepAction = StepAction.NOTE,
    code_line: int | None = None,
) -> StepEvent:
    flow_meta: dict[str, Any] = {
        "panel": panel,
        "nodes": nodes,
        "edges": edges,
        "metrics": metrics or {},
        "viz": viz or {},
    }
    if code_line is not None:
        flow_meta["code_line"] = code_line
    return make_step(
        step,
        action,
        explanation=explanation,
        meta={"flow": flow_meta},
    )


def finish_flow(
    steps: list[StepEvent],
    step_idx: int,
    *,
    explanation: str,
    panel: str,
    nodes: list[dict[str, Any]],
    edges: list[dict[str, Any]],
    metrics: dict[str, Any],
    summary: dict[str, Any],
    viz: dict[str, Any] | None = None,
) -> tuple[list[StepEvent], dict[str, Any]]:
    steps.append(
        flow_step(
            step_idx,
            action=StepAction.DONE,
            explanation=explanation,
            panel=panel,
            nodes=nodes,
            edges=edges,
            metrics=metrics,
            viz=viz,
        )
    )
    return steps, summary


def validate_agent_input(input_data: dict[str, Any]) -> None:
    if input_data and "scenario" in input_data:
        scenario = input_data["scenario"]
        if scenario not in ("default", "advanced"):
            raise ValueError("scenario 只能是 default 或 advanced")
