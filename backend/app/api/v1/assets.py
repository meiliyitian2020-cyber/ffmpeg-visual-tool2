"""Assets API"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
from pydantic import BaseModel

router = APIRouter()


class AssetResponse(BaseModel):
    id: str
    name: str
    type: str
    file_path: str
    file_size: int
    # TODO: 添加其他字段

    class Config:
        from_attributes = True


@router.post("")
async def upload_asset(
    project_id: str,
    file: UploadFile = File(...),
):
    """上传素材"""
    # TODO: 实现上传素材逻辑
    return AssetResponse(
        id="asset-1",
        name=file.filename or "unknown",
        type="video",
        file_path="/uploads/asset-1",
        file_size=0,
    )


@router.get("", response_model=List[AssetResponse])
async def list_assets(project_id: str):
    """获取素材列表"""
    # TODO: 实现获取素材列表逻辑
    return []


@router.get("/{asset_id}", response_model=AssetResponse)
async def get_asset(project_id: str, asset_id: str):
    """获取素材详情"""
    # TODO: 实现获取素材详情逻辑
    raise HTTPException(status_code=404, detail="Asset not found")


@router.delete("/{asset_id}")
async def delete_asset(project_id: str, asset_id: str):
    """删除素材"""
    # TODO: 实现删除素材逻辑
    raise HTTPException(status_code=404, detail="Asset not found")

