from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction

GRPO_ITEMS = [
    {"label": "回答 1", "text": "答案是 4", "reward": 0.2},
    {"label": "回答 2", "text": "2+2=4，所以是 4", "reward": 0.8},
    {"label": "回答 3", "text": "可能是 5", "reward": 0.5},
    {"label": "回答 4", "text": "不知道", "reward": 0.1},
]
GRPO_MEAN = 0.4
GRPO_STD = 0.27
GRPO_ADVANTAGES = [-0.7, +1.5, +0.4, -1.1]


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
                panel="同一问题，多种回答",
                explanation="GRPO：对同一个问题，让模型一次生成 4 个不同回答。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "像考试同一道题写 4 份答卷",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "sample",
                    "items": [{**item, "advantage": None, "best": False} for item in GRPO_ITEMS],
                    "mean_reward": None,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="给每份答卷打分",
                explanation="用规则/模型给每个回答打分（0~1），越高越好。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "回答 2 得分最高 (0.8)，回答 4 最低 (0.1)",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "reward",
                    "items": [
                        {**item, "advantage": None, "best": item["reward"] == 0.8}
                        for item in GRPO_ITEMS
                    ],
                    "mean_reward": GRPO_MEAN,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="组内比高低",
                explanation="相对优势 A = (r − 组内均值) / 标准差；高于平均 → 加强，低于平均 → 减弱。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "高于平均 → 加强；低于平均 → 减弱",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "advantage",
                    "items": [
                        {
                            "label": item["label"],
                            "text": item["text"],
                            "reward": item["reward"],
                            "advantage": adv,
                            "best": item["reward"] == 0.8,
                        }
                        for item, adv in zip(GRPO_ITEMS, GRPO_ADVANTAGES)
                    ],
                    "mean_reward": GRPO_MEAN,
                    "std_reward": GRPO_STD,
                    "advantage_formula": "A = (R − μ) / σ",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="调整模型",
                explanation="让好回答更容易被生成，差回答概率下降。不需要单独的 Critic 网络。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "↑ 提高「2+2=4」类回答概率",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "update",
                    "items": [
                        {**item, "advantage": adv, "best": item["reward"] == 0.8}
                        for item, adv in zip(GRPO_ITEMS, GRPO_ADVANTAGES)
                    ],
                    "mean_reward": GRPO_MEAN,
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="GRPO 口诀：一组回答内部比高低，不用额外价值网络。",
            nodes=[],
            edges=[],
            metrics={"group_size": 4},
            viz={
                "type": "group_compare",
                "caption": "✓ 模型更倾向生成高分回答",
                "prompt": "问题：2 + 2 = ?",
                "mode": "done",
                "items": [
                    {**item, "advantage": adv, "best": item["reward"] == 0.8}
                    for item, adv in zip(GRPO_ITEMS, GRPO_ADVANTAGES)
                ],
                "mean_reward": GRPO_MEAN,
            },
            summary={"paradigm": "LLM RL", "key_idea": "group-relative advantages"},
        )


GSPO_ITEMS = [
    {"label": "序列 1", "text": "简短回答：4", "reward": 0.3},
    {"label": "序列 2", "text": "完整推导：2+2=4，因此答案为 4", "reward": 0.9},
    {"label": "序列 3", "text": "中等长度解释...", "reward": 0.6},
    {"label": "序列 4", "text": "错误长篇回答...", "reward": 0.2},
]
GSPO_MEAN = 0.5
GSPO_STD = 0.27
GSPO_ADVANTAGES = [-0.7, +1.5, +0.4, -1.1]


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
                panel="整段回答为一组",
                explanation="GSPO 在 GRPO 基础上，将 importance ratio 从 token 级提升到序列级，使优化单位与序列奖励一致。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "每条完整回答 = 一个整体",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "sample",
                    "level": "sequence",
                    "items": [{**item, "advantage": None, "best": False} for item in GSPO_ITEMS],
                    "mean_reward": None,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="整段打分",
                explanation="对完整序列给一个总分 R，长回答也作为一个整体评价。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "序列 2 整体质量最高",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "reward",
                    "level": "sequence",
                    "items": [
                        {**item, "advantage": None, "best": item["reward"] == 0.9}
                        for item in GSPO_ITEMS
                    ],
                    "mean_reward": GSPO_MEAN,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="序列级相对优势",
                explanation="序列级相对优势 A = (R − μ) / σ；序列级 ratio 比 token 级更稳定，尤其适用于 MoE 长文本训练。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "整条序列比组内平均高/低",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "advantage",
                    "level": "sequence",
                    "items": [
                        {**item, "advantage": adv, "best": item["reward"] == 0.9}
                        for item, adv in zip(GSPO_ITEMS, GSPO_ADVANTAGES)
                    ],
                    "mean_reward": GSPO_MEAN,
                    "std_reward": GSPO_STD,
                    "advantage_formula": "A = (R − μ) / σ（序列级）",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="更新生成策略",
                explanation="提高高质量完整序列的生成概率；损失在序列级施加 clip 与 advantage 权重。",
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "优化「整段 log 概率」之和",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "update",
                    "level": "sequence",
                    "items": [
                        {**item, "advantage": adv, "best": item["reward"] == 0.9}
                        for item, adv in zip(GSPO_ITEMS, GSPO_ADVANTAGES)
                    ],
                    "mean_reward": GSPO_MEAN,
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="GSPO = GRPO + 序列级 importance ratio，奖励粒度与优化粒度对齐，长文本 RL 更稳定。",
            nodes=[],
            edges=[],
            metrics={"level": "sequence"},
            viz={
                "type": "group_compare",
                "caption": "✓ 更倾向生成高质量长回答",
                "prompt": "请解释冒泡排序原理",
                "mode": "done",
                "level": "sequence",
                "items": [
                    {**item, "advantage": adv, "best": item["reward"] == 0.9}
                    for item, adv in zip(GSPO_ITEMS, GSPO_ADVANTAGES)
                ],
                "mean_reward": GSPO_MEAN,
            },
            summary={"paradigm": "LLM RL", "key_idea": "sequence-level group optimization"},
        )
