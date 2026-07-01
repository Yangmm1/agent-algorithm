from fastapi import APIRouter, HTTPException

from app.schemas.algorithm import AlgorithmMeta
from app.services.algorithm_catalog import get_algorithm, load_all_algorithms

router = APIRouter(prefix="/api/algorithms", tags=["algorithms"])


@router.get("", response_model=list[AlgorithmMeta])
def list_algorithms() -> list[AlgorithmMeta]:
    return load_all_algorithms()


@router.get("/{algorithm_id}", response_model=AlgorithmMeta)
def get_algorithm_detail(algorithm_id: str) -> AlgorithmMeta:
    algorithm = get_algorithm(algorithm_id)
    if algorithm is None:
        raise HTTPException(status_code=404, detail=f"算法不存在: {algorithm_id}")
    return algorithm
