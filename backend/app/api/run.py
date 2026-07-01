from fastapi import APIRouter, HTTPException

from app.algorithms.registry import get_generator, run_algorithm
from app.schemas.run import RunRequest, RunResponse
from app.services.algorithm_catalog import get_algorithm

router = APIRouter(prefix="/api", tags=["run"])


@router.post("/run", response_model=RunResponse)
def run(req: RunRequest) -> RunResponse:
    if get_algorithm(req.algorithm_id) is None:
        raise HTTPException(status_code=404, detail=f"算法不存在: {req.algorithm_id}")

    if get_generator(req.algorithm_id) is None:
        raise HTTPException(
            status_code=500,
            detail=f"算法 {req.algorithm_id} 尚未实现 Generator",
        )

    try:
        steps, summary = run_algorithm(req.algorithm_id, req.input, req.options)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"运行失败: {exc}") from exc

    return RunResponse(
        algorithm_id=req.algorithm_id,
        input=req.input,
        steps=steps,
        summary=summary,
    )
