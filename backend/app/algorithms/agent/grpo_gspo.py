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
                panel="组内采样",
                explanation="对同一 prompt 生成 group_size 个回答，无需单独 Critic 网络。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "responses = [policy.generate(prompt) for _ in range(G)]",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "sample",
                    "items": [{**item, "advantage": None, "best": False} for item in GRPO_ITEMS],
                    "mean_reward": None,
                    "data_flow": [
                        "for prompt in prompts:",
                        "    responses = [policy.generate(prompt) for _ in range(group_size)]",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="规则打分",
                explanation="用 get_reward(resp) 给每个回答标量奖励（如答对=1，答错=0）。",
                code_line=7,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "rewards = [get_reward(r) for r in responses]",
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
                panel="组内归一化优势",
                explanation="A = (R − μ) / σ，组内相对比较替代 Value Network。",
                code_line=10,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "advantages = (rewards − mean) / (std + 1e-8)",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "advantage",
                    "items": [
                        {**item, "advantage": adv, "best": item["reward"] == 0.8}
                        for item, adv in zip(GRPO_ITEMS, GRPO_ADVANTAGES)
                    ],
                    "mean_reward": GRPO_MEAN,
                    "std_reward": GRPO_STD,
                    "advantage_formula": "A = (R − μ) / σ",
                    "data_flow": [
                        "mean_r = rewards.mean()",
                        "std_r = rewards.std() + 1e-8",
                        "advantages = (rewards − mean_r) / std_r",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="PPO Clip 更新",
                explanation="ratio = exp(log π − log π_old)，用 clip(ratio, 0.8, 1.2) 限制更新幅度。",
                code_line=18,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "loss = −min(ratio·A, clip(ratio)·A).mean()",
                    "prompt": "问题：2 + 2 = ?",
                    "mode": "clip",
                    "items": [
                        {**item, "advantage": adv, "ratio": ratio, "best": item["reward"] == 0.8}
                        for item, adv, ratio in zip(
                            GRPO_ITEMS, GRPO_ADVANTAGES, [0.95, 1.15, 1.05, 0.85]
                        )
                    ],
                    "mean_reward": GRPO_MEAN,
                    "formula": "ratio = exp(log π − log π_old)  |  clip ∈ [0.8, 1.2]",
                    "data_flow": [
                        "log_probs = get_seq_logp(policy, resp)",
                        "old_log_probs = get_seq_logp(old_policy, resp)",
                        "ratio = exp(log_probs − old_log_probs)",
                        "loss = −min(ratio·A, clamp(ratio)·A).mean()",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：组采样 → 打分 → (R−μ)/σ → PPO clip → 无 Critic。",
            nodes=[],
            edges=[],
            metrics={"group_size": 4},
            viz={
                "type": "group_compare",
                "caption": "✓ DeepSeek-R1 路线核心",
                "prompt": "问题：2 + 2 = ?",
                "mode": "done",
                "items": [
                    {**item, "advantage": adv, "best": item["reward"] == 0.8}
                    for item, adv in zip(GRPO_ITEMS, GRPO_ADVANTAGES)
                ],
                "mean_reward": GRPO_MEAN,
            },
            summary={"paradigm": "LLM RL", "key_idea": "group-relative advantage + PPO clip, no critic"},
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
                panel="GRPO 的问题",
                explanation="GRPO 逐 token 算 ratio，长序列方差累积，MoE 训练易崩溃。",
                code_line=13,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "token 级 ratio 在长文本上方差爆炸",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "compare",
                    "level": "sequence",
                    "items": [],
                    "compare_ratio": {
                        "left": "ratio_t = exp(log π_t − log π_old_t)",
                        "right": "seq_ratio = exp(Σ log π − Σ log π_old)",
                        "leftLabel": "GRPO (token 级)",
                        "rightLabel": "GSPO (序列级)",
                    },
                    "data_flow": [
                        "GRPO: 每个 token 独立 importance sampling",
                        "问题: 长序列累积高方差 → 训练不稳定",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="序列级采样",
                explanation="同 GRPO 一样组内采样多条完整序列，奖励也是序列级标量 R。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "每条完整回答 = 一个优化单位",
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
                panel="序列级优势",
                explanation="优势计算同 GRPO：A = (R − μ) / σ，但后续 ratio 在序列级计算。",
                code_line=6,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "advantages 计算方式与 GRPO 相同",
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
                panel="序列级 Clip",
                explanation="seq_ratio = exp(seq_logp − seq_old_logp)，整条序列一起 clip。",
                code_line=8,
                nodes=[],
                edges=[],
                viz={
                    "type": "group_compare",
                    "caption": "优化粒度与奖励粒度对齐",
                    "prompt": "请解释冒泡排序原理",
                    "mode": "clip",
                    "level": "sequence",
                    "items": [
                        {**item, "advantage": adv, "seq_ratio": ratio, "best": item["reward"] == 0.9}
                        for item, adv, ratio in zip(
                            GSPO_ITEMS, GSPO_ADVANTAGES, [0.92, 1.18, 1.02, 0.88]
                        )
                    ],
                    "mean_reward": GSPO_MEAN,
                    "formula": "seq_ratio = exp(Σ log π − Σ log π_old)  |  clip ∈ [0.8, 1.2]",
                    "data_flow": [
                        "seq_log_probs = stack([get_seq_logp(policy, r) for r in responses])",
                        "seq_ratio = exp(seq_log_probs − seq_old_log_probs)",
                        "loss = −min(seq_ratio·A, clamp(seq_ratio)·A).mean()",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：组采样 → 序列级 R → 组内 A → 序列级 ratio+clip（非 token 级）。",
            nodes=[],
            edges=[],
            metrics={"level": "sequence"},
            viz={
                "type": "group_compare",
                "caption": "✓ Qwen3 长推理训练更稳",
                "prompt": "请解释冒泡排序原理",
                "mode": "done",
                "level": "sequence",
                "items": [
                    {**item, "advantage": adv, "best": item["reward"] == 0.9}
                    for item, adv in zip(GSPO_ITEMS, GSPO_ADVANTAGES)
                ],
                "mean_reward": GSPO_MEAN,
            },
            summary={"paradigm": "LLM RL", "key_idea": "sequence-level ratio replaces token-level ratio"},
        )
