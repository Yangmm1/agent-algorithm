import json
from pathlib import Path

import pytest

from app.schemas.algorithm import AlgorithmMeta

CONTENT_DIR = Path(__file__).resolve().parent.parent / "app" / "content" / "algorithms"
EXPECTED_IDS = {
    "bubble_sort",
    "selection_sort",
    "insertion_sort",
    "binary_search",
    "a2c",
    "a3c",
    "maddpg",
    "a2a",
    "dpo",
    "drpo",
    "grpo",
    "gspo",
    "ppo",
}


def _load_all() -> list[AlgorithmMeta]:
    algorithms: list[AlgorithmMeta] = []
    for path in sorted(CONTENT_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        algorithms.append(AlgorithmMeta.model_validate(data))
    return algorithms


def test_all_algorithms_have_references():
    algorithms = _load_all()
    assert {a.id for a in algorithms} == EXPECTED_IDS

    for algo in algorithms:
        assert len(algo.references) >= 1, f"{algo.id} missing references"
        primary = [r for r in algo.references if r.role == "primary"]
        assert len(primary) >= 1, f"{algo.id} missing primary reference"

        for ref in algo.references:
            assert ref.url.startswith("http"), f"{algo.id} ref url invalid: {ref.url}"
            assert ref.title.strip(), f"{algo.id} ref title empty"


def test_agent_algorithms_have_disclaimer():
    algorithms = _load_all()
    agent_ids = {"a2c", "a3c", "maddpg", "a2a", "dpo", "drpo", "grpo", "gspo", "ppo"}
    for algo in algorithms:
        if algo.id in agent_ids:
            assert algo.disclaimer, f"{algo.id} agent algo needs disclaimer"
            assert algo.content_level == "introductory"
            assert algo.name_en, f"{algo.id} agent algo needs name_en"


def test_classic_algorithms_reviewed():
    algorithms = _load_all()
    classic_ids = {"bubble_sort", "selection_sort", "insertion_sort", "binary_search"}
    for algo in algorithms:
        if algo.id in classic_ids:
            assert algo.last_reviewed, f"{algo.id} needs last_reviewed"
            assert algo.content_level == "standard"


def test_api_returns_references():
    from fastapi.testclient import TestClient

    from app.main import app

    client = TestClient(app)
    response = client.get("/api/algorithms/dpo")
    assert response.status_code == 200
    body = response.json()
    assert len(body["references"]) >= 1
    assert body["references"][0]["url"].startswith("https://arxiv.org/")
