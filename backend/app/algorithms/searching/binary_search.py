from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.helpers import make_step
from app.core.validators import is_sorted_ascending, validate_binary_search_input
from app.schemas.step import StepAction


class BinarySearchGenerator(BaseStepGenerator):
    algorithm_id = "binary_search"

    def validate_input(self, input_data: dict[str, Any]) -> None:
        validate_binary_search_input(input_data)

    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[Any], dict[str, Any]]:
        arr, target = validate_binary_search_input(input_data)
        arr = list(arr)
        steps = []
        step_idx = 0
        comparisons = 0

        init_explanation = f"初始数组：{arr}，目标值 target={target}"
        if not is_sorted_ascending(arr):
            init_explanation += "（提示：数组未升序排列，二分查找前提不满足，结果可能不正确）"

        steps.append(
            make_step(
                step_idx,
                StepAction.INIT,
                array=arr.copy(),
                values=[target],
                meta={"target": target, "sorted": is_sorted_ascending(arr)},
                explanation=init_explanation,
            )
        )
        step_idx += 1

        left, right = 0, len(arr) - 1
        found_index: int | None = None

        while left <= right:
            mid = (left + right) // 2
            comparisons += 1

            steps.append(
                make_step(
                    step_idx,
                    StepAction.POINTER,
                    indices=[left, mid, right],
                    values=[arr[left], arr[mid], arr[right], target],
                    pointers={"left": left, "mid": mid, "right": right},
                    array=arr.copy(),
                    meta={"target": target},
                    explanation=(
                        f"搜索区间 [{left}, {right}]，"
                        f"mid={mid}，arr[mid]={arr[mid]}，比较 target={target}"
                    ),
                )
            )
            step_idx += 1

            if arr[mid] == target:
                found_index = mid
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.HIGHLIGHT,
                        indices=[mid],
                        values=[target],
                        pointers={"left": left, "mid": mid, "right": right},
                        array=arr.copy(),
                        explanation=f"找到目标！arr[{mid}]={target}",
                    )
                )
                step_idx += 1
                break

            if arr[mid] < target:
                left = mid + 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.NOTE,
                        pointers={"left": left, "mid": mid, "right": right},
                        array=arr.copy(),
                        explanation=f"arr[mid] < target，缩小到右半区间，left={left}",
                    )
                )
            else:
                right = mid - 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.NOTE,
                        pointers={"left": left, "mid": mid, "right": right},
                        array=arr.copy(),
                        explanation=f"arr[mid] > target，缩小到左半区间，right={right}",
                    )
                )
            step_idx += 1

        if found_index is None:
            steps.append(
                make_step(
                    step_idx,
                    StepAction.DONE,
                    array=arr.copy(),
                    meta={"found": False, "target": target, "comparisons": comparisons},
                    explanation=f"未找到 target={target}，共 {comparisons} 次比较",
                )
            )
            summary = {"found": False, "index": -1, "comparisons": comparisons}
        else:
            steps.append(
                make_step(
                    step_idx,
                    StepAction.DONE,
                    indices=[found_index],
                    values=[target],
                    array=arr.copy(),
                    meta={"found": True, "target": target, "index": found_index, "comparisons": comparisons},
                    explanation=(
                        f"查找结束。target={target} 在下标 {found_index}，"
                        f"共 {comparisons} 次比较"
                    ),
                )
            )
            summary = {
                "found": True,
                "index": found_index,
                "comparisons": comparisons,
                "result": arr,
            }

        return steps, summary
