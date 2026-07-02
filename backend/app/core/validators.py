MAX_ARRAY_LENGTH = 20
MIN_ARRAY_LENGTH = 2
MIN_INT = -999
MAX_INT = 999


def validate_array_input(input_data: dict) -> list[int]:
    if "array" not in input_data:
        raise ValueError("input 必须包含 array 字段")

    arr = input_data["array"]
    if not isinstance(arr, list):
        raise ValueError("array 必须是整数列表")

    if not MIN_ARRAY_LENGTH <= len(arr) <= MAX_ARRAY_LENGTH:
        raise ValueError(f"数组长度须在 {MIN_ARRAY_LENGTH}–{MAX_ARRAY_LENGTH} 之间")

    result: list[int] = []
    for i, value in enumerate(arr):
        if not isinstance(value, int) or isinstance(value, bool):
            raise ValueError(f"array[{i}] 必须是整数")
        if not MIN_INT <= value <= MAX_INT:
            raise ValueError(f"array[{i}] 须在 {MIN_INT}–{MAX_INT} 之间")
        result.append(value)

    return result


def is_sorted_ascending(arr: list[int]) -> bool:
    return all(arr[i] <= arr[i + 1] for i in range(len(arr) - 1))


def validate_binary_search_input(input_data: dict) -> tuple[list[int], int]:
    arr = validate_array_input(input_data)

    if "target" not in input_data:
        raise ValueError("input 必须包含 target 字段")

    target = input_data["target"]
    if not isinstance(target, int) or isinstance(target, bool):
        raise ValueError("target 必须是整数")
    if not MIN_INT <= target <= MAX_INT:
        raise ValueError(f"target 须在 {MIN_INT}–{MAX_INT} 之间")

    return arr, target
