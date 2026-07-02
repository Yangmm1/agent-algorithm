"""在受限环境中执行用户提交的 Python 算法代码，并生成 StepEvent 序列。"""

from __future__ import annotations

import concurrent.futures
import inspect
import re
import sys
from typing import Any

from app.algorithms.helpers import make_step
from app.core.validators import is_sorted_ascending, validate_array_input, validate_binary_search_input
from app.schemas.step import StepAction
from app.services.traced_list import TraceRecord, TracedList

EXEC_TIMEOUT_SECONDS = 5
USER_CODE_FILENAME = "<user_code>"

ENTRY_FUNCTION_NAMES: dict[str, list[str]] = {
    "bubble_sort": ["bubble_sort"],
    "selection_sort": ["selection_sort"],
    "insertion_sort": ["insertion_sort"],
    "binary_search": ["binary_search"],
}

SAFE_BUILTINS: dict[str, Any] = {
    "len": len,
    "range": range,
    "int": int,
    "min": min,
    "max": max,
    "abs": abs,
    "sum": sum,
    "enumerate": enumerate,
    "True": True,
    "False": False,
    "None": None,
}


class _LineTracer:
    def __init__(self, filename: str) -> None:
        self.filename = filename
        self.current_line: int | None = None

    def trace(self, frame, event, arg):  # noqa: ANN001
        if event == "line" and frame.f_code.co_filename == self.filename:
            self.current_line = frame.f_lineno
        return self.trace


def run_user_code(
    algorithm_id: str,
    input_data: dict[str, Any],
    user_code: str,
) -> tuple[list[Any], dict[str, Any]]:
    user_code = user_code.strip()
    if not user_code:
        raise ValueError("用户代码不能为空")

    if algorithm_id == "binary_search":
        arr, target = validate_binary_search_input(input_data)
    else:
        arr = validate_array_input(input_data)
        target = None

    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
        future = executor.submit(_execute_user_code, algorithm_id, arr, target, user_code)
        try:
            return future.result(timeout=EXEC_TIMEOUT_SECONDS)
        except concurrent.futures.TimeoutError as exc:
            raise ValueError("代码执行超时（5 秒），请检查是否存在死循环") from exc
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(f"代码执行失败: {exc}") from exc


def _execute_user_code(
    algorithm_id: str,
    arr: list[int],
    target: int | None,
    user_code: str,
) -> tuple[list[Any], dict[str, Any]]:
    raw_records: list[tuple[TraceRecord, list[int]]] = []
    line_tracer = _LineTracer(USER_CODE_FILENAME)

    def on_event(record: TraceRecord) -> None:
        # 在事件触发时快照数组，避免 tuple 交换产生两次 swap 记录导致重放抵消
        raw_records.append((record, traced_arr.copy()))

    traced_arr = TracedList(
        arr,
        line_getter=lambda: line_tracer.current_line,
        on_event=on_event,
    )

    namespace: dict[str, Any] = {"__builtins__": SAFE_BUILTINS}

    sys.settrace(line_tracer.trace)
    try:
        code_obj = compile(user_code, USER_CODE_FILENAME, "exec")
        exec(code_obj, namespace)  # noqa: S102
        entry = _find_entry_function(namespace, algorithm_id)
        result = _call_entry(entry, traced_arr, target)
    except SyntaxError as exc:
        raise ValueError(f"语法错误: {exc.msg}（第 {exc.lineno} 行）") from exc
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError(str(exc)) from exc
    finally:
        sys.settrace(None)

    initial_array = list(arr)
    final_array = traced_arr.copy()
    steps = _records_to_steps(
        raw_records,
        initial_array,
        final_array,
        traced_arr,
        algorithm_id,
        target,
        result,
    )
    summary = _build_summary(algorithm_id, final_array, traced_arr, target, result)
    return steps, summary


def _find_entry_function(namespace: dict[str, Any], algorithm_id: str) -> Any:
    preferred = ENTRY_FUNCTION_NAMES.get(algorithm_id, [])
    for name in preferred:
        func = namespace.get(name)
        if callable(func):
            return func

    for name, value in namespace.items():
        if name.startswith("_") or name in {"arr", "array", "target"}:
            continue
        if callable(value):
            return value

    raise ValueError(
        f"未找到算法函数，请保留 def {preferred[0] if preferred else 'your_algo'}(...) 定义"
    )


