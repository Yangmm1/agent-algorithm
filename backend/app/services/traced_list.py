"""可追踪数组：在用户算法执行时捕获比较、交换等操作。"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable


@dataclass
class TraceRecord:
    action: str
    indices: list[int] = field(default_factory=list)
    values: list[int | None] = field(default_factory=list)
    pointers: dict[str, int] = field(default_factory=dict)
    code_line: int | None = None


class _TraceValue:
    __slots__ = ("_container", "_index", "_value")

    def __init__(self, container: "TracedList", index: int, value: int) -> None:
        self._container = container
        self._index = index
        self._value = value

    def _mate(self, other: object) -> tuple[int | None, int | object]:
        if isinstance(other, _TraceValue):
            return other._index, other._value
        return None, other

    def _compare(self, other: object, op: Callable[[int, Any], bool]) -> bool:
        other_idx, other_val = self._mate(other)
        if other_idx is not None:
            self._container._record_compare(self._index, other_idx)
        else:
            self._container._record_compare_with_value(self._index, other_val)
        if other_idx is not None:
            return op(self._value, other_val)
        return op(self._value, other_val)

    def __gt__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a > b)

    def __lt__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a < b)

    def __ge__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a >= b)

    def __le__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a <= b)

    def __eq__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a == b)

    def __ne__(self, other: object) -> bool:
        return self._compare(other, lambda a, b: a != b)

    def __int__(self) -> int:
        return self._value

    def __index__(self) -> int:
        return self._value

    def __repr__(self) -> str:
        return repr(self._value)


class TracedList:
    def __init__(
        self,
        data: list[int],
        *,
        line_getter: Callable[[], int | None],
        on_event: Callable[[TraceRecord], None],
    ) -> None:
        self._data = list(data)
        self._line_getter = line_getter
        self._on_event = on_event
        self.comparisons = 0
        self.swaps = 0
        # arr[i], arr[j] = arr[j], arr[i] 会连续触发两次 __setitem__，需合并为一次交换
        self._pending_swap: tuple[int, int, int] | None = None

    def __len__(self) -> int:
        return len(self._data)

    def __getitem__(self, index: int) -> _TraceValue | int:
        if isinstance(index, int):
            return _TraceValue(self, index, self._data[index])
        raise TypeError("TracedList 仅支持整数下标")

    def _flush_pending_as_set(self) -> None:
        if self._pending_swap is None:
            return
        index, _src_index, old_value = self._pending_swap
        self._pending_swap = None
        new_value = self._data[index]
        if old_value != new_value:
            self._emit(
                "set",
                indices=[index],
                values=[old_value, new_value],
            )

    def __setitem__(self, index: int, value: object) -> None:
        if not isinstance(index, int):
            raise TypeError("TracedList 仅支持整数下标")

        src_index: int | None = None
        new_value: int
        if isinstance(value, _TraceValue):
            src_index = value._index
            new_value = value._value
        else:
            new_value = int(value)

        if src_index is not None and src_index != index:
            pending = self._pending_swap
            if pending is not None and pending[0] == src_index and pending[1] == index:
                self._data[index] = new_value
                self._pending_swap = None
                self.swaps += 1
                left, right = pending[0], pending[1]
                self._emit(
                    "swap",
                    indices=[left, right],
                    values=[self._data[left], self._data[right]],
                )
                return

            if pending is not None:
                self._flush_pending_as_set()

            old_value = self._data[index]
            self._data[index] = new_value
            self._pending_swap = (index, src_index, old_value)
            return

        if self._pending_swap is not None:
            self._flush_pending_as_set()

        old_value = self._data[index]
        self._data[index] = new_value

        if old_value != new_value:
            self._emit(
                "set",
                indices=[index],
                values=[old_value, new_value],
            )

    def copy(self) -> list[int]:
        self._flush_pending_as_set()
        return list(self._data)

    def _record_compare(self, left: int, right: int) -> None:
        self._flush_pending_as_set()
        self.comparisons += 1
        self._emit(
            "compare",
            indices=[left, right],
            values=[self._data[left], self._data[right]],
        )

    def _record_compare_with_value(self, index: int, other: object) -> None:
        self._flush_pending_as_set()
        self.comparisons += 1
        other_val = int(other) if isinstance(other, (int, _TraceValue)) else other
        if isinstance(other, _TraceValue):
            other_val = other._value
        self._emit(
            "compare",
            indices=[index],
            values=[self._data[index], other_val if isinstance(other_val, int) else None],
        )

    def _emit(
        self,
        action: str,
        *,
        indices: list[int] | None = None,
        values: list[int | None] | None = None,
        pointers: dict[str, int] | None = None,
    ) -> None:
        self._on_event(
            TraceRecord(
                action=action,
                indices=indices or [],
                values=values or [],
                pointers=pointers or {},
                code_line=self._line_getter(),
            )
        )
