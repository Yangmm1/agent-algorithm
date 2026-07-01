# 交互式算法学习工具 — 可执行方案计划书

> **目标用户**：大学生（数据结构 / 算法课程、期末复习、面试准备）  
> **架构**：Python 后端生成算法步骤 + Web 前端可视化与交互  
> **版本**：v1.0 计划 | 更新日期：2026-07-02

---

## 1. 项目定位

### 1.1 要解决什么问题

大学生学算法时常见痛点：

| 痛点 | 本工具如何应对 |
|------|----------------|
| 只看代码，不理解执行过程 | 逐步动画 + 每步文字讲解 |
| 教材静态图，无法换输入验证 | 自定义 / 随机输入，即时重跑 |
| 可视化网站与课程脱节 | 按课程章节组织 + 小测巩固 |
| 只会背模板，不会分析复杂度 | 每步统计比较/交换次数，结束时汇总 |

### 1.2 产品一句话

**「选算法 → 设输入 → 逐步播放 → 看代码同步高亮 → 做小题巩固」** 的浏览器内学习工具。

### 1.3 非目标（v1 不做）

- 完整 OJ 判题系统（v2 再考虑）
- 用户注册 / 社交 / 排行榜（v1 用 localStorage）
- 移动端原生 App（v1 做响应式 Web）
- AI 自动生成讲解（v2 可选）

---

## 2. 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                     前端 (React + TS)                        │
│  ┌──────────┐ ┌──────────────┐ ┌──────────┐ ┌────────────┐ │
│  │ 课程导航  │ │ 可视化画布    │ │ 播放控制  │ │ 代码/讲解  │ │
│  └────┬─────┘ └──────┬───────┘ └────┬─────┘ └─────┬──────┘ │
│       │              │              │             │         │
│       └──────────────┴──────────────┴─────────────┘         │
│                         │ HTTP/JSON                          │
└─────────────────────────┼───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  后端 (FastAPI + Python)                     │
│  ┌──────────────┐  ┌─────────────────┐  ┌───────────────┐ │
│  │ REST API     │  │ 算法步骤引擎     │  │ 算法注册表     │ │
│  └──────────────┘  └─────────────────┘  └───────────────┘ │
│                          │                                   │
│              各算法 *StepGenerator 类                        │
└─────────────────────────────────────────────────────────────┘
```

### 2.1 核心设计原则

1. **步骤与 UI 解耦**：后端只输出结构化 `StepEvent[]`，前端只负责渲染。
2. **算法可插拔**：新增算法 = 新增一个 Generator + 元数据 JSON +（可选）前端 Visualizer。
3. **无状态 API**：同输入同算法永远得到相同步骤序列，便于测试与缓存。
4. **安全边界**：v1 不执行用户提交的任意 Python 代码，只跑内置 Generator。

---

## 3. 技术选型

| 层级 | 选型 | 理由 |
|------|------|------|
| 后端框架 | **FastAPI** | 类型友好、OpenAPI 文档、异步可选 |
| Python | **3.11+** | 与 PyCharm 环境一致 |
| 数据校验 | **Pydantic v2** | StepEvent 模型强类型 |
| 前端框架 | **React 18 + TypeScript** | 组件化、生态成熟 |
| 构建 | **Vite** | 启动快、HMR |
| 状态管理 | **Zustand** | 播放状态、步骤索引轻量管理 |
| 样式 | **Tailwind CSS** | 快速出 UI |
| 可视化 | **SVG + CSS transition**（v1） | 数组/树足够；图算法 v1.1 加 D3 |
| HTTP 客户端 | **axios** 或 fetch | 调用后端 API |
| 代码高亮 | **react-syntax-highlighter** | 同步行号高亮 |
| 本地持久化 | **localStorage** | 进度、最近使用的算法 |

### 3.1 开发环境

- 后端：`uvicorn` 热重载，默认 `http://localhost:8000`
- 前端：Vite dev server，默认 `http://localhost:5173`，代理 `/api` → 后端
- 包管理：后端 `pip` + `requirements.txt`；前端 `pnpm` 或 `npm`

---

## 4. 核心数据模型

### 4.1 StepEvent（步骤事件）

