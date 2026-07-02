from app.services.code_runner import run_user_code

BUBBLE_CODE = """
def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr
"""

BINARY_CODE = """
def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
"""


def test_run_user_bubble_sort():
    steps, summary = run_user_code(
        "bubble_sort",
        {"array": [5, 2, 8, 1, 9]},
        BUBBLE_CODE,
    )
    assert summary["result"] == [1, 2, 5, 8, 9]
    assert summary["executed_user_code"] is True
    assert steps[0].action == "init"
    assert steps[0].array == [5, 2, 8, 1, 9]
    assert steps[-1].action == "done"
    assert steps[-1].array == [1, 2, 5, 8, 9]
    assert any(step.action == "compare" for step in steps)
    assert any(step.action == "swap" for step in steps)
    assert any(step.action == "swap" and step.array != [5, 2, 8, 1, 9] for step in steps)
    assert any(step.meta.get("code_line") for step in steps)

    for step in steps:
        if step.action != "compare" or len(step.indices) != 2:
            continue
        i, j = step.indices
        assert step.array[i] == step.values[0]
        assert step.array[j] == step.values[1]

    first_swap = next(step for step in steps if step.action == "swap")
    assert first_swap.array == [2, 5, 8, 1, 9]
    assert first_swap.indices == [0, 1]
    assert summary["swaps"] == 4


def test_run_user_binary_search():
    steps, summary = run_user_code(
        "binary_search",
        {"array": [1, 2, 5, 8, 9], "target": 5},
        BINARY_CODE,
    )
    assert summary["found"] is True
    assert summary["index"] == 2
    assert steps[-1].action == "done"
    assert steps[0].array == [1, 2, 5, 8, 9]


def test_run_user_binary_search_keeps_unsorted_array():
    steps, _ = run_user_code(
        "binary_search",
        {"array": [9, 8, 5, 2, 1], "target": 5},
        BINARY_CODE,
    )
    assert steps[0].array == [9, 8, 5, 2, 1]


def test_run_user_code_syntax_error():
    try:
        run_user_code("bubble_sort", {"array": [1, 2, 3]}, "def bubble_sort(arr)\n    pass")
        assert False, "should raise"
    except ValueError as exc:
        assert "语法错误" in str(exc)
