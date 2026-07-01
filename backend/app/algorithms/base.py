from abc import ABC, abstractmethod
from typing import Any

from app.schemas.step import StepEvent


class BaseStepGenerator(ABC):
    algorithm_id: str

    @abstractmethod
    def validate_input(self, input_data: dict[str, Any]) -> None:
        """非法输入应抛出 ValueError。"""

    @abstractmethod
    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[StepEvent], dict[str, Any]]:
        """返回 (steps, summary)。"""