所有算法步骤统一 JSON 结构，前后端共享 schema（后端 Pydantic，前端 TS interface）。

```python
# 后端示意 — backend/app/schemas/step.py
class StepAction(str, Enum):
    INIT = "init"           # 初始化数据结构
    HIGHLIGHT = "highlight" # 高亮元素（不修改数据）
    COMPARE = "compare"     # 比较两个位置
    SWAP = "swap"           # 交换
    SET = "set"             # 写入单点
    VISIT = "visit"         # 访问节点（树/图）
    PUSH = "push"           # 入栈
    POP = "pop"             # 出栈
    POINTER = "pointer"     # 更新指针 i/j/mid 等
    NOTE = "note"           # 纯讲解，无数据变化
    DONE = "done"           # 结束

class StepEvent(BaseModel):
    step: int                          # 从 0 递增
    action: StepAction
    indices: list[int] = []            # 数组下标 / 通用索引
    values: list[int | str | None] = []# 相关值快照
    pointers: dict[str, int] = {}      # e.g. {"i": 2, "j": 5}
    array: list[int] | None = None     # 可选：当前数组完整快照
    tree: dict | None = None           # 可选：树快照（嵌套 JSON）
    meta: dict = {}                    # 算法特有字段
    explanation: str                   # 中文讲解（面向大学生）
```

**规则**：

- 每个 `COMPARE` / `SWAP` 等操作单独一步，便于单步学习。
- `explanation` 必填，语气：简洁、带术语但解释清楚。
- 结束时必须有 `DONE`，并可在 `meta` 中带 `{ "comparisons": 12, "swaps": 5 }`。

### 4.2 算法元数据 AlgorithmMeta

```json
{
  "id": "bubble_sort",
  "name": "冒泡排序",
  "category": "sorting",
  "chapter": "第7章 排序",
  "difficulty": 1,
  "time_complexity": "O(n²)",
  "space_complexity": "O(1)",
  "stable": true,
  "visualizer": "array",
  "tags": ["比较排序", "原地"],
  "prerequisites": [],
  "code_python": "def bubble_sort(arr): ...",
  "code_line_map": { "compare": 3, "swap": 5 }
}
```

`code_line_map`：将 `action` 或步骤类型映射到代码行号，供前端高亮。

### 4.3 运行请求 RunRequest

```python
class RunRequest(BaseModel):
    algorithm_id: str
    input: dict  # 算法相关，如 {"array": [5,2,8,1,9]}
    options: dict = {}  # 如 {"early_stop": true}
```

---

## 5. API 设计

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/algorithms` | 算法列表（含分类、章节） |
| GET | `/api/algorithms/{id}` | 单个算法元数据 + 默认输入 |
| POST | `/api/run` | 执行算法，返回步骤序列 |
| GET | `/api/quizzes/{algorithm_id}` | 获取该算法小测（v1.1） |
| GET | `/health` | 健康检查 |

### 5.1 POST `/api/run` 响应示例

```json
{
  "algorithm_id": "bubble_sort",
  "input": { "array": [5, 2, 8, 1, 9] },
  "steps": [ { "step": 0, "action": "init", ... }, ... ],
  "summary": {
    "comparisons": 10,
    "swaps": 4,
    "result": [1, 2, 5, 8, 9]
  }
}
```

### 5.2 错误码

| HTTP | 场景 |
|------|------|
| 400 | 输入非法（空数组、负数不符合约束等） |
| 404 | 算法 id 不存在 |
| 422 | Pydantic 校验失败 |
| 500 | Generator 内部异常 |

---

## 6. 后端模块划分

```
backend/
├── app/
│   ├── main.py                 # FastAPI 入口、CORS
│   ├── api/
│   │   ├── algorithms.py       # GET 列表/详情
│   │   └── run.py              # POST /run
│   ├── algorithms/             # ★ 算法插件目录
│   │   ├── base.py             # BaseStepGenerator 抽象类
│   │   ├── registry.py         # 注册表 id → Generator
│   │   ├── sorting/
│   │   │   ├── bubble_sort.py
│   │   │   ├── selection_sort.py
│   │   │   └── insertion_sort.py
│   │   └── searching/
│   │       └── binary_search.py
│   ├── schemas/
│   │   ├── step.py
│   │   ├── algorithm.py
│   │   └── run.py
│   ├── content/
│   │   └── algorithms/         # JSON 元数据
│   │       ├── bubble_sort.json
│   │       └── ...
│   └── core/
│       └── validators.py       # 输入校验（数组长度上限等）
├── tests/
│   ├── test_bubble_sort.py
│   └── test_api_run.py
├── requirements.txt
└── README.md
```

### 6.1 BaseStepGenerator 接口

```python
class BaseStepGenerator(ABC):
    algorithm_id: str

    @abstractmethod
    def validate_input(self, input: dict) -> None:
        """非法则 raise ValueError"""

    @abstractmethod
    def generate(self, input: dict, options: dict) -> tuple[list[StepEvent], dict]:
        """返回 (steps, summary)"""
