from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class A3CGenerator(BaseStepGenerator):
    algorithm_id = "a3c"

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
                panel="多个打工人",
                explanation="A3C = 多个 Worker 同时在不同环境里试，共用一个「大脑」(Global Network)。",
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "3 个 Worker 并行探索，互不等待",
                    "phase": "intro",
                    "workers": [
                        {"id": 1, "env": "游戏副本 A", "status": "准备", "active": True},
                        {"id": 2, "env": "游戏副本 B", "status": "准备", "active": True},
                        {"id": 3, "env": "游戏副本 C", "status": "准备", "active": True},
                    ],
                    "global": {"label": "全局神经网络", "status": "等待更新", "active": False},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="并行试玩",
                explanation="每个 Worker 复制当前全局参数，在自己的环境里独立玩。",
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "各玩各的，速度互不影响",
                    "phase": "rollout",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "采集中...", "active": True},
                        {"id": 2, "env": "副本 B", "status": "采集中...", "active": True},
                        {"id": 3, "env": "副本 C", "status": "采集中...", "active": True},
                    ],
                    "global": {"label": "全局神经网络", "status": "不变", "active": False},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="各自算梯度",
                explanation="Worker 玩完后，各自算出「该怎么改参数」的梯度，不用等别人。",
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "谁先算完谁先上报",
                    "phase": "gradient",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "∇ 已算好", "active": True},
                        {"id": 2, "env": "副本 B", "status": "∇ 已算好", "active": True},
                        {"id": 3, "env": "副本 C", "status": "还在算...", "active": False},
                    ],
                    "global": {"label": "全局神经网络", "status": "等待", "active": False},
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="异步更新大脑",
                explanation="梯度异步推送到 Global Network，全局参数持续被改进。",
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "多个 Worker 的梯度汇入全局网络",
                    "phase": "push",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "已推送 ✓", "active": False},
                        {"id": 2, "env": "副本 B", "status": "已推送 ✓", "active": False},
                        {"id": 3, "env": "副本 C", "status": "已推送 ✓", "active": False},
                    ],
                    "global": {"label": "全局神经网络", "status": "θ ← θ + Σ∇ 更新中", "active": True},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="A3C 优势：并行 + 异步，数据更多样，训练更快。",
            nodes=[],
            edges=[],
            metrics={"workers": 3},
            viz={
                "type": "async_workers",
                "caption": "✓ 全局策略已改进",
                "phase": "done",
                "workers": [
                    {"id": 1, "env": "副本 A", "status": "继续下一轮", "active": True},
                    {"id": 2, "env": "副本 B", "status": "继续下一轮", "active": True},
                    {"id": 3, "env": "副本 C", "status": "继续下一轮", "active": True},
                ],
                "global": {"label": "全局神经网络", "status": "已更新 ✓", "active": True},
            },
            summary={"paradigm": "async actor-critic", "key_idea": "parallel workers, shared global net"},
        )
