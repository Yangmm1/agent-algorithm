from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction

PPO_TRAJECTORY = [
    {"step": 1, "state": "s₁", "action": "→", "reward": "+1"},
    {"step": 2, "state": "s₂", "action": "↑", "reward": "+0.5"},
    {"step": 3, "state": "s₃", "action": "→", "reward": "+1"},
]

PPO_GAE_TRAJECTORY = [
    {
        "step": 1,
        "state": "s₁",
        "action": "→",
        "reward": "+1",
        "V": "0.82",
        "delta": "+0.38",
        "A": "+1.39 ✓",
    },
    {
        "step": 2,
        "state": "s₂",
        "action": "↑",
        "reward": "+0.5",
        "V": "1.15",
        "delta": "−0.65",
        "A": "−0.20 ✗",
    },
    {
        "step": 3,
        "state": "s₃",
        "action": "→",
        "reward": "+1",
        "V": "0.48",
        "delta": "+0.52",
        "A": "+0.50 ✓",
    },
]

PPO_CLIP_TRAJECTORY = [
    {
        "step": 1,
        "state": "s₁",
        "action": "→",
        "A": "+1.39",
        "ratio": 1.25,
        "ratio_clip": 1.2,
        "surr": "+1.67",
        "clipped": True,
    },
    {
        "step": 2,
        "state": "s₂",
        "action": "↑",
        "A": "−0.20",
        "ratio": 0.75,
        "ratio_clip": 0.8,
        "surr": "−0.16",
        "clipped": True,
    },
    {
        "step": 3,
        "state": "s₃",
        "action": "→",
        "A": "+0.50",
        "ratio": 1.05,
        "ratio_clip": 1.05,
        "surr": "+0.53",
        "clipped": False,
    },
]


class PPOGenerator(BaseStepGenerator):
    algorithm_id = "ppo"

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
                panel="网络结构",
                explanation="PPONet：共享 backbone，Actor 输出动作分布，Critic 估计 V(s)。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "ppo",
                    "caption": "Actor + Critic 共享特征，便于 on-policy 采样",
                    "highlight": "intro",
                    "clip_eps": 0.2,
                    "trajectory": [],
                    "data_flow": [
                        "forward(x) → (actor_logits, critic_value)",
                        "PPO 在固定 batch 上多轮 mini-batch 更新",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Rollout 采样",
                explanation="用当前策略 π_θ 与环境交互 T 步，保存 old_log_probs 作为 ratio 分母。",
                code_line=13,
                nodes=[],
                edges=[],
                viz={
                    "type": "ppo",
                    "caption": "buffer = collect_rollout(env, net, horizon=128)",
                    "highlight": "actor",
                    "clip_eps": 0.2,
                    "trajectory": PPO_TRAJECTORY,
                    "data_flow": [
                        "for t in range(horizon):",
                        "    a ~ π_θ(·|s);  log π_old ← detach(log π)",
                        "    存 (s, a, log π_old, r, done)",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="GAE 优势",
                explanation="用 GAE(γ, λ) 估计优势 Â_t，比单步 TD 更稳、比 MC 方差更小。",
                code_line=20,
                nodes=[],
                edges=[],
                viz={
                    "type": "ppo",
                    "caption": "returns, advantages = compute_gae(rewards, values, dones)",
                    "highlight": "advantage",
                    "clip_eps": 0.2,
                    "trajectory": PPO_GAE_TRAJECTORY,
                    "formula": "δ_t = r_t + γV(s_{t+1}) − V(s_t)  |  Â_t = Σ (γλ)^l δ_{t+l}",
                    "data_flow": [
                        "delta = r + γ·V(s')·(1−done) − V(s)",
                        "gae = delta + γ·λ·(1−done)·gae",
                        "returns = advantages + values",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="PPO-Clip 更新",
                explanation=(
                    "ratio = π_θ/π_old；取 min(ratio·Â, clip(ratio,1−ε,1+ε)·Â) 的悲观下界，"
                    "同一 batch 上重复 epochs 次梯度步。"
                ),
                code_line=31,
                nodes=[],
                edges=[],
                viz={
                    "type": "ppo",
                    "caption": "policy_loss = −min(surr1, surr2).mean()  |  ε = 0.2",
                    "highlight": "clip",
                    "clip_eps": 0.2,
                    "epochs": 4,
                    "trajectory": PPO_CLIP_TRAJECTORY,
                    "updates": {
                        "actor": "−min(ratio·A, clip(ratio,1−ε,1+ε)·A)",
                        "critic": "0.5 · (returns − V(s))²",
                    },
                    "formula": (
                        "L^CLIP = E[min(r_t·Â_t, clip(r_t,1−ε,1+ε)·Â_t)]  |  "
                        "r_t = exp(log π − log π_old)"
                    ),
                    "data_flow": [
                        "ratio = exp(log_probs − old_log_probs)",
                        "surr1 = ratio * advantages",
                        "surr2 = clamp(ratio, 1−ε, 1+ε) * advantages",
                        "for epoch in range(epochs): backward(); step()",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：rollout 缓存 π_old → GAE → PPO-Clip 多 epoch 更新 Actor+Critic。",
            nodes=[],
            edges=[],
            metrics={"clip_eps": 0.2, "epochs": 4, "gamma": 0.99, "lam": 0.95},
            viz={
                "type": "ppo",
                "caption": "✓ 一轮 PPO-Clip 更新完成",
                "highlight": "done",
                "clip_eps": 0.2,
                "trajectory": [],
            },
            summary={
                "paradigm": "on-policy actor-critic",
                "key_idea": "clipped surrogate + GAE + multi-epoch batch reuse",
            },
        )