```

### 6.2 新增算法 Checklist（可执行 SOP）

1. 在 `content/algorithms/` 添加 `{id}.json` 元数据  
2. 实现 `{id}.py` 继承 `BaseStepGenerator`  
3. 在 `registry.py` 注册  
4. 编写 `tests/test_{id}.py`：步骤数、最终数组正确、summary 一致  
5. 若需新 Visualizer，前端同步添加组件  

---

## 7. 前端模块划分

```
frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── api/
│   │   └── client.ts           # axios 封装
│   ├── types/
│   │   └── step.ts             # 与后端对齐的 TS 类型
│   ├── stores/
│   │   └── playbackStore.ts    # 当前步、播放状态、速度
│   ├── pages/
│   │   ├── HomePage.tsx        # 章节 / 算法列表
│   │   └── LearnPage.tsx       # 单算法学习主界面
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── ChapterNav.tsx
│   │   ├── playback/
│   │   │   ├── PlaybackBar.tsx # 播放/暂停/步进/速度/进度条
│   │   │   └── StepList.tsx    # 步骤列表侧栏（可选）
│   │   ├── input/
│   │   │   ├── ArrayInput.tsx  # 编辑数组
│   │   │   └── PresetButtons.tsx
│   │   ├── code/
│   │   │   └── CodePanel.tsx   # 代码 + 行高亮
│   │   ├── explain/
│   │   │   └── ExplanationCard.tsx
│   │   └── visualizers/
│   │       ├── VisualizerRouter.tsx  # 按 meta.visualizer 路由
│   │       ├── ArrayVisualizer.tsx
│   │       └── TreeVisualizer.tsx    # v1.1
│   └── hooks/
│       ├── useAlgorithmRun.ts  # 调 API + 缓存
│       └── usePlayback.ts      # 定时器自动步进
├── package.json
└── vite.config.ts
```

### 7.1 LearnPage 布局（桌面）

```
┌────────────────────────────────────────────────────────┐
│ Header：Logo | 章节导航 | 当前算法名                      │
├──────────────────────┬─────────────────────────────────┤
│                      │  ExplanationCard（当前步讲解）    │
│   ArrayVisualizer    ├─────────────────────────────────┤
│   （主可视化区）       │  CodePanel（Python 代码 + 行高亮）│
│                      │                                 │
├──────────────────────┴─────────────────────────────────┤
│ ArrayInput + Preset  |  Summary 统计                    │
├────────────────────────────────────────────────────────┤
│ PlaybackBar：⏮ ⏪ ▶ ⏩ ⏭ | 速度 | 步骤 12/48              │
└────────────────────────────────────────────────────────┘
```

### 7.2 播放状态机

```
idle ──(用户点运行)──► loading ──(API 返回)──► ready
ready ──(播放)──► playing ──(暂停)──► paused
playing/paused ──(步进/步退)──► 更新 currentStep
playing ──(到 DONE)──► finished
任意 ──(改输入/重置)──► idle / 重新请求
```

---

## 8. 算法内容规划（分阶段）

### 8.1 MVP（第 1–3 周）— 4 个算法

| 优先级 | ID | 名称 | Visualizer | 章节 |
|--------|-----|------|------------|------|
| P0 | `bubble_sort` | 冒泡排序 | array | 排序 |
| P0 | `binary_search` | 二分查找 | array | 查找 |
| P1 | `insertion_sort` | 插入排序 | array | 排序 |
| P1 | `selection_sort` | 选择排序 | array | 排序 |

**输入约束（统一）**：

- 数组长度：3–20（MVP），防止步骤过多卡顿  
- 元素：整数，范围 -999–999  
- 默认样例：`[5,2,8,1,9]`、已排序、逆序、含重复  

### 8.2 v1.1（第 4–6 周）— 扩展

| ID | 名称 | Visualizer |
|----|------|------------|
| `merge_sort` | 归并排序 | array + 辅助数组区 |
| `quick_sort` | 快速排序 | array + 分区标注 |
| `linked_list_reverse` | 链表反转 | linked_list |
| `bst_search` | 二叉搜索树查找 | tree |

### 8.3 v1.2 — 学习增强

- 每算法 3–5 道选择题（`/api/quizzes`）  
- 「预测下一步」模式：隐藏下一步，用户选操作后再 reveal  
- localStorage：已完成算法、测验得分  

---

## 9. 大学生场景功能清单

| 功能 | MVP | v1.1 | 说明 |
|------|-----|------|------|
| 按章节浏览算法 | ✅ | | 对齐教材结构 |
| 复杂度展示 | ✅ | | 元数据卡片 |
| 步骤中文讲解 | ✅ | | 每步必填 |
| 自定义数组输入 | ✅ | | |
| 预设样例 | ✅ | | |
| 播放 / 单步 / 速度 | ✅ | | |
| 代码行同步高亮 | ✅ | | |
| 比较/交换次数统计 | ✅ | | summary |
| 小测验 | | ✅ | |
| 预测模式 | | ✅ | |
| 学习进度本地保存 | | ✅ | |
| 导出步骤为 GIF/视频 | | | v2 可选 |

---

## 10. 开发里程碑（8 周可执行排期）

假设 **1 人 part-time（约 15h/周）** 或 **1 人 full-time（约 40h/周）**，按 full-time 估算：

### 第 1 周：脚手架 + 契约

| 天 | 任务 | 交付物 |
|----|------|--------|
| D1 | 初始化 monorepo 目录；FastAPI 空项目；React+Vite+TS | 可访问前后端 |
| D2 | 定义 `StepEvent` Pydantic + TS 类型；OpenAPI 自动生成 | 类型一致 |
| D3 | `GET /algorithms`、`GET /health`；bubble_sort.json | API 可测 |
| D4 | `BaseStepGenerator` + `bubble_sort` Generator | 单元测试通过 |
| D5 | `POST /run` 联调；CORS + Vite 代理 | Postman/curl 通 |

**验收**：curl `POST /run` 冒泡排序返回完整 steps JSON。

### 第 2 周：冒泡排序端到端

| 天 | 任务 | 交付物 |
|----|------|--------|
| D1–D2 | `ArrayVisualizer`：柱状图、高亮、swap 动画 | 组件 Story 或独立页 |
| D3 | `playbackStore` + `PlaybackBar` | 步进/播放可用 |
| D4 | `LearnPage` 组装；`useAlgorithmRun` | 端到端演示 |
| D5 | `ExplanationCard` + `CodePanel` 行高亮 | 讲解与代码同步 |

**验收**：浏览器内选冒泡排序，改输入，逐步播放，讲解与动画一致。

### 第 3 周：MVP 算法 + 首页

| 天 | 任务 |
|----|------|
| D1–D2 | 实现 binary_search、insertion_sort、selection_sort |
| D3 | `HomePage` 章节列表 + 算法卡片 |
| D4 | `ArrayInput` + 预设 + 输入校验 UI |
| D5 | 联调、修 bug、补充测试 |

**验收**：4 个算法均可完整学习流程。

### 第 4 周：打磨 + 文档

| 天 | 任务 |
|----|------|
| D1–D2 | UI  polish、响应式、空状态/错误提示 |
| D3 | 后端测试覆盖率 > 80%（algorithms 模块） |
| D4 | README：如何启动、如何新增算法 |
| D5 | MVP 内测，收集 3–5 名同学反馈 |

### 第 5–6 周：v1.1 算法与 Tree

- merge_sort、quick_sort  
- `TreeVisualizer`  
- summary 统计增强（递归深度等）

### 第 7–8 周：测验与进度

- Quiz API + 前端答题 UI  
- localStorage 进度  
- 「预测下一步」模式  

---

## 11. 测试策略

### 11.1 后端（pytest）

```python
# 每个 Generator 必测：
# 1. validate_input 拒绝非法输入
# 2. generate 最终状态正确
# 3. steps 单调递增 step 字段
# 4. 最后一步 action == DONE
# 5. summary 与手工计算一致（小数组）
```

### 11.2 前端

- 关键 hook/store：Vitest 单元测试  
- `ArrayVisualizer`：给定 steps 快照，渲染不 crash（RTL）  
- 手动 E2E 清单（见下）

### 11.3 手动 E2E 清单（每个算法）

- [ ] 默认输入运行成功  
- [ ] 播放至结束，summary 显示  
- [ ] 单步前进/后退与可视化一致  
- [ ] 修改输入后重新运行  
- [ ] 非法输入（空数组）前端提示 + 后端 400  

---

## 12. 部署方案（MVP）

| 组件 | 方案 |
|------|------|
| 后端 | Docker 单容器 uvicorn；或 Railway / Render 免费 tier |
| 前端 | Vercel / Netlify 静态部署，`VITE_API_URL` 指向后端 |
| CORS | 生产域名加入 `allow_origins` |

**docker-compose.yml（本地一键）**：

```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
  frontend:
    build: ./frontend
    ports: ["5173:80"]
    depends_on: [backend]
