from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.agent.a2a import A2AGenerator
from app.algorithms.agent.a2c import A2CGenerator
from app.algorithms.agent.a3c import A3CGenerator
from app.algorithms.agent.dpo_drpo import DPOGenerator, DRPOGenerator
from app.algorithms.agent.grpo_gspo import GRPOGenerator, GSPOGenerator
from app.algorithms.agent.maddpg import MADDPGGenerator
from app.algorithms.agent.ppo import PPOGenerator
from app.algorithms.searching.binary_search import BinarySearchGenerator
from app.algorithms.sorting.bubble_sort import BubbleSortGenerator
from app.algorithms.sorting.insertion_sort import InsertionSortGenerator
from app.algorithms.sorting.selection_sort import SelectionSortGenerator
from app.schemas.step import StepEvent

GENERATORS: dict[str, BaseStepGenerator] = {
    BubbleSortGenerator.algorithm_id: BubbleSortGenerator(),
    SelectionSortGenerator.algorithm_id: SelectionSortGenerator(),
    InsertionSortGenerator.algorithm_id: InsertionSortGenerator(),
    BinarySearchGenerator.algorithm_id: BinarySearchGenerator(),
    A2AGenerator.algorithm_id: A2AGenerator(),
    MADDPGGenerator.algorithm_id: MADDPGGenerator(),
    A2CGenerator.algorithm_id: A2CGenerator(),
    A3CGenerator.algorithm_id: A3CGenerator(),
    GRPOGenerator.algorithm_id: GRPOGenerator(),
    GSPOGenerator.algorithm_id: GSPOGenerator(),
    DPOGenerator.algorithm_id: DPOGenerator(),
    DRPOGenerator.algorithm_id: DRPOGenerator(),
    PPOGenerator.algorithm_id: PPOGenerator(),
}


def get_generator(algorithm_id: str) -> BaseStepGenerator | None:
    return GENERATORS.get(algorithm_id)


USER_CODE_ALGORITHMS = frozenset(
    {"bubble_sort", "selection_sort", "insertion_sort", "binary_search"}
)


def run_algorithm(
    algorithm_id: str, input_data: dict[str, Any], options: dict[str, Any]
) -> tuple[list[StepEvent], dict[str, Any]]:
    user_code = options.get("user_code")
    if isinstance(user_code, str) and user_code.strip():
        if algorithm_id not in USER_CODE_ALGORITHMS:
            raise ValueError("该算法暂不支持用户代码执行")
        from app.services.code_runner import run_user_code

        return run_user_code(algorithm_id, input_data, user_code)

    generator = get_generator(algorithm_id)
    if generator is None:
        raise KeyError(f"未知算法: {algorithm_id}")

    generator.validate_input(input_data)
    return generator.generate(input_data, options)
