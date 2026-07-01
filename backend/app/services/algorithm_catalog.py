import json
from functools import lru_cache
from pathlib import Path

from app.schemas.algorithm import AlgorithmMeta

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content" / "algorithms"


@lru_cache
def load_all_algorithms() -> list[AlgorithmMeta]:
    algorithms: list[AlgorithmMeta] = []
    for path in sorted(CONTENT_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        algorithms.append(AlgorithmMeta.model_validate(data))
    return sorted(algorithms, key=lambda item: (item.chapter, item.name))


def get_algorithm(algorithm_id: str) -> AlgorithmMeta | None:
    for algo in load_all_algorithms():
        if algo.id == algorithm_id:
            return algo
    return None
