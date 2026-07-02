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


def test_run_bubble_sort_with_user_code():
    response = client.post(
        "/api/run",
        json={
            "algorithm_id": "bubble_sort",
            "input": {"array": [5, 2, 8, 1, 9]},
            "options": {
                "user_code": (
                    "def bubble_sort(arr):\n"
                    "    n = len(arr)\n"
                    "    for i in range(n):\n"
                    "        for j in range(0, n - i - 1):\n"
                    "            if arr[j] > arr[j + 1]:\n"
                    "                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n"
                    "    return arr\n"
                ),
            },
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["summary"]["result"] == [1, 2, 5, 8, 9]
    assert body["summary"]["executed_user_code"] is True


def test_run_invalid_input():
    response = client.post(
        "/api/run",
        json={
            "algorithm_id": "bubble_sort",
            "input": {"array": []},
        },
    )
    assert response.status_code == 400
