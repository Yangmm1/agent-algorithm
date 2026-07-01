from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.helpers import make_step
from app.core.validators import validate_array_input
from app.schemas.step import StepAction


class SelectionSortGenerator(BaseStepGenerator):
    algorithm_id = "selection_sort"

    def validate_input(self, input_data: dict[str, Any]) -> None:
        validate_array_input(input_data)

    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[Any], dict[str, Any]]:
        arr = list(input_data["array"])
        steps = []
        step_idx = 0
        comparisons = 0
        swaps = 0
        n = len(arr)

        steps.append(
            make_step(
                step_idx,
                StepAction.INIT,
                array=arr.copy(),
                explanation=f"初始数组：{arr}",
            )
        )
        step_idx += 1

        for i in range(n):
            min_idx = i
            steps.append(
                make_step(
                    step_idx,
                    StepAction.POINTER,
                    indices=[i],
                    pointers={"i": i, "min": min_idx},
                    array=arr.copy(),
                    explanation=f"第 {i + 1} 轮：假设 arr[{i}]={arr[i]} 为当前最小值",
                )
            )
            step_idx += 1

            for j in range(i + 1, n):
                comparisons += 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.COMPARE,
                        indices=[min_idx, j],
                        values=[arr[min_idx], arr[j]],
                        pointers={"i": i, "j": j, "min": min_idx},
                        array=arr.copy(),
                        explanation=(
                            f"比较 arr[{min_idx}]={arr[min_idx]} 与 "
                            f"arr[{j}]={arr[j]}"
                        ),
                    )
                )
                step_idx += 1

                if arr[j] < arr[min_idx]:
                    min_idx = j
                    steps.append(
                        make_step(
                            step_idx,
                            StepAction.POINTER,
                            indices=[min_idx],
                            pointers={"i": i, "j": j, "min": min_idx},
                            array=arr.copy(),
                            explanation=f"发现更小值 arr[{min_idx}]={arr[min_idx]}，更新 min",
                        )
                    )
                    step_idx += 1

            if min_idx != i:
                arr[i], arr[min_idx] = arr[min_idx], arr[i]
                swaps += 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.SWAP,
                        indices=[i, min_idx],
                        values=[arr[i], arr[min_idx]],
                        pointers={"i": i, "min": min_idx},
                        array=arr.copy(),
                        explanation=f"将最小值放到 arr[{i}]，交换 arr[{i}] 与 arr[{min_idx}]",
                    )
                )
                step_idx += 1

        steps.append(
            make_step(
                step_idx,
                StepAction.DONE,
                array=arr.copy(),
                meta={"comparisons": comparisons, "swaps": swaps},
                explanation=(
                    f"排序完成。共 {comparisons} 次比较、{swaps} 次交换。"
                    f"结果：{arr}"
                ),
            )
        )

        return steps, {
            "comparisons": comparisons,
            "swaps": swaps,
            "result": arr,
        }
