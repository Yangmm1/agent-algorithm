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
    assert any(step.action == "compare" for step in steps)
    assert any(step.action == "swap" for step in steps)
    assert steps[-1].action == "done"
    assert any(step.meta.get("code_line") for step in steps)


def test_run_user_binary_search():
    steps, summary = run_user_code(
        "binary_search",
        {"array": [1, 2, 5, 8, 9], "target": 5},
        BINARY_CODE,
    )
    assert summary["found"] is True
    assert summary["index"] == 2
    assert steps[-1].action == "done"


def test_run_user_code_syntax_error():
    try:
        run_user_code("bubble_sort", {"array": [1, 2, 3]}, "def bubble_sort(arr)\n    pass")
        assert False, "should raise"
    except ValueError as exc:
        assert "语法错误" in str(exc)
