from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.helpers import make_step
from app.core.validators import validate_array_input
from app.schemas.step import StepAction


class BubbleSortGenerator(BaseStepGenerator):
    algorithm_id = "bubble_sort"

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
            for j in range(0, n - i - 1):
                comparisons += 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.COMPARE,
                        indices=[j, j + 1],
                        values=[arr[j], arr[j + 1]],
                        pointers={"i": i, "j": j},
                        array=arr.copy(),
                        explanation=(
                            f"第 {i + 1} 轮：比较 arr[{j}]={arr[j]} 与 "
                            f"arr[{j + 1}]={arr[j + 1]}"
                        ),
                    )
                )
                step_idx += 1

                if arr[j] > arr[j + 1]:
                    arr[j], arr[j + 1] = arr[j + 1], arr[j]
                    swaps += 1
                    steps.append(
                        make_step(
                            step_idx,
                            StepAction.SWAP,
                            indices=[j, j + 1],
                            values=[arr[j], arr[j + 1]],
                            pointers={"i": i, "j": j},
                            array=arr.copy(),
                            explanation=(
                                f"arr[{j}] > arr[{j + 1}]，交换后 "
                                f"arr[{j}]={arr[j]}, arr[{j + 1}]={arr[j + 1]}"
                            ),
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

        summary = {
            "comparisons": comparisons,
            "swaps": swaps,
            "result": arr,
        }
        return steps, summary
