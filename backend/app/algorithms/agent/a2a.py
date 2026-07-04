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
                panel="Agent Card 名片",
                explanation="A2A 第一步：每个 Agent 发布 JSON 名片（Agent Card），声明自己能做什么，供其他 Agent 发现能力。",
                code_line=4,
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "能力发现：像交换名片",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "发布 Agent Card", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "发布 Agent Card", "active": True},
                    ],
                    "message": None,
                    "agent_card": {
                        "name": "DataAgent",
                        "skills": [{"id": "summarize", "name": "Summarize Data"}],
                    },
                    "data_flow": [
                        "定义 agent_card JSON（name + skills）",
                        "注册到 A2A 服务，供其他 Agent 查询",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="构建 JSON-RPC 请求",
                explanation="A 按 A2A 规范构造 tasks/send 请求体：jsonrpc + method + message.parts。",
                code_line=12,
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "标准 HTTP/JSON-RPC 消息格式",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "构造 payload", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "等待请求", "active": False},
                    ],
                    "message": {
                        "from": "A",
                        "to": "B",
                        "text": "请协助完成子任务：汇总数据，当前进度 60%",
                        "status": "sending",
                    },
                    "payload": {
                        "jsonrpc": "2.0",
                        "method": "tasks/send",
                        "params": {"message": {"role": "user", "parts": [{"type": "text"}]}},
                    },
                    "data_flow": [
                        "payload = {jsonrpc, method: tasks/send, params.message}",
                        "message.parts[0].text = 用户/query 内容",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="B 接收并解析",
                explanation="B 通过 HTTP POST 收到 JSON-RPC 响应，解析 message 并规划子任务。",
                code_line=26,
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "response = requests.post(agent_url, json=payload)",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "等待回复", "active": False},
                        {"id": "B", "title": "智能体 B", "subtitle": "已解析 message ✓", "active": True},
                    ],
                    "message": {
                        "from": "A",
                        "to": "B",
                        "text": "请协助完成子任务：汇总数据，当前进度 60%",
                        "status": "received",
                    },
                    "data_flow": [
                        "requests.post → HTTP 传输",
                        "response.json() → 解析任务状态",
                    ],
                },
            )
        )
        idx += 1

        steps.append(
            flow_step(
                idx,
                panel="协作执行任务",
                explanation="双方各自执行动作，A2A 管理任务生命周期；与 MCP（Agent↔Tool）互补。",
                code_line=26,
                nodes=[],
                edges=[],
                viz={
                    "type": "a2a_chat",
                    "caption": "A2A 管 Agent↔Agent，MCP 管 Agent↔Tool",
                    "agents": [
                        {"id": "A", "title": "智能体 A", "subtitle": "执行 a_A", "active": True},
                        {"id": "B", "title": "智能体 B", "subtitle": "执行 a_B", "active": True},
                    ],
                    "message": {
                        "from": "B",
                        "to": "A",
                        "text": "收到，我来处理汇总部分",
                        "status": "reply",
                    },
                    "environment": {"label": "任务状态更新", "reward": "status=completed"},
                    "formula": "A2A = Agent↔Agent  |  MCP = Agent↔Tool",
                },
            )
        )
        idx += 1

        return finish_flow(
            steps,
            idx,
            panel="协作完成",
            explanation="复现要点：Agent Card 发现能力 → JSON-RPC 发任务 → 解析响应 → 协作执行。",
            nodes=[],
            edges=[],
            metrics={"protocol": "JSON-RPC"},
            viz={
                "type": "a2a_chat",
                "caption": "✓ 跨框架 Agent 互操作",
                "agents": [
                    {"id": "A", "title": "智能体 A", "subtitle": "完成", "active": True},
                    {"id": "B", "title": "智能体 B", "subtitle": "完成", "active": True},
                ],
                "message": None,
            },
            summary={"paradigm": "multi-agent communication", "key_idea": "Agent Card + JSON-RPC tasks"},
        )
