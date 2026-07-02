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
                panel="两个智能体就位",
                explanation="A2A：两个 Agent 像「同事」一样，用统一消息格式对话协作。",
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "两个智能体各自看到局部信息，准备协作",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "看到：局部任务 A", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "看到：局部任务 B", "active": True},
                    ],
                    "message": None,
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="A 发出消息",
                explanation="A 把「我要做什么、当前状态、目标」打包成一条标准消息。",
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "A 写好消息，准备发给 B",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "正在发送...", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "等待消息", "active": False},
                    ],
                    "message": {
                        "from": "A",
                        "to": "B",
                        "text": "请协助完成子任务：汇总数据，当前进度 60%",
                        "status": "sending",
                    },
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="B 收到并理解",
                explanation="B 解析消息，更新对整体任务的理解，并规划自己的动作。",
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "消息到达 B，B 开始规划",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "等待回复", "active": False},
                        {"id": "B", "title": "智能体 B", "subtitle": "已读懂消息 ✓", "active": True},
                    ],
                    "message": {
                        "from": "A",
                        "to": "B",
                        "text": "请协助完成子任务：汇总数据，当前进度 60%",
                        "status": "received",
                    },
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="一起行动",
                explanation="双方对齐目标后，各自执行动作，环境返回联合结果/奖励。",
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "协作完成，环境给出反馈",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "执行动作 a_A", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "执行动作 a_B", "active": True},
                    ],
                    "message": {
                        "from": "B",
                        "to": "A",
                        "text": "收到，我来处理汇总部分",
                        "status": "reply",
                    },
                    "environment": {"label": "环境反馈", "reward": "+1.0 任务推进"},
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="协作完成",
            explanation="核心：A2A = 标准化「Agent 之间怎么说话」，让不同系统能互操作。",
            nodes=[],
            edges=[],
            metrics={"messages": 2},
            viz={
                "type": "a2a_chat",
                "caption": "✓ 协作成功",
                "agents": [
                    {"id": "A", "title": "智能体 A", "subtitle": "完成", "active": True},
                    {"id": "B", "title": "智能体 B", "subtitle": "完成", "active": True},
                ],
                "message": None,
                "environment": {"label": "联合奖励", "reward": "R = +1.0"},
            },
            summary={"paradigm": "multi-agent communication", "key_idea": "standardized agent messages"},
        )
