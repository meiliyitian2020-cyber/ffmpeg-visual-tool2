"""Combinations API"""

from fastapi import APIRouter, HTTPException
from typing import List
from pydantic import BaseModel

router = APIRouter()


class CombinationResponse(BaseModel):
    id: str
    name: str
    # TODO: 添加其他字段

    class Config:
        from_attributes = True


@router.post("/{project_id}/generate")
async def generate_combinations(project_id: str):
    """生成组合"""
    # TODO: 实现生成组合逻辑
    return {"task_id": "task-1", "status": "generating"}


@router.get("/{project_id}", response_model=List[CombinationResponse])
async def list_combinations(project_id: str):
    """获取组合列表"""
    # TODO: 实现获取组合列表逻辑
    return []