```

---

## 13. 风险与对策

| 风险 | 对策 |
|------|------|
| 步骤太多导致前端卡顿 | 限制输入规模；步骤 >500 时 warning；合并 NOTE 步骤 |
| 前后端类型漂移 | 共享 OpenAPI → 可选 openapi-typescript 生成客户端 |
| 动画与步骤不同步 | 一步一帧，动画结束再允许下一步（或固定 300ms） |
| 算法讲解质量参差 | 模板化 explanation；同学内测审阅 |
|  scope 膨胀 | 严格按 MVP 四算法上线，其余进 backlog |

---

## 14. 仓库根目录结构（最终）

```
agent-algorithm/
├── docs/
│   └── PROJECT_PLAN.md          # 本文档
├── backend/                     # §6
├── frontend/                    # §7
├── docker-compose.yml
├── .gitignore
└── README.md                    # 快速开始 3 命令
```

---

## 15. 立即执行的下一步（Day 1 任务包）

按顺序执行，无需再讨论架构：

1. **创建目录结构**：`backend/app/...`、`frontend/src/...`  
2. **后端**：`requirements.txt` 写入 `fastapi uvicorn pydantic pytest httpx`  
3. **实现** `StepEvent` schema + `bubble_sort` Generator + `POST /run`  
4. **前端**：Vite 初始化，`LearnPage` 占位，调用 `/api/run` 打印 JSON  
5. **验证**：前后端联调冒泡排序步骤返回成功  

完成 Day 1 后，进入第 2 周 `ArrayVisualizer` 开发。

---

## 16. 附录：bubble_sort Generator 伪代码

```python
def generate(self, input, options):
    arr = input["array"].copy()
    steps = []
    n = len(arr)
    steps.append(step(0, INIT, array=arr, explanation="初始数组"))

    comparisons = swaps = 0
    for i in range(n):
        for j in range(0, n - i - 1):
            comparisons += 1
            steps.append(step(..., COMPARE, indices=[j,j+1],
                explanation=f"比较 arr[{j}]={arr[j]} 与 arr[{j+1}]={arr[j+1]}"))
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
                swaps += 1
                steps.append(step(..., SWAP, indices=[j,j+1], array=arr.copy(),
                    explanation=f"交换，因为 arr[{j}] > arr[{j+1}]"))

    steps.append(step(..., DONE, array=arr,
        meta={"comparisons": comparisons, "swaps": swaps},
        explanation=f"排序完成，共 {comparisons} 次比较、{swaps} 次交换"))
    return steps, {"comparisons": comparisons, "swaps": swaps, "result": arr}
```

---

**文档状态**：可直接作为开发 backlog 与验收依据。建议将 §10 里程碑导入项目管理工具（Notion / GitHub Projects），每项对应一个 Issue。