def _call_entry(func: Any, traced_arr: TracedList, target: int | None) -> Any:
    params = list(inspect.signature(func).parameters)
    if len(params) >= 2 or target is not None:
        if target is None:
            raise ValueError("二分查找需要 target 参数")
        return func(traced_arr, target)
    return func(traced_arr)


def _records_to_steps(
    records: list[tuple[TraceRecord, list[int]]],
    initial_array: list[int],
    final_array: list[int],
    traced_arr: TracedList,
    algorithm_id: str,
    target: int | None,
    result: Any,
) -> list[Any]:
    steps: list[Any] = []
    step_idx = 0

    init_explanation = (
        f"初始数组：{initial_array}，目标值 target={target}"
        if target is not None
        else f"初始数组：{initial_array}"
    )
    if target is not None and not is_sorted_ascending(initial_array):
        init_explanation += "（提示：数组未升序排列，二分查找前提不满足，结果可能不正确）"
    init_meta: dict[str, Any] = {}
    if target is not None:
        init_meta["target"] = target
        init_meta["sorted"] = is_sorted_ascending(initial_array)
    steps.append(
        make_step(
            step_idx,
            StepAction.INIT,
            array=list(initial_array),
            meta=init_meta,
            explanation=init_explanation,
        )
    )
    step_idx += 1

    for record, array_snapshot in records:
        action = _map_action(record.action)
        explanation = _explain_record(record, action, target)
        meta: dict[str, Any] = {}
        if record.code_line is not None:
            meta["code_line"] = record.code_line

        steps.append(
            make_step(
                step_idx,
                action,
                indices=record.indices,
                values=record.values,
                pointers=record.pointers,
                array=list(array_snapshot),
                meta=meta,
                explanation=explanation,
            )
        )
        step_idx += 1

    done_meta: dict[str, Any] = {
        "comparisons": traced_arr.comparisons,
        "swaps": traced_arr.swaps,
        "executed_user_code": True,
    }
    if algorithm_id == "binary_search":
        found_index = result if isinstance(result, int) and result >= 0 else -1
        done_meta["found"] = found_index >= 0
        done_meta["index"] = found_index
        if target is not None:
            done_meta["target"] = target
        explanation = (
            f"查找结束。target={target} 在下标 {found_index}，共 {traced_arr.comparisons} 次比较"
            if found_index >= 0
            else f"未找到 target={target}，共 {traced_arr.comparisons} 次比较"
        )
        summary_indices = [found_index] if found_index >= 0 else []
    else:
        done_meta["result"] = final_array
        explanation = (
            f"排序完成。共 {traced_arr.comparisons} 次比较、{traced_arr.swaps} 次交换。"
            f"结果：{final_array}"
        )
        summary_indices = []

    steps.append(
        make_step(
            step_idx,
            StepAction.DONE,
            indices=summary_indices,
            array=final_array,
            meta=done_meta,
            explanation=explanation,
        )
    )
    return steps


def _map_action(action: str) -> StepAction:
    mapping = {
        "compare": StepAction.COMPARE,
        "swap": StepAction.SWAP,
        "set": StepAction.SET,
    }
    return mapping.get(action, StepAction.NOTE)


def _explain_record(
    record: TraceRecord,
    action: StepAction,
    target: int | None,
) -> str:
    if action == StepAction.COMPARE and len(record.indices) == 2:
        i, j = record.indices
        left, right = record.values[:2]
        return f"比较 arr[{i}]={left} 与 arr[{j}]={right}"
    if action == StepAction.COMPARE and len(record.indices) == 1:
        i = record.indices[0]
        left = record.values[0] if record.values else None
        return f"比较 arr[{i}]={left} 与 target={target}"
    if action == StepAction.SWAP and len(record.indices) == 2:
        i, j = record.indices
        return f"交换 arr[{i}] 与 arr[{j}]"
    if action == StepAction.SET and record.indices:
        i = record.indices[0]
        return f"写入 arr[{i}]={record.values[-1] if record.values else '?'}"
    return "执行一步"


def _build_summary(
    algorithm_id: str,
    final_array: list[int],
    traced_arr: TracedList,
    target: int | None,
    result: Any,
) -> dict[str, Any]:
    if algorithm_id == "binary_search":
        found_index = result if isinstance(result, int) and result >= 0 else -1
        return {
            "found": found_index >= 0,
            "index": found_index,
            "comparisons": traced_arr.comparisons,
            "executed_user_code": True,
        }

    return {
        "comparisons": traced_arr.comparisons,
        "swaps": traced_arr.swaps,
        "result": final_array,
        "executed_user_code": True,
    }
