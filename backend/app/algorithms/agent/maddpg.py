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
                panel="CTDE 结构",
                explanation="MADDPG 核心：Actor 输入 obs_dim（局部），Critic 输入 all_obs_dim + all_act_dim（全局）。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "集中训练、分散执行 (CTDE)",
                    "phase": "intro",
                    "actors": [
                        {"name": "Agent 1", "obs": "o₁ (局部)", "action": None, "active": True},
                        {"name": "Agent 2", "obs": "o₂ (局部)", "action": None, "active": True},
                    ],
                    "critic": {"label": "Critic", "detail": "输入: (s, a₁, a₂)", "Q": None, "active": False},
                    "data_flow": [
                        "ActorNet(obs_dim) → 各看各的",
                        "CriticNet(all_obs, all_act) → 训练时看全局",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="分散执行",
                explanation="执行阶段：a_i = actor_i(o_i) + noise，Critic 不参与。",
                code_line=6,
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "decentralized execution",
                    "phase": "act",
                    "actors": [
                        {"name": "Agent 1", "obs": "o₁", "action": "a₁ = 0.3", "active": True},
                        {"name": "Agent 2", "obs": "o₂", "action": "a₂ = −0.1", "active": True},
                    ],
                    "critic": {"label": "Critic", "detail": "执行时不参与", "Q": None, "active": False},
                    "formula": "a_i = Actor_i(o_i) + exploration_noise",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Critic TD 更新",
                explanation="Critic 用全局信息算 TD target：target_q = r + γ·Q'(s', a₁', a₂')。",
                code_line=12,
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "centralized training: Critic 看全场",
                    "phase": "evaluate",
                    "actors": [
                        {"name": "Agent 1", "obs": "o₁", "action": "a₁=0.3", "active": False},
                        {"name": "Agent 2", "obs": "o₂", "action": "a₂=−0.1", "active": False},
                    ],
                    "critic": {"label": "Critic", "detail": "Q(s, a₁, a₂)", "Q": 2.7, "active": True},
                    "formula": "critic_loss = ((Q(s,a) − target_q)²).mean()",
                    "data_flow": [
                        "next_q = target_critic(all_next_obs, all_next_actions)",
                        "target_q = reward + gamma * next_q",
                        "current_q = critic(all_obs, all_actions)",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Actor 策略梯度",
                explanation="Actor 最大化 Critic 打分：actor_loss = −Q(s, a₁, ..., a_i, ...)。梯度从 Critic 回传。",
                code_line=16,
                nodes=[],
                edges=[],
                viz={
                    "type": "multi_agent_rl",
                    "caption": "∂Q/∂a_i 指导 Actor_i 更新",
                    "phase": "update",
                    "actors": [
                        {"name": "Agent 1", "obs": "更新 θ₁", "action": "↑ Q", "active": True},
                        {"name": "Agent 2", "obs": "更新 θ₂", "action": "↑ Q", "active": True},
                    ],
                    "critic": {"label": "Critic", "detail": "同步更新", "Q": 2.7, "active": True},
                    "formula": "actor_loss = −critic(all_obs, merged_actions).mean()",
                    "data_flow": [
                        "actor_action = actor(obs)",
                        "merged = 替换 all_actions 中 agent i 的动作",
                        "actor_q = critic(all_obs, merged)",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：执行时 Actor 看局部 → 训练时 Critic 看全局 → Actor 沿 Q 梯度更新。",
            nodes=[],
            edges=[],
            metrics={"Q": 2.7},
            viz={
                "type": "multi_agent_rl",
                "caption": "✓ CTDE 一轮更新完成",
                "phase": "done",
                "actors": [
                    {"name": "Agent 1", "obs": "更优策略", "action": "✓", "active": True},
                    {"name": "Agent 2", "obs": "更优策略", "action": "✓", "active": True},
                ],
                "critic": {"label": "Critic", "detail": "Q = 2.7", "Q": 2.7, "active": True},
            },
            summary={"paradigm": "multi-agent RL", "key_idea": "CTDE: global critic, local actors"},
        )
