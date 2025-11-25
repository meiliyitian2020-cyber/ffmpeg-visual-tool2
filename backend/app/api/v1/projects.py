"""Projects API"""

from fastapi import APIRouter, HTTPException
from typing import List
from pydantic import BaseModel

router = APIRouter()


class ProjectCreate(BaseModel):
    name: str
    description: str | None = None


class ProjectResponse(BaseModel):
    id: str
    name: str
    description: str | None = None
    # TODO: 添加其他字段

    class Config:
        from_attributes = True


@router.post("", response_model=ProjectResponse)
async def create_project(project: ProjectCreate):
    """创建项目"""
    # TODO: 实现创建项目逻辑
    return ProjectResponse(
        id="project-1",
        name=project.name,
        description=project.description,
    )


@router.get("", response_model=List[ProjectResponse])
async def list_projects():
    """获取项目列表"""
    # TODO: 实现获取项目列表逻辑
    return []


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str):
    """获取项目详情"""
    # TODO: 实现获取项目详情逻辑
    raise HTTPException(status_code=404, detail="Project not found")


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(project_id: str, project: ProjectCreate):
    """更新项目"""
    # TODO: 实现更新项目逻辑
    raise HTTPException(status_code=404, detail="Project not found")


@router.delete("/{project_id}")
async def delete_project(project_id: str):
    """删除项目"""
    # TODO: 实现删除项目逻辑
    raise HTTPException(status_code=404, detail="Project not found")

