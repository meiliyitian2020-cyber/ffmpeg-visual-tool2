import React, { useState } from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import type { Module } from '@/types/timeline'
import './AssetPoolPlaceholder.css' // 复用现有样式，稍后可能需要调整

interface AssetPoolEditorProps {
    module: Module
}

export const AssetPoolEditor: React.FC<AssetPoolEditorProps> = ({ module }) => {
    const addAssetToModule = useTimelineStore((state) => state.addAssetToModule)
    const removeAssetFromModule = useTimelineStore((state) => state.removeAssetFromModule)
    const updateModuleSelectMode = useTimelineStore((state) => state.updateModuleSelectMode)

    const assets = module.assets || []
    const selectMode = module.select_mode || 'random'

    const handleAddAsset = () => {
        const asset = prompt('请输入素材内容 (字符串):')
        if (asset && asset.trim()) {
            addAssetToModule(module.id, asset.trim())
        }
    }

    const handleRemoveAsset = (index: number) => {
        if (window.confirm('确定要删除该素材吗？')) {
            removeAssetFromModule(module.id, index)
        }
    }

    const handleModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateModuleSelectMode(module.id, e.target.value as 'random' | 'sequential')
    }

    return (
        <div className="asset-pool-placeholder">
            <div className="asset-pool-header">
                <h4>素材池 ({assets.length})</h4>
                <button
                    className="asset-pool-add-button"
                    onClick={handleAddAsset}
                    type="button"
                >
                    + 添加
                </button>
            </div>

            <div className="asset-pool-controls" style={{ marginBottom: '12px', padding: '0 4px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', marginRight: '8px' }}>
                    选择策略:
                </label>
                <select
                    value={selectMode}
                    onChange={handleModeChange}
                    style={{
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        padding: '2px 4px',
                        fontSize: '12px'
                    }}
                >
                    <option value="random">随机 (Random)</option>
                    <option value="sequential">顺序 (Sequential)</option>
                </select>
            </div>

            <div className="asset-pool-content">
                {assets.length === 0 ? (
                    <div className="asset-pool-empty" style={{ borderColor: 'var(--color-error)' }}>
                        <p style={{ color: 'var(--color-error)' }}>⚠️ 素材池为空</p>
                        <p className="hint">请添加至少一个素材，否则无法生成</p>
                    </div>
                ) : (
                    <ul className="asset-pool-list">
                        {assets.map((asset, index) => (
                            <li key={index} className="asset-pool-item">
                                <span className="asset-pool-path" title={asset}>{asset}</span>
                                <button
                                    className="asset-pool-remove-button"
                                    onClick={() => handleRemoveAsset(index)}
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
