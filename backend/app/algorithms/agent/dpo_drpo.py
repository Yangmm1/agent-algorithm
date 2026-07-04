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
                explanation="每条样本：(prompt, chosen, rejected)，人类标注哪个回答更好。",
                code_line=8,
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "无需 Reward Model，直接偏好对",
                    "prompt": "用户：如何学习算法？",
                    "phase": "data",
                    "chosen": {
                        "title": "✓ chosen (y_w)",
                        "text": "建议从基础数据结构开始，配合可视化工具逐步理解...",
                        "score": None,
                    },
                    "rejected": {
                        "title": "✗ rejected (y_l)",
                        "text": "背就完了，不用理解。",
                        "score": None,
                    },
                    "data_flow": [
                        "输入: chosen_ids, rejected_ids (同一 prompt)",
                        "标注: 人类偏好 y_w ≻ y_l",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="计算 log 概率",
                explanation="分别算 policy 和 reference 对 chosen/rejected 的序列 log 概率。",
                code_line=10,
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "get_seq_logp(model, token_ids)",
                    "prompt": "用户：如何学习算法？",
                    "phase": "compare",
                    "chosen": {"title": "✓ y_w", "text": "建议从基础...", "score": -1.2, "logp_label": "log π(y_w|x)"},
                    "rejected": {"title": "✗ y_l", "text": "背就完了...", "score": -3.8, "logp_label": "log π(y_l|x)"},
                    "models": {"current": "π_θ", "reference": "π_ref (冻结)"},
                    "log_probs": {
                        "pi_chosen": -1.2,
                        "pi_rejected": -3.8,
                        "ref_chosen": -1.5,
                        "ref_rejected": -3.5,
                    },
                    "data_flow": [
                        "pi_chosen = get_seq_logp(policy, chosen_ids)",
                        "pi_rejected = get_seq_logp(policy, rejected_ids)",
                        "ref_* 在 torch.no_grad() 下计算",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="DPO 损失",
                explanation="logits = (log π_w − log π_l) − (log π_ref_w − log π_ref_l)，最小化 −log σ(β·logits)。",
                code_line=15,
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "隐式 KL 约束：策略不要离 π_ref 太远",
                    "prompt": "用户：如何学习算法？",
                    "phase": "loss",
                    "chosen": {"title": "✓ y_w", "text": "...", "score": -1.2, "trend": "up"},
                    "rejected": {"title": "✗ y_l", "text": "...", "score": -3.8, "trend": "down"},
                    "loss_value": 0.34,
                    "formula": "logits = (π_w−π_l) − (ref_w−ref_l)  |  L = −log σ(β·logits)",
                    "data_flow": [
                        "pi_logratios = pi_chosen − pi_rejected",
                        "ref_logratios = ref_chosen − ref_rejected",
                        "loss = −F.logsigmoid(beta * (pi_logratios − ref_logratios)).mean()",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="更新策略",
                explanation="直接对 policy 参数 backward，无需 PPO 采样循环或 Reward Model。",
                code_line=17,
                nodes=[],
                edges=[],
                viz={
                    "type": "preference",
                    "caption": "一步梯度更新 π_θ",
                    "prompt": "用户：如何学习算法？",
                    "phase": "update",
                    "chosen": {"title": "✓ y_w", "text": "...", "score": -0.9, "trend": "up"},
                    "rejected": {"title": "✗ y_l", "text": "...", "score": -4.5, "trend": "down"},
                    "formula": "loss.backward() → optimizer.step()",
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：偏好对 → 四组 log_prob → logratio 差 → sigmoid 损失 → 更新 π_θ。",
            nodes=[],
            edges=[],
            metrics={"beta": 0.1},
            viz={
                "type": "preference",
                "caption": "✓ 对齐完成",
                "prompt": "用户：如何学习算法？",
                "phase": "done",
                "chosen": {"title": "✓ y_w", "text": "建议从基础数据结构...", "score": -0.9},
                "rejected": {"title": "✗ y_l", "text": "背就完了...", "score": -4.5},
            },
            summary={"paradigm": "preference alignment", "key_idea": "Bradley-Terry → sigmoid loss, no RM"},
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
                panel="过度思考问题",
                explanation="推理模型常「答对但啰嗦」或「答错但长篇大论」。传统 GRPO 对长回答一律扣分，会误伤正确长推理。",
                code_line=1,
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "DRPO：解耦「正确性」与「长度惩罚」",
                    "prompt": "证明 √2 是无理数",
                    "phase": "intro",
                    "cases": [
                        {"label": "答对+长", "length": 380, "grpo_r": 0.6, "drpo_r": 1.0},
                        {"label": "答错+长", "length": 420, "grpo_r": 0.2, "drpo_r": -2.0},
                    ],
                    "data_flow": [
                        "GRPO 问题: 不管对错，太长都扣分",
                        "DRPO 思路: 答对不罚长度，答错才罚冗长",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="解耦奖励函数",
                explanation="drpo_compute_reward：is_correct=True → R=1.0；答错则按超出 128 token 施加 length_penalty。",
                code_line=3,
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "核心：修改 get_reward，不是改 GRPO 框架",
                    "prompt": "证明 √2 是无理数",
                    "phase": "score",
                    "output": "完整推导 380 tokens",
                    "reward": 1.0,
                    "reward_label": "答对 → R=1.0（不惩罚长度）",
                    "formula": "if is_correct: return 1.0",
                    "compare": {
                        "drpo": "答对: R=1.0\n答错: 0 + length_penalty",
                        "dpo": "偏好对 (y_w, y_l)\n无标量 R",
                    },
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="答错长回答",
                explanation="答错时：length_penalty = −0.01 × max(0, len−128)，鼓励快速放弃错误思路。",
                code_line=5,
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "答错+420 tokens → R = −2.92",
                    "prompt": "证明 √2 是无理数",
                    "phase": "score_wrong",
                    "output": "错误推导 420 tokens",
                    "reward": -2.92,
                    "reward_label": "答错 + 超长 → 双重惩罚",
                    "formula": "length_penalty = −0.01 × max(0, len−128)",
                    "data_flow": [
                        "length = len(response)",
                        "if not is_correct: return 0.0 + length_penalty",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="接入 GRPO 训练",
                explanation="生成一组回答 → drpo_compute_reward 打分 → 组内 (R−μ)/σ 得 advantage → PPO clip 更新。",
                code_line=11,
                nodes=[],
                edges=[],
                viz={
                    "type": "direct_reward",
                    "caption": "仅替换 reward 函数，训练循环同 GRPO",
                    "prompt": "证明 √2 是无理数",
                    "phase": "update",
                    "output": "4 条回答 + DRPO 奖励",
                    "reward": None,
                    "formula": "advantages = (rewards − mean) / std",
                    "data_flow": [
                        "responses = [model.generate(prompt) for _ in range(G)]",
                        "rewards = [drpo_compute_reward(r, check(r)) for r in responses]",
                        "advantages = normalize(rewards) → GRPO/PPO 更新",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：自定义 drpo_compute_reward → 接入 GRPO 组内归一化 → 同 GRPO 训练循环。",
            nodes=[],
            edges=[],
            metrics={"variant": "Decoupled Reward"},
            viz={
                "type": "direct_reward",
                "caption": "✓ 正确长推理不被误伤",
                "prompt": "证明 √2 是无理数",
                "phase": "done",
                "output": "答对长回答 R=1.0",
                "reward": 1.0,
            },
            summary={
                "paradigm": "decoupled reward + GRPO",
                "key_idea": "correct→no length penalty; wrong→length penalty",
            },
        )
