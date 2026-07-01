from typing import Any

from app.algorithms.agent.helpers import finish_flow, flow_step, validate_agent_input
from app.algorithms.base import BaseStepGenerator
from app.schemas.step import StepAction


class A2AGenerator(BaseStepGenerator):
    algorithm_id = "a2a"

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
                panel="初始化",
                explanation="A2A（Agent-to-Agent）让多个智能体通过标准消息协议交换意图与观察，实现协作。",
                nodes=[
                    {"id": "a", "label": "Agent A", "sublabel": "局部观察 o_A", "row": 0, "col": 0, "state": "active"},
                    {"id": "b", "label": "Agent B", "sublabel": "局部观察 o_B", "row": 0, "col": 2, "state": "active"},
                ],
                edges=[],
                metrics={"agents": 2, "protocol": "A2A"},
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="消息封装",
                explanation="Agent A 将任务意图、状态摘要封装为 A2A 消息（JSON/结构化 payload）。",
                nodes=[
                    {"id": "a", "label": "Agent A", "sublabel": "生成 message", "row": 0, "col": 0, "state": "active"},
                    {"id": "msg", "label": "A2A Message", "sublabel": "{intent, state, goal}", "row": 1, "col": 1, "state": "active"},
                    {"id": "b", "label": "Agent B", "sublabel": "等待接收", "row": 0, "col": 2, "state": "idle"},
                ],
                edges=[{"from": "a", "to": "msg", "label": "send", "highlight": True}],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="跨 Agent 传递",
                explanation="消息经 Agent 间通道传递，Agent B 解析 payload 并更新对联合任务的信念。",
                nodes=[
                    {"id": "a", "label": "Agent A", "row": 0, "col": 0, "state": "idle"},
                    {"id": "msg", "label": "A2A Message", "row": 1, "col": 1, "state": "active"},
                    {"id": "b", "label": "Agent B", "sublabel": "parse & plan", "row": 0, "col": 2, "state": "active"},
                ],
                edges=[{"from": "msg", "to": "b", "label": "deliver", "highlight": True}],
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="协作决策",
                explanation="Agent B 回复响应消息，双方对齐子目标后各自执行动作 a_A, a_B。",
                nodes=[
                    {"id": "a", "label": "Agent A", "sublabel": "action a_A", "row": 0, "col": 0, "state": "active"},
                    {"id": "b", "label": "Agent B", "sublabel": "action a_B", "row": 0, "col": 2, "state": "active"},
                    {"id": "env", "label": "Environment", "sublabel": "联合奖励 R", "row": 2, "col": 1, "state": "active"},
                ],
                edges=[
                    {"from": "a", "to": "env", "highlight": True},
                    {"from": "b", "to": "env", "highlight": True},
                ],
                metrics={"reward": 1.0},
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="完成",
            explanation="A2A 的核心是标准化 Agent 间通信，使异构智能体可互操作并协同完成任务。",
            nodes=[
                {"id": "a", "label": "Agent A", "row": 0, "col": 0, "state": "active"},
                {"id": "b", "label": "Agent B", "row": 0, "col": 2, "state": "active"},
                {"id": "env", "label": "Environment", "row": 2, "col": 1, "state": "active"},
            ],
            edges=[{"from": "a", "to": "b", "label": "bidirectional A2A"}],
            metrics={"messages": 2, "reward": 1.0},
            summary={"paradigm": "multi-agent communication", "key_idea": "standardized agent messages"},
        )
