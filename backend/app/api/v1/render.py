"""Render/Export API"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class ExportTaskResponse(BaseModel):
    task_id: str
    status: str
    # TODO: 添加其他字段


@router.post("/{project_id}/export")
async def create_export_task(project_id: str, options: dict):
    """创建导出任务"""
    # TODO: 实现创建导出任务逻辑
    return ExportTaskResponse(
        task_id="export-task-1",
        status="queued",
    )


@router.get("/export/{task_id}")
async def get_export_task(task_id: str):
    """获取导出任务状态"""
    # TODO: 实现获取导出任务状态逻辑
    raise HTTPException(status_code=404, detail="Task not found")

