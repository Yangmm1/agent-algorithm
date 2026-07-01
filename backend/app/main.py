from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from app.api import algorithms, run

app = FastAPI(title="Algorithm Learn API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(algorithms.router)
app.include_router(run.router)


@app.get("/", response_class=HTMLResponse)
def root() -> str:
    return """
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>算法学习 API</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 48px auto; padding: 0 16px; color: #1e293b; }
    h1 { font-size: 1.5rem; }
    p { line-height: 1.6; color: #475569; }
    a { color: #4f46e5; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0; }
    code { background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>这是后端 API 服务（端口 8000）</h1>
  <p>学习界面在前端，请打开：</p>
  <div class="box">
    <strong><a href="http://localhost:5173">http://localhost:5173</a></strong>
    <p style="margin: 8px 0 0">需先在另一个终端运行：<code>cd frontend</code> → <code>npm run dev</code></p>
  </div>
  <p>API 文档：<a href="/docs">/docs</a> · 健康检查：<a href="/health">/health</a></p>
</body>
</html>
"""


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
