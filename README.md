# 算法交互学习工具（MVP）

面向大学生的交互式算法学习工具：Python 后端生成步骤，React 前端逐步可视化。

## 界面预览

![A2A 智能体算法学习页：左侧 Python 参考实现，右侧流程可视化与播放条](png/demo.png)

## MVP 功能

- **第7–8章**：冒泡/选择/插入排序、二分查找（数组可视化）
- **第9章 智能体算法**：A2A、MADDPG、A2C、A3C、GRPO、GSPO、DPO、DRPO（流程图可视化）
- 自定义数组输入 + 预设样例（经典算法）
- 概念演示 + 单步播放（智能体算法）
- **教学模式**：逐步播放 + 代码高亮讲解
- **练习模式**：拖拽柱状图交换元素；编辑代码中 `arr = [...]` 实时重新运行（数组类算法）
- 逐步播放 / 单步 / 速度调节
- 每步中文讲解 + Python 代码行高亮
- 运行结果统计（比较次数、交换次数等）

## 使用流程

1. **启动后端 + 前端**（两个终端都要跑，见下方命令）
2. 浏览器打开 **http://localhost:5173**（若端口被占用，看终端里 Vite 实际端口）
3. **首页**：点击算法卡片（冒泡排序、二分查找等）
4. **学习页**：修改数组 → 点绿色「**运行**」→ 用底部播放条单步/自动播放

> 注意：`8000` 是后端 API，不是学习界面。输入框和按钮在 `5173` 的学习页里。

## 快速启动

### 1. 后端

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API 文档：http://127.0.0.1:8000/docs

### 2. 前端

```bash
cd frontend
npm install
npm run dev
```

浏览器打开：http://localhost:5173

### 3. 测试

```bash
cd backend
python -m pytest
```

## 项目结构

```
backend/
  app/algorithms/          # 算法步骤生成器（核心）
  app/content/algorithms/  # 算法元数据 JSON
  app/api/                 # REST API
frontend/
  src/pages/               # 首页 + 学习页
  src/components/          # 可视化、播放条、输入框
docs/
  PROJECT_PLAN.md          # 完整计划书
  ADD_ALGORITHM.md         # 如何添加新算法
```

## 添加新算法

见 [docs/ADD_ALGORITHM.md](docs/ADD_ALGORITHM.md)。

简要流程：

1. 添加 `backend/app/content/algorithms/{id}.json`
2. 实现 `BaseStepGenerator` 子类
3. 在 `registry.py` 注册
4. 运行 `pytest` 并在浏览器验证

数组类算法无需改前端；链表/树/图需新增 Visualizer 组件。
