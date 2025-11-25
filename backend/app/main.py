"""FastAPI application entry point"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import projects, assets, timeline, combinations, render
from app.config import settings

app = FastAPI(
    title="FFmpeg Visual Tool API",
    version="0.1.0",
    description="基于 Python + FFmpeg 的可视化视频编辑工具 API",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(assets.router, prefix="/api/v1/assets", tags=["assets"])
app.include_router(timeline.router, prefix="/api/v1/timeline", tags=["timeline"])
app.include_router(combinations.router, prefix="/api/v1/combinations", tags=["combinations"])
app.include_router(render.router, prefix="/api/v1/render", tags=["render"])


@app.get("/")
async def root():
    return {"message": "FFmpeg Visual Tool API", "version": "0.1.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}

