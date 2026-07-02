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
                panel="三个角色",
                explanation="A2C = 演员(Actor) + 评论家(Critic) + 环境，三者配合学习。",
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "Actor 做决策，Critic 打分数，环境给反馈",
                    "highlight": "intro",
                    "loop_step": 0,
                    "trajectory": [],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Actor 与环境互动",
                explanation="Actor 在游戏/环境里试动作，记录状态、动作、奖励。",
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "Actor 连续试 3 步，收集经验",
                    "highlight": "actor",
                    "loop_step": 1,
                    "trajectory": [
                        {"step": 1, "state": "起点", "action": "向右", "reward": "+1"},
                        {"step": 2, "state": "中间", "action": "向上", "reward": "+0.5"},
                        {"step": 3, "state": "终点前", "action": "向右", "reward": "+1"},
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="Critic 估价",
                explanation="Critic 预测每个状态「值多少钱」V(s)，像给局面打分。",
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "Critic 给每步状态打分",
                    "highlight": "critic",
                    "loop_step": 2,
                    "trajectory": [
                        {"step": 1, "state": "起点", "action": "→", "reward": "+1", "V": "0.8"},
                        {"step": 2, "state": "中间", "action": "↑", "reward": "+0.5", "V": "1.2"},
                        {"step": 3, "state": "终点前", "action": "→", "reward": "+1", "V": "0.5"},
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="算优势 A",
                explanation="优势 A = 实际回报 G − Critic 预测 V。A>0 说明「比预期好」，该多做。",
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "比预期好 → 强化；比预期差 → 减少",
                    "highlight": "advantage",
                    "loop_step": 3,
                    "trajectory": [
                        {"step": 1, "state": "起点", "action": "→", "reward": "+1", "V": "0.8", "A": "+1.7 ✓"},
                        {"step": 2, "state": "中间", "action": "↑", "reward": "+0.5", "V": "1.2", "A": "+0.3"},
                        {"step": 3, "state": "终点前", "action": "→", "reward": "+1", "V": "0.5", "A": "-0.2 ✗"},
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="一起更新",
                explanation="Actor 按 A 调整策略；Critic 按真实回报修正预测。",
                nodes=[],
                edges=[],
                viz={
                    "type": "rl_triangle",
                    "caption": "Actor 和 Critic 同步更新参数",
                    "highlight": "update",
                    "loop_step": 4,
                    "trajectory": [],
                    "updates": {"actor": "加强好动作概率", "critic": "缩小预测误差"},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="A2C 核心：用 Critic 的评分减少学习噪声，比纯 Actor 更稳。",
            nodes=[],
            edges=[],
            metrics={"total_reward": 2.5},
            viz={
                "type": "rl_triangle",
                "caption": "✓ 一轮学习完成",
                "highlight": "done",
                "loop_step": 5,
                "trajectory": [],
            },
            summary={"paradigm": "actor-critic", "key_idea": "advantage reduces variance"},
        )
