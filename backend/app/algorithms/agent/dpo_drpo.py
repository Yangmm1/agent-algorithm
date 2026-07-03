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
                panel="人类二选一",
                explanation="DPO 数据：同一问题，一个好回答 (chosen) 和一个差回答 (rejected)。",
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "人类标注：左边更好，右边更差",
                    "prompt": "用户：如何学习算法？",
                    "phase": "data",
                    "chosen": {
                        "title": "✓ 好回答 (chosen)",
                        "text": "建议从基础数据结构开始，配合可视化工具逐步理解...",
                        "score": None,
                    },
                    "rejected": {
                        "title": "✗ 差回答 (rejected)",
                        "text": "背就完了，不用理解。",
                        "score": None,
                    },
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="比较两个模型",
                explanation="对比「当前模型 π」和「参考模型 π_ref」对两个回答的偏好程度。",
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "看当前模型是否比参考模型更偏好好回答",
                    "prompt": "用户：如何学习算法？",
                    "phase": "compare",
                    "chosen": {"title": "✓ 好回答", "text": "建议从基础数据结构...", "score": 0.72},
                    "rejected": {"title": "✗ 差回答", "text": "背就完了...", "score": 0.15},
                    "models": {"current": "π_θ 当前", "reference": "π_ref 参考"},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="DPO 损失",
                explanation="损失函数推动：好回答概率 ↑，差回答概率 ↓，同时不要离参考模型太远。",
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "拉大 chosen 与 rejected 的概率差距",
                    "prompt": "用户：如何学习算法？",
                    "phase": "loss",
                    "chosen": {"title": "✓ 好回答", "text": "...", "score": 0.72, "trend": "up"},
                    "rejected": {"title": "✗ 差回答", "text": "...", "score": 0.15, "trend": "down"},
                    "loss_value": 0.34,
                    "formula": "L = −log σ(β · (log π(y_w|x)/π_ref(y_w|x) − log π(y_l|x)/π_ref(y_l|x)))",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="更新模型",
                explanation="直接更新策略参数，无需单独训练 Reward Model 或 PPO 循环。",
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "模型更倾向生成 chosen 风格",
                    "prompt": "用户：如何学习算法？",
                    "phase": "update",
                    "chosen": {"title": "✓ 好回答", "text": "...", "score": 0.85, "trend": "up"},
                    "rejected": {"title": "✗ 差回答", "text": "...", "score": 0.08, "trend": "down"},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="DPO 口诀：偏好对学习，跳过 Reward Model + RL 两阶段。",
            nodes=[],
            edges=[],
            metrics={"loss": 0.34},
            viz={
                "type": "preference",
                "caption": "✓ 对齐完成",
                "prompt": "用户：如何学习算法？",
                "phase": "done",
                "chosen": {"title": "✓ 好回答", "text": "建议从基础数据结构...", "score": 0.85},
                "rejected": {"title": "✗ 差回答", "text": "背就完了...", "score": 0.08},
            },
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
                panel="输入 → 输出 → 分数",
                explanation="DRPO：模型生成回答，外部规则直接给出 0~1 分数。",
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "不需要人类二选一，只要一个分数",
                    "prompt": "1 + 2 = ?",
                    "phase": "intro",
                    "output": None,
                    "reward": None,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="模型生成",
                explanation="策略 π 根据输入生成一个回答。",
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "模型给出回答",
                    "prompt": "1 + 2 = ?",
                    "phase": "generate",
                    "output": "3",
                    "reward": None,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="奖励函数打分",
                explanation="Reward 函数检查回答是否正确/质量如何，返回 R=0.85。",
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "分数越高 = 回答越好",
                    "prompt": "1 + 2 = ?",
                    "phase": "score",
                    "output": "3",
                    "reward": 0.85,
                    "reward_label": "正确！R = 0.85",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="按分数更新",
                explanation="R 越大，这次回答对模型参数的「强化」力度越大。",
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "高分回答 → 提高其生成概率",
                    "prompt": "1 + 2 = ?",
                    "phase": "update",
                    "output": "3",
                    "reward": 0.85,
                    "formula": "loss = -R × log π(回答|问题)",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="与 DPO 对比",
                explanation="DRPO 要设计 reward 函数；DPO 只需人类偏好排序。各有适用场景。",
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "DRPO 更简单直接，但 reward 设计是关键",
                    "prompt": "1 + 2 = ?",
                    "phase": "compare",
                    "output": "3",
                    "reward": 0.85,
                    "compare": {"drpo": "标量 reward R", "dpo": "偏好对 (好, 差)"},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="DRPO 适合有明确自动评分规则的场景（如数学题、代码测试）。",
            nodes=[],
            edges=[],
            metrics={"R": 0.85},
            viz={
                "type": "direct_reward",
                "caption": "✓ 模型被高分回答强化",
                "prompt": "1 + 2 = ?",
                "phase": "done",
                "output": "3",
                "reward": 0.85,
            },
            summary={"paradigm": "direct reward alignment", "key_idea": "reward-weighted policy gradient"},
        )
