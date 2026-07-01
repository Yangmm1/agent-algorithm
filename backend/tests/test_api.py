from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_list_algorithms():
    response = client.get("/api/algorithms")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 12
    assert any(item["id"] == "bubble_sort" for item in data)


def test_run_bubble_sort():
    response = client.post(
        "/api/run",
        json={
            "algorithm_id": "bubble_sort",
            "input": {"array": [5, 2, 8, 1, 9]},
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["summary"]["result"] == [1, 2, 5, 8, 9]
    assert len(body["steps"]) > 0


def test_run_invalid_input():
    response = client.post(
        "/api/run",
        json={
            "algorithm_id": "bubble_sort",
            "input": {"array": []},
        },
    )
    assert response.status_code == 400
