import React, { useState } from 'react'
import type { Module } from '@/types/timeline'
import './AssetPoolPlaceholder.css'

interface AssetPoolPlaceholderProps {
  module: Module
}

export const AssetPoolPlaceholder: React.FC<AssetPoolPlaceholderProps> = ({ module }) => {
  const [assetPaths, setAssetPaths] = useState<string[]>([])

  const handleAddPath = () => {
    // 占位：显示提示，不实际添加
    const path = prompt('请输入素材路径（占位功能）:')
    if (path) {
      setAssetPaths([...assetPaths, path])
    }
  }

  const handleRemovePath = (index: number) => {
    setAssetPaths(assetPaths.filter((_, i) => i !== index))
  }

  return (
    <div className="asset-pool-placeholder">
      <div className="asset-pool-header">
        <h4>素材池</h4>
        <button
          className="asset-pool-add-button"
          onClick={handleAddPath}
          type="button"
        >
          + 添加路径
        </button>
      </div>
      
      <div className="asset-pool-content">
        {assetPaths.length === 0 ? (
          <div className="asset-pool-empty">
            <p>暂无素材</p>
            <p className="hint">点击"添加路径"按钮添加素材（占位功能）</p>
          </div>
        ) : (
          <ul className="asset-pool-list">
            {assetPaths.map((path, index) => (
              <li key={index} className="asset-pool-item">
                <span className="asset-pool-path">{path}</span>
                <button
                  className="asset-pool-remove-button"
                  onClick={() => handleRemovePath(index)}
                  type="button"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

