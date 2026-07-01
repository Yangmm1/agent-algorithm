from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class GRPOGenerator(BaseStepGenerator):
    algorithm_id = "grpo"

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
                panel="组采样",
                explanation="GRPO（Group Relative Policy Optimization）：对同一 prompt 采样一组输出。",
                nodes=[
                    {"id": "prompt", "label": "Prompt x", "row": 0, "col": 1, "state": "active"},
                    {"id": "g", "label": "Group G", "sublabel": "y₁,y₂,y₃,y₄", "row": 1, "col": 1, "state": "idle"},
                ],
                edges=[],
                metrics={"group_size": 4},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="组内奖励",
                explanation="对组内每条输出计算奖励 r_i（如正确性、格式分）。",
                nodes=[
                    {"id": "g", "label": "Group G", "sublabel": "r=[0.2,0.8,0.5,0.1]", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"r_max": 0.8, "r_min": 0.1},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="相对优势",
                explanation="在组内计算相对优势：A_i = r_i - mean(r)，无需单独 Critic 网络。",
                nodes=[
                    {"id": "adv", "label": "Relative Advantage", "sublabel": "A=[-0.3,0.3,0,−0.4]", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"mean_r": 0.4},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="策略更新",
                explanation="用组内相对优势加权策略梯度，提升高奖励输出概率、压低低奖励输出。",
                nodes=[
                    {"id": "policy", "label": "Policy π_θ", "sublabel": "∇L_GRPO", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"loss": 0.15},
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="GRPO 用组内相对比较替代绝对奖励 baseline，适合 LLM RL 微调且无需 Critic。",
            nodes=[{"id": "policy", "label": "Policy π_θ", "row": 0, "col": 1, "state": "active"}],
            edges=[],
            metrics={"group_size": 4},
            summary={"paradigm": "LLM RL", "key_idea": "group-relative advantages"},
        )


class GSPOGenerator(BaseStepGenerator):
    algorithm_id = "gspo"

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
                panel="序列级分组",
                explanation="GSPO（Group Sequence Policy Optimization）：在序列级别而非 token 级别做组优化。",
                nodes=[
                    {"id": "prompt", "label": "Prompt", "row": 0, "col": 1, "state": "active"},
                    {"id": "seq", "label": "Full Sequences", "sublabel": "完整回答 y", "row": 1, "col": 1, "state": "idle"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="序列采样",
                explanation="采样 G 条完整序列 y_i，每条序列有整体 reward R(y_i)。",
                nodes=[
                    {"id": "seq", "label": "Sequences", "sublabel": "R=[0.3,0.9,0.6,0.2]", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"group_size": 4},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="序列级相对优势",
                explanation="对整条序列计算相对优势，避免 token 级 credit assignment 噪声。",
                nodes=[
                    {"id": "adv", "label": "Sequence Advantage", "sublabel": "A_seq", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="序列策略更新",
                explanation="以序列 log-prob 之和作为优化对象，更新 π_θ 使高奖励序列概率上升。",
                nodes=[
                    {"id": "policy", "label": "Policy π_θ", "sublabel": "Σ log π(y_i|x)", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"loss": 0.12},
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="GSPO 强调序列级优化，比 token 级 GRPO 更稳定，适合长文本生成对齐。",
            nodes=[{"id": "policy", "label": "Policy π_θ", "row": 0, "col": 1, "state": "active"}],
            edges=[],
            metrics={"level": "sequence"},
            summary={"paradigm": "LLM RL", "key_idea": "sequence-level group optimization"},
        )
