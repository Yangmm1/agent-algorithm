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

    def __len__(self) -> int:
        return len(self._data)

    def __getitem__(self, index: int) -> _TraceValue | int:
        if isinstance(index, int):
            return _TraceValue(self, index, self._data[index])
        raise TypeError("TracedList 仅支持整数下标")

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

        old_value = self._data[index]
        self._data[index] = new_value

        if src_index is not None and src_index != index:
            self.swaps += 1
            self._emit(
                "swap",
                indices=[index, src_index],
                values=[self._data[index], self._data[src_index]],
            )
        elif old_value != new_value:
            self._emit(
                "set",
                indices=[index],
                values=[old_value, new_value],
            )

    def copy(self) -> list[int]:
        return list(self._data)

    def _record_compare(self, left: int, right: int) -> None:
        self.comparisons += 1
        self._emit(
            "compare",
            indices=[left, right],
            values=[self._data[left], self._data[right]],
        )

    def _record_compare_with_value(self, index: int, other: object) -> None:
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
