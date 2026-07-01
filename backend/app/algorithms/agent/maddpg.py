from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class MADDPGGenerator(BaseStepGenerator):
    algorithm_id = "maddpg"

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
                panel="多智能体设定",
                explanation="MADDPG：每个 Agent 有分散式 Actor，Critic 集中输入全局状态与所有动作。",
                nodes=[
                    {"id": "a1", "label": "Actor 1", "sublabel": "π₁(o₁)", "row": 0, "col": 0, "state": "active"},
                    {"id": "a2", "label": "Actor 2", "sublabel": "π₂(o₂)", "row": 0, "col": 2, "state": "active"},
                    {"id": "c", "label": "Centralized Critic", "sublabel": "Q(s,a₁,a₂)", "row": 2, "col": 1, "state": "idle"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="动作采样",
                explanation="各 Agent 根据局部观察独立采样动作 a₁, a₂（确定性策略 + 探索噪声）。",
                nodes=[
                    {"id": "a1", "label": "Actor 1", "sublabel": "a₁=0.3", "row": 0, "col": 0, "state": "active"},
                    {"id": "a2", "label": "Actor 2", "sublabel": "a₂=-0.1", "row": 0, "col": 2, "state": "active"},
                    {"id": "c", "label": "Centralized Critic", "row": 2, "col": 1, "state": "idle"},
                ],
                edges=[],
                metrics={"a1": 0.3, "a2": -0.1},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Critic 评估",
                explanation="集中式 Critic 接收全局状态 s 与联合动作 (a₁,a₂)，估计 Q 值用于指导 Actor。",
                nodes=[
                    {"id": "a1", "label": "Actor 1", "row": 0, "col": 0, "state": "idle"},
                    {"id": "a2", "label": "Actor 2", "row": 0, "col": 2, "state": "idle"},
                    {"id": "c", "label": "Centralized Critic", "sublabel": "Q=2.7", "row": 2, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "a1", "to": "c", "label": "a₁"},
                    {"from": "a2", "to": "c", "label": "a₂", "highlight": True},
                ],
                metrics={"Q": 2.7},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="策略梯度更新",
                explanation="根据 Critic 提供的 ∇Q，各 Actor 沿提升 Q 的方向更新参数（DDPG 风格）。",
                nodes=[
                    {"id": "a1", "label": "Actor 1", "sublabel": "θ₁ ← θ₁+α∇", "row": 0, "col": 0, "state": "active"},
                    {"id": "a2", "label": "Actor 2", "sublabel": "θ₂ ← θ₂+α∇", "row": 0, "col": 2, "state": "active"},
                    {"id": "c", "label": "Centralized Critic", "sublabel": "更新 target Q", "row": 2, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "c", "to": "a1", "label": "∇Q/∇a₁", "highlight": True},
                    {"from": "c", "to": "a2", "label": "∇Q/∇a₂", "highlight": True},
                ],
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="MADDPG 解决多智能体非平稳性：训练时 Critic 看全局，执行时 Actor 仅看局部。",
            nodes=[
                {"id": "a1", "label": "Actor 1", "row": 0, "col": 0, "state": "active"},
                {"id": "a2", "label": "Actor 2", "row": 0, "col": 2, "state": "active"},
                {"id": "c", "label": "Centralized Critic", "row": 2, "col": 1, "state": "active"},
            ],
            edges=[],
            metrics={"Q": 2.7, "actors": 2},
            summary={"paradigm": "multi-agent RL", "key_idea": "centralized training, decentralized execution"},
        )
