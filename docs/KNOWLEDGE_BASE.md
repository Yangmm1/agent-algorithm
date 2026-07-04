# 算法知识库与内容审核记录

本文件是系统知识库，与 `backend/app/content/algorithms/*.json` 中的 `references` 字段对应。  
每条算法至少有一个 `primary` 参考；学习页底部提供可点击跳转链接。

**最近全量审核日期：2026-07-03**

---

## 第7章 排序

### 冒泡排序 (`bubble_sort`)

| 项目 | 结论 |
|------|------|
| 时间复杂度 O(n²) | ✅ 正确（最坏/平均；最好 O(n) 可优化但未演示） |
| 空间 O(1) | ✅ 正确 |
| 稳定性 | ✅ 正确（stable=true） |
| 代码实现 | ✅ 与标准教材一致，pytest 验证排序结果 |
| 步骤讲解 | ✅ 逐步比较相邻元素并交换，与 generator 一致 |

### 选择排序 (`selection_sort`)

| 项目 | 结论 |
|------|------|
| 时间复杂度 O(n²) | ✅ 正确 |
| 稳定性 | ✅ 正确（stable=false；非相邻交换可破坏相等元素相对顺序） |
| 代码实现 | ✅ 正确 |

### 插入排序 (`insertion_sort`)

| 项目 | 结论 |
|------|------|
| 时间复杂度 O(n²) | ✅ 正确（最好 O(n) 未单独标注，可接受） |
| 稳定性 | ✅ 正确 |
| 代码实现 | ✅ 正确 |

---

## 第8章 查找

### 二分查找 (`binary_search`)

| 项目 | 结论 |
|------|------|
| 前提：有序数组 | ✅ default_input 已排序 |
| 时间 O(log n) / 空间 O(1) | ✅ 迭代版正确 |
| 代码实现 | ✅ 标准 left/right 模板，边界处理正确 |

---

## 第9章 智能体算法

> 本章均为 **introductory 概念演示**，代码为伪代码/示意，非可执行训练 pipeline。

### A2C (`a2c`)

| 项目 | 结论 |
|------|------|
| Actor + Critic + 环境 | ✅ 符合 Actor-Critic 框架 |
| 优势 A = G − V | ✅ 概念正确（演示未区分 n-step / GAE） |
| 命名 | ✅ A2C 为 A3C 论文中的同步变体，引用 Mnih 2016 合理 |
| 已修正 | — |

### A3C (`a3c`)

| 项目 | 结论 |
|------|------|
| 多 Worker 并行 + 全局网络 | ✅ 与论文一致 |
| 异步梯度推送 | ✅ 概念正确 |
| 代码注释 | ✅ 已从 "Asynchronous A2C" 改为 "Asynchronous Advantage Actor-Critic" |

### MADDPG (`maddpg`)

| 项目 | 结论 |
|------|------|
| CTDE（集中训练、分散执行） | ✅ 核心思想准确 |
| Critic 看全局 (s, a₁…aₙ) | ✅ 与 Lowe 2017 一致 |
| 省略项 | ⚠️ 已 disclaimer：target network、replay buffer |

### A2A (`a2a`)

| 项目 | 结论 |
|------|------|
| 协议定位 | ✅ 指 Agent2Agent 开放协议，非 RL 算法 |
| 与 MCP 关系 | ✅ disclaimer 已说明 A2A=Agent-Agent，MCP=Agent-Tool |
| 演示流程 | ✅ 消息构建→接收→协作→环境反馈，符合协议意图 |

### DPO (`dpo`)

| 项目 | 结论 |
|------|------|
| chosen/rejected 偏好对 | ✅ 与 Rafailov 2023 一致 |
| log_ratio = log π − log π_ref | ✅ 代码示意正确 |
| 损失方向 | ✅ 增大 chosen 概率、减小 rejected，含 KL 隐式约束 |

### DRPO (`drpo`)

| 项目 | 结论 |
|------|------|
| 命名 | ⚠️ 学术界有两个 DRPO 同名缩写，本演示采用 **Decoupled Reward**（解耦长度奖励） |
| 核心逻辑 | ✅ 答对 R=1.0 不罚长度；答错才施加 length_penalty |
| 训练框架 | ✅ 接入 GRPO 组内归一化 + PPO clip，仅替换 reward 函数 |
| 处理 | ✅ disclaimer 已说明与 Divergence Regularized DRPO 的区别 |

### GRPO (`grpo`)

| 项目 | 结论 |
|------|------|
| 组内采样 + 相对优势 | ✅ 与 DeepSeekMath §4.1 一致 |
| 优势计算 | ✅ 演示已展示 `(r − mean) / std`，与论文 §4.1 一致 |
| 处理 | ✅ 省略 KL 惩罚与 PPO clip（disclaimer 已说明） |
| 无 Critic | ✅ 正确 |

### GSPO (`gspo`)

| 项目 | 结论 |
|------|------|
| 核心差异 | ✅ 序列级 importance ratio（非仅「整段打分」） |
| 与 GRPO 关系 | ✅ GSPO 扩展 GRPO，优化单位与奖励单位对齐 |
| 已修正 | ✅ 步骤讲解已从「不是逐词打分」改为「序列级 ratio」表述 |
| 引用 | ✅ Zheng et al. 2025 arXiv:2507.18071 |

---

## 维护规范

1. **新增算法**：JSON 中至少 1 条 `role: "primary"` 的 reference，并更新本文件。
2. **修改讲解/generator**：同步检查 references 是否仍准确，更新 `last_reviewed`。
3. **CI 校验**：`pytest tests/test_content_references.py` 确保 reference 字段完整。
4. **用户可见**：`LearnPage` → `ReferencesPanel` 展示跳转链接与 disclaimer。
