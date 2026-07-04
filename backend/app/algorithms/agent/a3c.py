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
                panel="全局 + 本地网络",
                explanation="GlobalNet 是共享大脑；每个 Worker 有 local_net 副本，结构相同。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "1 个 GlobalNet + k 个 Worker 线程",
                    "phase": "intro",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "local_net 就绪", "active": True},
                        {"id": 2, "env": "副本 B", "status": "local_net 就绪", "active": True},
                        {"id": 3, "env": "副本 C", "status": "local_net 就绪", "active": True},
                    ],
                    "global": {"label": "GlobalNet θ", "status": "共享参数", "active": True},
                    "data_flow": [
                        "GlobalNet：全局 Actor-Critic 参数 θ",
                        "Worker.local_net：本地副本，用于独立采样",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="同步参数",
                explanation="每轮开始：local_net.load_state_dict(global_net.state_dict())，复制最新全局参数。",
                code_line=18,
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "θ_local ← θ_global",
                    "phase": "sync",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "已同步 θ", "active": True},
                        {"id": 2, "env": "副本 B", "status": "已同步 θ", "active": True},
                        {"id": 3, "env": "副本 C", "status": "已同步 θ", "active": True},
                    ],
                    "global": {"label": "GlobalNet θ", "status": "广播参数", "active": True},
                    "formula": "local_net.load_state_dict(global_net.state_dict())",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="并行 rollout",
                explanation="各 Worker 在独立 env 中 play_game()，采集 (states, actions, rewards)。",
                code_line=19,
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "互不等待，探索更充分",
                    "phase": "rollout",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "play_game()...", "active": True},
                        {"id": 2, "env": "副本 B", "status": "play_game()...", "active": True},
                        {"id": 3, "env": "副本 C", "status": "play_game()...", "active": True},
                    ],
                    "global": {"label": "GlobalNet θ", "status": "不变", "active": False},
                    "data_flow": [
                        "states, actions, rewards = self.play_game()",
                        "各 Worker 数据去相关，加速训练",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="本地算梯度",
                explanation="用 local_net 计算 A2C loss 并 backward()，梯度存在 local 参数上。",
                code_line=20,
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "loss = compute_a2c_loss(local_net, ...)",
                    "phase": "gradient",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "∇ 已算好", "active": True},
                        {"id": 2, "env": "副本 B", "status": "∇ 已算好", "active": True},
                        {"id": 3, "env": "副本 C", "status": "还在算...", "active": False},
                    ],
                    "global": {"label": "GlobalNet θ", "status": "等待梯度", "active": False},
                    "formula": "loss = compute_a2c_loss(...) → loss.backward()",
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="异步推送梯度",
                explanation="将 local 梯度赋给 global 参数的 _grad，global_optimizer.step() 更新 θ。",
                code_line=24,
                nodes=[],
                edges=[],
                viz={
                    "type": "async_workers",
                    "caption": "gp._grad = lp.grad → global_optimizer.step()",
                    "phase": "push",
                    "workers": [
                        {"id": 1, "env": "副本 A", "status": "已推送 ✓", "active": False},
                        {"id": 2, "env": "副本 B", "status": "已推送 ✓", "active": False},
                        {"id": 3, "env": "副本 C", "status": "已推送 ✓", "active": False},
                    ],
                    "global": {"label": "GlobalNet θ", "status": "θ ← θ + ∇ (异步)", "active": True},
                    "data_flow": [
                        "for lp, gp: gp._grad = lp.grad",
                        "global_optimizer.step() 更新全局网络",
                    ],
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="复现要点：同步 θ → 并行采样 → 本地 A2C loss → 异步推梯度到 GlobalNet。",
            nodes=[],
            edges=[],
            metrics={"workers": 3},
            viz={
                "type": "async_workers",
                "caption": "✓ 全局策略已改进",
                "phase": "done",
                "workers": [
                    {"id": 1, "env": "副本 A", "status": "下一轮", "active": True},
                    {"id": 2, "env": "副本 B", "status": "下一轮", "active": True},
                    {"id": 3, "env": "副本 C", "status": "下一轮", "active": True},
                ],
                "global": {"label": "GlobalNet θ", "status": "已更新 ✓", "active": True},
            },
            summary={"paradigm": "async actor-critic", "key_idea": "async grad push to global net"},
        )
