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
                panel="网络结构",
                explanation="A2CNet 共享 backbone：actor 头输出动作 logits，critic 头输出 V(s)。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "一个网络，两个头：策略 + 价值",
                    "highlight": "intro",
                    "trajectory": [],
                    "data_flow": [
                        "forward(x) → (actor_logits, critic_value)",
                        "Actor 选动作，Critic 估状态价值",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="采集轨迹",
                explanation="Actor 在环境中 rollout，收集 (s, a, r, s', done) 批次数据。",
                code_line=17,
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "rollout → states, actions, rewards, next_states, dones",
                    "highlight": "actor",
                    "trajectory": [
                        {"step": 1, "state": "s₁", "action": "→", "reward": "+1"},
                        {"step": 2, "state": "s₂", "action": "↑", "reward": "+0.5"},
                        {"step": 3, "state": "s₃", "action": "→", "reward": "+1"},
                    ],
                    "data_flow": [
                        "与环境交互 T 步",
                        "记录 states, actions, rewards, next_states, dones",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="前向估值",
                explanation="对 states 和 next_states 分别前向，得到 V(s) 和 V(s')。",
                code_line=18,
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "logits, values = net(states); _, next_values = net(next_states)",
                    "highlight": "critic",
                    "trajectory": [
                        {"step": 1, "state": "s₁", "action": "→", "reward": "+1", "V": "0.80", "V_next": "1.20"},
                        {"step": 2, "state": "s₂", "action": "↑", "reward": "+0.5", "V": "1.20", "V_next": "0.50"},
                        {"step": 3, "state": "s₃", "action": "→", "reward": "+1", "V": "0.50", "V_next": "0.00"},
                    ],
                    "formula": "V(s) = critic(states)  |  V(s') = critic(next_states)",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="TD 优势",
                explanation="用 TD target 计算优势：targets = r + γV(s')，advantages = targets − V(s)。",
                code_line=21,
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "TD 误差作为 Advantage，比纯 MC 回报方差更小",
                    "highlight": "advantage",
                    "trajectory": [
                        {"step": 1, "state": "s₁", "action": "→", "reward": "+1", "V": "0.80", "V_next": "1.20", "target": "2.19", "A": "+1.39 ✓"},
                        {"step": 2, "state": "s₂", "action": "↑", "reward": "+0.5", "V": "1.20", "V_next": "0.50", "target": "1.00", "A": "-0.20 ✗"},
                        {"step": 3, "state": "s₃", "action": "→", "reward": "+1", "V": "0.50", "V_next": "0.00", "target": "1.00", "A": "+0.50 ✓"},
                    ],
                    "formula": "targets = r + γ·V(s')·(1−done)  |  A = targets − V(s)",
                    "data_flow": [
                        "targets = rewards + gamma * next_values * (1 - dones)",
                        "advantages = targets - values.detach()",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="同步更新",
                explanation="Actor 用 log_prob×A 更新策略；Critic 用 A² 缩小预测误差；一次 backward 同步完成。",
                code_line=24,
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "loss = actor_loss + critic_loss → backward → step",
                    "highlight": "update",
                    "trajectory": [],
                    "updates": {
                        "actor": "actor_loss = −mean(log_prob × A)",
                        "critic": "critic_loss = mean(A²)",
                    },
                    "formula": "actor_loss = −(log π(a|s) · A).mean()  |  critic_loss = A².mean()",
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：共享网络 → rollout → TD 优势 → actor+critic 联合 loss。",
            nodes=[],
            edges=[],
            metrics={"gamma": 0.99},
            viz={
                "type": "rl_triangle",
                "caption": "✓ 一轮 A2C 更新完成",
                "highlight": "done",
                "trajectory": [],
            },
            summary={"paradigm": "actor-critic", "key_idea": "TD advantage + joint update"},
        )
