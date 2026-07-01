from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class A3CGenerator(BaseStepGenerator):
    algorithm_id = "a3c"

    def validate_input(self, input_data: dict[str, Any]) -> None:
        validate_agent_input(input_data)

    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[Any], dict[str, Any]]:
        steps: list[Any] = []
        idx = 0

        steps.append(
            flow_step(
                idx,
                action=StepAction.INIT,
                panel="异步架构",
                explanation="A3C（Asynchronous A2C）：多个 Worker 并行与环境交互，共享全局网络。",
                nodes=[
                    {"id": "w1", "label": "Worker 1", "row": 0, "col": 0, "state": "active"},
                    {"id": "w2", "label": "Worker 2", "row": 0, "col": 1, "state": "active"},
                    {"id": "w3", "label": "Worker 3", "row": 0, "col": 2, "state": "active"},
                    {"id": "global", "label": "Global Network", "sublabel": "θ_global", "row": 2, "col": 1, "state": "idle"},
                ],
                edges=[],
                metrics={"workers": 3},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="并行 Rollout",
                explanation="各 Worker 复制全局参数，独立采样不同环境的轨迹（异步）。",
                nodes=[
                    {"id": "w1", "label": "Worker 1", "sublabel": "env A", "row": 0, "col": 0, "state": "active"},
                    {"id": "w2", "label": "Worker 2", "sublabel": "env B", "row": 0, "col": 1, "state": "active"},
                    {"id": "w3", "label": "Worker 3", "sublabel": "env C", "row": 0, "col": 2, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="本地梯度",
                explanation="每个 Worker 计算本地 Actor-Critic 梯度 ∇θ_local，不等待其他 Worker。",
                nodes=[
                    {"id": "w1", "label": "Worker 1", "sublabel": "∇θ₁", "row": 0, "col": 0, "state": "active"},
                    {"id": "w2", "label": "Worker 2", "sublabel": "∇θ₂", "row": 0, "col": 1, "state": "active"},
                    {"id": "w3", "label": "Worker 3", "sublabel": "∇θ₃", "row": 0, "col": 2, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="异步推送",
                explanation="Worker 异步将梯度推送到 Global Network，更新共享参数 θ_global。",
                nodes=[
                    {"id": "w1", "label": "Worker 1", "row": 0, "col": 0, "state": "idle"},
                    {"id": "w2", "label": "Worker 2", "row": 0, "col": 1, "state": "idle"},
                    {"id": "w3", "label": "Worker 3", "row": 0, "col": 2, "state": "idle"},
                    {"id": "global", "label": "Global Network", "sublabel": "θ ← θ + Σ∇", "row": 2, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "w1", "to": "global", "highlight": True},
                    {"from": "w2", "to": "global", "highlight": True},
                    {"from": "w3", "to": "global", "highlight": True},
                ],
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="A3C 通过异步并行打破数据相关性，无需 Experience Replay 也能稳定训练。",
            nodes=[
                {"id": "global", "label": "Global Network", "row": 1, "col": 1, "state": "active"},
            ],
            edges=[],
            metrics={"workers": 3, "async_updates": True},
            summary={"paradigm": "async actor-critic", "key_idea": "parallel workers, shared global net"},
        )
