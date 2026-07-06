import pytest

from app.algorithms.registry import run_algorithm
from app.schemas.step import StepAction

AGENT_IDS = ["a2a", "maddpg", "a2c", "a3c", "grpo", "gspo", "dpo", "drpo", "ppo"]


@pytest.mark.parametrize("algorithm_id", AGENT_IDS)
def test_agent_algorithm_generates_flow(algorithm_id: str):
    steps, summary = run_algorithm(algorithm_id, {"scenario": "default"}, {})
    assert len(steps) >= 3
    assert steps[0].action == StepAction.INIT
    assert steps[-1].action == StepAction.DONE
    assert all(steps[i].step == i for i in range(len(steps)))
    assert "flow" in steps[0].meta
    assert summary.get("key_idea") or summary.get("paradigm")


def test_agent_invalid_scenario():
    with pytest.raises(ValueError):
        run_algorithm("a2c", {"scenario": "invalid"}, {})
