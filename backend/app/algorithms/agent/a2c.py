from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class A2CGenerator(BaseStepGenerator):
    algorithm_id = "a2c"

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
                panel="同步采样",
                explanation="A2C（Advantage Actor-Critic）：单进程同步收集一条 rollout 轨迹。",
                nodes=[
                    {"id": "env", "label": "Environment", "row": 0, "col": 1, "state": "active"},
                    {"id": "actor", "label": "Actor π(a|s)", "row": 1, "col": 0, "state": "idle"},
                    {"id": "critic", "label": "Critic V(s)", "row": 1, "col": 2, "state": "idle"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Rollout",
                explanation="Actor 在环境中交互 T 步，收集 (s_t, a_t, r_t) 序列。",
                nodes=[
                    {"id": "env", "label": "Environment", "sublabel": "s₀→s₁→s₂", "row": 0, "col": 1, "state": "active"},
                    {"id": "actor", "label": "Actor π", "sublabel": "采样 a_t", "row": 1, "col": 0, "state": "active"},
                ],
                edges=[{"from": "actor", "to": "env", "highlight": True}],
                metrics={"T": 3, "total_reward": 2.5},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="价值估计",
                explanation="Critic 估计各状态价值 V(s_t)，用于构造优势函数。",
                nodes=[
                    {"id": "critic", "label": "Critic V(s)", "sublabel": "V=[0.8,1.2,0.5]", "row": 1, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"V_mean": 0.83},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="优势计算",
                explanation="计算 Advantage：A_t = G_t - V(s_t)，其中 G_t 为折扣回报。",
                nodes=[
                    {"id": "adv", "label": "Advantage A", "sublabel": "A=[1.7,0.3,-0.2]", "row": 0, "col": 1, "state": "active"},
                    {"id": "critic", "label": "Critic V(s)", "row": 2, "col": 1, "state": "idle"},
                ],
                edges=[{"from": "critic", "to": "adv", "label": "G - V"}],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="联合更新",
                explanation="Actor 用 A_t 加权策略梯度；Critic 用 TD 误差更新价值网络。",
                nodes=[
                    {"id": "actor", "label": "Actor π", "sublabel": "∇J = E[∇logπ·A]", "row": 0, "col": 0, "state": "active"},
                    {"id": "critic", "label": "Critic V", "sublabel": "MSE(V, G)", "row": 0, "col": 2, "state": "active"},
                ],
                edges=[],
                metrics={"policy_loss": 0.21, "value_loss": 0.08},
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="A2C 同步更新 Actor 与 Critic，比纯策略梯度方差更小、更稳定。",
            nodes=[
                {"id": "actor", "label": "Actor π", "row": 0, "col": 0, "state": "active"},
                {"id": "critic", "label": "Critic V", "row": 0, "col": 2, "state": "active"},
            ],
            edges=[{"from": "critic", "to": "actor", "label": "advantage"}],
            metrics={"total_reward": 2.5},
            summary={"paradigm": "actor-critic", "key_idea": "advantage reduces variance"},
        )
