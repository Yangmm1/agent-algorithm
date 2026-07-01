from app.algorithms.registry import run_algorithm
from app.schemas.step import StepAction


def test_bubble_sort_result():
    steps, summary = run_algorithm("bubble_sort", {"array": [5, 2, 8, 1, 9]}, {})
    assert summary["result"] == [1, 2, 5, 8, 9]
    assert steps[-1].action == StepAction.DONE
    assert steps[0].action == StepAction.INIT
    assert all(steps[i].step == i for i in range(len(steps)))


def test_bubble_sort_rejects_empty_array():
    try:
        run_algorithm("bubble_sort", {"array": []}, {})
        assert False, "should raise"
    except ValueError:
        pass


def test_binary_search_found():
    steps, summary = run_algorithm(
        "binary_search",
        {"array": [1, 2, 5, 8, 9], "target": 5},
        {},
    )
    assert summary["found"] is True
    assert summary["index"] == 2


def test_binary_search_not_found():
    _, summary = run_algorithm(
        "binary_search",
        {"array": [1, 2, 5, 8, 9], "target": 7},
        {},
    )
    assert summary["found"] is False
