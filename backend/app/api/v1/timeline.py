"""Timeline API"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter()


class TimelineStateResponse(BaseModel):
    project_id: str
    tracks: List[dict]
    modules: List[dict]
    current_time: float
    # TODO: 添加其他字段


@router.get("/{project_id}")
async def get_timeline(project_id: str):
    """获取时间线状态"""
    # TODO: 实现获取时间线状态逻辑
    return TimelineStateResponse(
        project_id=project_id,
        tracks=[],
        modules=[],
        current_time=0.0,
    )


@router.post("/{project_id}/actions")
async def apply_timeline_actions(project_id: str, actions: List[dict]):
    """应用时间线操作"""
    # TODO: 实现应用时间线操作逻辑
    return {"success": True, "version": 1}

