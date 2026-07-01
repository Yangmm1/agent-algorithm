# 如何添加新算法

本文说明在本项目中新增一个可学习算法的完整流程。核心原则：**后端生成步骤 JSON，前端只负责渲染**。

---

## 总览：需要改动的 3 处

| 步骤 | 文件/位置 | 作用 |
|------|-----------|------|
| 1 | `backend/app/content/algorithms/{id}.json` | 算法元数据（名称、复杂度、默认输入、代码） |
| 2 | `backend/app/algorithms/.../{id}.py` | `StepGenerator`：把算法拆成 `StepEvent[]` |
| 3 | `backend/app/algorithms/registry.py` | 注册 Generator，让 API 能运行 |

若新算法仍使用数组可视化（排序、查找等），**前端通常不用改**。  
若需要新 UI（链表、树、图），再加第 4 步前端 Visualizer。

---

## 步骤 1：添加元数据 JSON

在 `backend/app/content/algorithms/` 新建 `{algorithm_id}.json`：

```json
{
  "id": "merge_sort",
  "name": "归并排序",
  "category": "sorting",
  "chapter": "第7章 排序",
  "difficulty": 2,
  "time_complexity": "O(n log n)",
  "space_complexity": "O(n)",
  "stable": true,
  "visualizer": "array",
  "tags": ["分治", "比较排序"],
  "prerequisites": ["insertion_sort"],
  "default_input": {
    "array": [5, 2, 8, 1, 9]
  },
  "code_python": "def merge_sort(arr):\n    ...",
  "code_line_map": {
    "compare": 4,
    "merge": 8,
    "done": 10
  }
}
```

字段说明：

- `id`：全局唯一，与 Generator 的 `algorithm_id` 一致
- `visualizer`：前端渲染器类型，MVP 支持 `array`
- `default_input`：打开学习页时的默认输入
- `code_line_map`：步骤 `action` → Python 代码行号，用于高亮

保存后，访问 `GET /api/algorithms` 即可看到新算法（无需改 API 代码）。

---

## 步骤 2：实现 StepGenerator

在合适目录创建 Python 文件，例如 `backend/app/algorithms/sorting/merge_sort.py`：

```python
from typing import Any

from app.algorithms.base import BaseStepGenerator
from app.algorithms.helpers import make_step
from app.core.validators import validate_array_input
from app.schemas.step import StepAction


class MergeSortGenerator(BaseStepGenerator):
    algorithm_id = "merge_sort"

    def validate_input(self, input_data: dict[str, Any]) -> None:
        validate_array_input(input_data)

    def generate(
        self, input_data: dict[str, Any], options: dict[str, Any]
    ) -> tuple[list[Any], dict[str, Any]]:
        arr = list(input_data["array"])
        steps = []
        step_idx = 0

        # 1. INIT 步骤
        steps.append(
            make_step(
                step_idx,
                StepAction.INIT,
                array=arr.copy(),
                explanation=f"初始数组：{arr}",
            )
        )
        step_idx += 1

        # 2. 在算法每个关键操作处 append StepEvent
        #    - COMPARE：比较
        #    - SWAP / SET：修改数组
        #    - POINTER：更新 left/right/mid/i/j
        #    - NOTE：纯讲解
        # 3. 最后一步必须是 DONE

        sorted_arr = sorted(arr)  # 示例，实际应写真实 merge 逻辑并逐步记录
        steps.append(
            make_step(
                step_idx,
                StepAction.DONE,
                array=sorted_arr,
                explanation=f"排序完成：{sorted_arr}",
            )
        )

        return steps, {"result": sorted_arr}
```

### StepEvent 编写规范

1. `step` 从 0 连续递增，不跳号  
2. 每个关键操作单独一步（比较、交换、指针移动）  
3. 涉及数组变化时，带上 `array=arr.copy()` 快照  
4. `explanation` 用中文，面向大学生，写清「正在做什么、为什么」  
5. 最后一步 `action=done`，在 `meta` / `summary` 里放统计信息  

### 可用的 action 类型

| action | 用途 |
|--------|------|
| `init` | 初始化 |
| `compare` | 比较两个位置 |
| `swap` | 交换 |
| `set` | 单点赋值 |
| `pointer` | 更新 left/right/i/j/mid 等 |
| `highlight` | 高亮但不改数据 |
| `note` | 纯讲解 |
| `done` | 结束 |

---

## 步骤 3：注册到 registry

编辑 `backend/app/algorithms/registry.py`：

```python
from app.algorithms.sorting.merge_sort import MergeSortGenerator

GENERATORS: dict[str, BaseStepGenerator] = {
    # ... 已有算法
    MergeSortGenerator.algorithm_id: MergeSortGenerator(),
}
```

完成后可用 curl 验证：

```bash
curl -X POST http://127.0.0.1:8000/api/run \
  -H "Content-Type: application/json" \
  -d "{\"algorithm_id\":\"merge_sort\",\"input\":{\"array\":[5,2,8,1,9]}}"
```

---

## 步骤 4（可选）：新增前端 Visualizer

仅当 `visualizer` 不是 `array` 时需要。

1. 在 `frontend/src/components/visualizers/` 新建组件，例如 `TreeVisualizer.tsx`  
2. 在 `LearnPage.tsx` 中根据 `algorithm.visualizer` 选择组件：

```tsx
{algorithm.visualizer === "array" && <ArrayVisualizer step={currentStepData} />}
{algorithm.visualizer === "tree" && <TreeVisualizer step={currentStepData} />}
```

3. 在步骤 JSON 中使用 `tree` 字段传递树结构快照（数组类算法用 `array` 字段）

---

## 步骤 5：编写测试

在 `backend/tests/` 添加 `test_merge_sort.py`：

```python
from app.algorithms.registry import run_algorithm
from app.schemas.step import StepAction


def test_merge_sort():
    steps, summary = run_algorithm("merge_sort", {"array": [5, 2, 8, 1, 9]}, {})
    assert summary["result"] == [1, 2, 5, 8, 9]
    assert steps[-1].action == StepAction.DONE
    assert all(steps[i].step == i for i in range(len(steps)))
```

运行：

```bash
cd backend
pytest
```

---

## 输入校验

- 数组类算法：复用 `app/core/validators.py` 中的 `validate_array_input`  
- 特殊输入：在 Generator 的 `validate_input` 中自定义，抛出 `ValueError`  
- API 会把 `ValueError` 转为 HTTP 400 返回给前端  

---

## 新增算法 Checklist

```
[ ] 创建 content/algorithms/{id}.json
[ ] 实现 {Name}Generator（validate_input + generate）
[ ] 在 registry.py 注册
[ ] 编写 pytest
[ ] curl /api/run 验证 steps 结构
[ ] 浏览器打开 /learn/{id} 验证可视化与播放
[ ] （如需）新增 Visualizer 组件
```

---

## 参考实现

可直接复制修改的现有算法：

| 算法 | 文件 |
|------|------|
| 冒泡排序 | `backend/app/algorithms/sorting/bubble_sort.py` |
| 选择排序 | `backend/app/algorithms/sorting/selection_sort.py` |
| 插入排序 | `backend/app/algorithms/sorting/insertion_sort.py` |
| 二分查找 | `backend/app/algorithms/searching/binary_search.py` |

建议从 **冒泡排序** 复制后改逻辑，最容易上手。
