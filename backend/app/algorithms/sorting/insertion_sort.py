from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.helpers import make_step
from app.core.validators import validate_array_input
from app.schemas.step import StepAction


class InsertionSortGenerator(BaseStepGenerator):
    algorithm_id = "insertion_sort"

    def validate_input(self, input_data: dict[str, Any]) -> None:
        validate_array_input(input_data)

    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[Any], dict[str, Any]]:
        arr = list(input_data["array"])
        steps = []
        step_idx = 0
        comparisons = 0
        shifts = 0
        n = len(arr)

        steps.append(
            make_step(
                step_idx,
                StepAction.INIT,
                array=arr.copy(),
                explanation=f"初始数组：{arr}。前 1 个元素视为已排序区间。",
            )
        )
        step_idx += 1

        for i in range(1, n):
            key = arr[i]
            steps.append(
                make_step(
                    step_idx,
                    StepAction.HIGHLIGHT,
                    indices=[i],
                    values=[key],
                    pointers={"i": i},
                    array=arr.copy(),
                    explanation=f"取出待插入元素 key=arr[{i}]={key}",
                )
            )
            step_idx += 1

            j = i - 1
            while j >= 0:
                comparisons += 1
                steps.append(
                    make_step(
                        step_idx,
                        StepAction.COMPARE,
                        indices=[j, i],
                        values=[arr[j], key],
                        pointers={"i": i, "j": j},
                        array=arr.copy(),
                        explanation=f"比较 arr[{j}]={arr[j]} 与 key={key}",
                    )
                )
                step_idx += 1

                if arr[j] > key:
                    arr[j + 1] = arr[j]
                    shifts += 1
                    steps.append(
                        make_step(
                            step_idx,
                            StepAction.SET,
                            indices=[j + 1],
                            values=[arr[j + 1]],
                            pointers={"i": i, "j": j},
                            array=arr.copy(),
                            explanation=f"arr[{j}] > key，将 arr[{j}] 右移到 arr[{j + 1}]",
                        )
                    )
                    step_idx += 1
                    j -= 1
                else:
                    break

            arr[j + 1] = key
            steps.append(
                make_step(
                    step_idx,
                    StepAction.SET,
                    indices=[j + 1],
                    values=[key],
                    pointers={"i": i, "j": j + 1},
                    array=arr.copy(),
                    explanation=f"找到插入位置 arr[{j + 1}]={key}",
                )
            )
            step_idx += 1

        steps.append(
            make_step(
                step_idx,
                StepAction.DONE,
                array=arr.copy(),
                meta={"comparisons": comparisons, "shifts": shifts},
                explanation=(
                    f"排序完成。共 {comparisons} 次比较、{shifts} 次移动。"
                    f"结果：{arr}"
                ),
            )
        )

        return steps, {
            "comparisons": comparisons,
            "shifts": shifts,
            "result": arr,
        }
