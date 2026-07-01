from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class DPOGenerator(BaseStepGenerator):
    algorithm_id = "dpo"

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
                panel="偏好数据",
                explanation="DPO（Direct Preference Optimization）：从人类偏好构造 (x, y_w, y_l) 三元组。",
                nodes=[
                    {"id": "x", "label": "Prompt x", "row": 0, "col": 1, "state": "active"},
                    {"id": "yw", "label": "y_w (chosen)", "sublabel": "偏好回答", "row": 1, "col": 0, "state": "active"},
                    {"id": "yl", "label": "y_l (rejected)", "sublabel": "非偏好回答", "row": 1, "col": 2, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="隐式奖励",
                explanation="DPO 将 reward 隐含在策略比值中，无需单独训练 Reward Model。",
                nodes=[
                    {"id": "pi", "label": "Policy π_θ", "row": 0, "col": 0, "state": "active"},
                    {"id": "ref", "label": "Reference π_ref", "row": 0, "col": 2, "state": "active"},
                    {"id": "ratio", "label": "log π/π_ref", "row": 1, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "pi", "to": "ratio"},
                    {"from": "ref", "to": "ratio", "highlight": True},
                ],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="DPO 损失",
                explanation="最小化 DPO loss：-log σ(β·(log π(y_w)/π_ref(y_w) - log π(y_l)/π_ref(y_l)))。",
                nodes=[
                    {"id": "loss", "label": "DPO Loss L", "sublabel": "偏好对比", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
                metrics={"beta": 0.1, "loss": 0.34},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="策略更新",
                explanation="梯度下降使 chosen 回答概率相对 rejected 上升，同时 KL 约束防止偏离 π_ref 过远。",
                nodes=[
                    {"id": "pi", "label": "Policy π_θ", "sublabel": "θ ← θ - ∇L", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="DPO 直接从偏好对学习，跳过 RL 循环与 Reward Model，是对齐训练的主流方法之一。",
            nodes=[
                {"id": "yw", "label": "y_w ↑", "row": 0, "col": 0, "state": "active"},
                {"id": "yl", "label": "y_l ↓", "row": 0, "col": 2, "state": "dim"},
            ],
            edges=[],
            metrics={"loss": 0.34},
            summary={"paradigm": "preference alignment", "key_idea": "implicit reward from policy ratio"},
        )


class DRPOGenerator(BaseStepGenerator):
    algorithm_id = "drpo"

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
                panel="直接奖励信号",
                explanation="DRPO（Direct Reward Policy Optimization）：直接用标量 reward 监督策略，无需偏好对。",
                nodes=[
                    {"id": "x", "label": "Input x", "row": 0, "col": 1, "state": "active"},
                    {"id": "y", "label": "Output y", "row": 1, "col": 1, "state": "idle"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="采样与评分",
                explanation="策略生成输出 y，外部 reward 函数 R(x,y) 给出即时分数（如正确性、BLEU）。",
                nodes=[
                    {"id": "pi", "label": "Policy π_θ", "row": 0, "col": 0, "state": "active"},
                    {"id": "y", "label": "Output y", "row": 0, "col": 2, "state": "active"},
                    {"id": "r", "label": "Reward R(x,y)", "sublabel": "R=0.85", "row": 1, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "pi", "to": "y", "highlight": True},
                    {"from": "y", "to": "r", "highlight": True},
                ],
                metrics={"R": 0.85},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="奖励加权更新",
                explanation="用 reward 加权 log-prob：∇J = E[R(x,y) · ∇ log π_θ(y|x)]，高 reward 样本贡献更大。",
                nodes=[
                    {"id": "loss", "label": "Weighted Loss", "sublabel": "-R·log π", "row": 0, "col": 1, "state": "active"},
                ],
                edges=[],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="与 DPO 对比",
                explanation="DRPO 需要可计算的 reward；DPO 只需偏好排序。DRPO 更简单但 reward 设计是关键。",
                nodes=[
                    {"id": "drpo", "label": "DRPO", "sublabel": "scalar R", "row": 0, "col": 0, "state": "active"},
                    {"id": "dpo", "label": "DPO", "sublabel": "pair (y_w,y_l)", "row": 0, "col": 2, "state": "idle"},
                ],
                edges=[],
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="DRPO 适合有明确 reward 信号的场景，是 RLHF 流水线中 Reward Model + PPO 的轻量替代思路。",
            nodes=[{"id": "pi", "label": "Policy π_θ", "row": 0, "col": 1, "state": "active"}],
            edges=[],
            metrics={"R": 0.85},
            summary={"paradigm": "direct reward alignment", "key_idea": "reward-weighted policy gradient"},
        )
