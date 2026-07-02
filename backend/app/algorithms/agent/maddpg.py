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
                panel="多智能体结构",
                explanation="MADDPG：训练时「裁判看全场」，执行时「每个球员只看自己」。",
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "2 个 Agent 各有一个 Actor（做决策）",
                    "phase": "intro",
                    "actors": [
                        {"name": "Agent 1", "obs": "局部观察 o₁", "action": None, "active": True},
                        {"name": "Agent 2", "obs": "局部观察 o₂", "action": None, "active": True},
                    ],
                    "critic": {"label": "中央 Critic", "detail": "训练时才启用", "Q": None, "active": False},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="各自选动作",
                explanation="每个 Agent 根据自己的观察独立选动作（加噪声探索）。",
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "执行阶段：各看各的，各做各的",
                    "phase": "act",
                    "actors": [
                        {"name": "Agent 1", "obs": "o₁", "action": "a₁ = 0.3", "active": True},
                        {"name": "Agent 2", "obs": "o₂", "action": "a₂ = -0.1", "active": True},
                    ],
                    "critic": {"label": "中央 Critic", "detail": "执行时不参与", "Q": None, "active": False},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="裁判打分",
                explanation="训练时 Critic 看到全局状态 + 所有人的动作，给出 Q 值（这步好不好）。",
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "训练阶段：Critic 看全局",
                    "phase": "evaluate",
                    "actors": [
                        {"name": "Agent 1", "obs": "o₁", "action": "a₁ = 0.3", "active": False},
                        {"name": "Agent 2", "obs": "o₂", "action": "a₂ = -0.1", "active": False},
                    ],
                    "critic": {"label": "中央 Critic", "detail": "Q(s, a₁, a₂)", "Q": 2.7, "active": True},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="反向指导",
                explanation="Critic 告诉每个 Actor：你的动作该怎么微调才能提高 Q 值。",
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "Critic 的梯度反馈给各 Actor",
                    "phase": "update",
                    "actors": [
                        {"name": "Agent 1", "obs": "更新 θ₁", "action": "↑ 提高 Q", "active": True},
                        {"name": "Agent 2", "obs": "更新 θ₂", "action": "↑ 提高 Q", "active": True},
                    ],
                    "critic": {"label": "中央 Critic", "detail": "同步更新", "Q": 2.7, "active": True},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="口诀：集中训练（Critic 看全局）、分散执行（Actor 看局部）。",
            nodes=[],
            edges=[],
            metrics={"Q": 2.7},
            viz={
                "type": "multi_agent_rl",
                "caption": "✓ 策略改进完成",
                "phase": "done",
                "actors": [
                    {"name": "Agent 1", "obs": "更优策略", "action": "✓", "active": True},
                    {"name": "Agent 2", "obs": "更优策略", "action": "✓", "active": True},
                ],
                "critic": {"label": "中央 Critic", "detail": "Q = 2.7", "Q": 2.7, "active": True},
            },
            summary={"paradigm": "multi-agent RL", "key_idea": "centralized training, decentralized execution"},
        )
