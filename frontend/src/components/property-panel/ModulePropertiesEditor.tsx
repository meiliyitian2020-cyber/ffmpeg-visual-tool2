import React, { useCallback, useState, useEffect } from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import { useDebugStore } from '@/store/debugStore'
import type { Module } from '@/types/timeline'
import { PropertyField } from './PropertyField'
import { PropertySection } from './PropertySection'
import './ModulePropertiesEditor.css'

interface ScaleControlProps {
  scale: { x: number; y: number }
  onChange: (scale: { x: number; y: number }) => void
}

const ScaleControl: React.FC<ScaleControlProps> = ({ scale, onChange }) => {
  const [isLinked, setIsLinked] = useState(true)

  const handleScaleChange = (axis: 'x' | 'y', value: number) => {
    // 转换为实际缩放值 (百分比 -> 小数)
    const newScaleValue = value / 100

    useDebugStore.getState().addLog('Scale Change Input', { axis, value, newScaleValue, isLinked, currentScale: scale })

    if (isLinked) {
      // 等比例缩放逻辑
      if (axis === 'x') {
        // 避免除以0
        const ratio = scale.x === 0 ? 1 : scale.y / scale.x
        const newY = newScaleValue * ratio
        useDebugStore.getState().addLog('Linked Scale X->Y', { ratio, newY })
        onChange({ x: newScaleValue, y: newY })
      } else {
        const ratio = scale.y === 0 ? 1 : scale.x / scale.y
        const newX = newScaleValue * ratio
        useDebugStore.getState().addLog('Linked Scale Y->X', { ratio, newX })
        onChange({ x: newX, y: newScaleValue })
      }
    } else {
      onChange({
        x: axis === 'x' ? newScaleValue : scale.x,
        y: axis === 'y' ? newScaleValue : scale.y
      })
    }
  }

  return (
    <div className="scale-control-group">
      <div className="scale-inputs-vertical">
        <PropertyField
          label="缩放 X"
          value={Math.round(scale.x * 100)}
          step={1}
          unit="%"
          onChange={(val) => handleScaleChange('x', val)}
        />

        <div className="scale-link-container">
          <button
            className={`link-button ${isLinked ? 'active' : ''}`}
            onClick={() => setIsLinked(!isLinked)}
            title={isLinked ? "取消关联" : "关联缩放"}
            type="button"
          >
            {isLinked ? '🔗' : '🔓'}
          </button>
          <span className="scale-link-label" onClick={() => setIsLinked(!isLinked)}>
            {isLinked ? '已关联' : '未关联'}
          </span>
        </div>

        <PropertyField
          label="缩放 Y"
          value={Math.round(scale.y * 100)}
          step={1}
          unit="%"
          onChange={(val) => handleScaleChange('y', val)}
        />
      </div>
    </div>
  )
}

interface AlignmentControlProps {
  module: Module
  onAlignmentChange: (alignment: { targetTrackId: string; targetModuleIds: string[] } | undefined) => void
}

const AlignmentControl: React.FC<AlignmentControlProps> = ({ module, onAlignmentChange }) => {
  const tracks = useTimelineStore((state) => state.tracks)
  const modules = useTimelineStore((state) => state.modules)

  const [selectedTrackId, setSelectedTrackId] = useState<string>(module.properties.alignment?.targetTrackId || '')
  const [selectedModuleIds, setSelectedModuleIds] = useState<Set<string>>(
    new Set(module.properties.alignment?.targetModuleIds || [])
  )

  // 同步状态：当切换模块时，更新本地状态
  React.useEffect(() => {
    setSelectedTrackId(module.properties.alignment?.targetTrackId || '')
    setSelectedModuleIds(new Set(module.properties.alignment?.targetModuleIds || []))
  }, [module.id, module.properties.alignment])

  // 获取选中轨道的模块列表
  const trackModules = React.useMemo(() => {
    if (!selectedTrackId) return []
    return modules
      .filter(m => m.trackId === selectedTrackId && m.id !== module.id)
      .sort((a, b) => {
        // 简单排序，实际应该按位置排序
        return modules.indexOf(a) - modules.indexOf(b)
      })
  }, [selectedTrackId, modules, module.id])

  // 处理轨道选择
  const handleTrackChange = (trackId: string) => {
    setSelectedTrackId(trackId)
    setSelectedModuleIds(new Set())
    if (!trackId) {
      onAlignmentChange(undefined)
    }
  }

  // 处理模块选择（支持多选，但必须连续）
  const handleModuleToggle = (moduleId: string) => {
    const newSelectedIds = new Set(selectedModuleIds)

    if (newSelectedIds.has(moduleId)) {
      newSelectedIds.delete(moduleId)
    } else {
      newSelectedIds.add(moduleId)
    }

    // 验证连续性
    const selectedIndices = Array.from(newSelectedIds)
      .map(id => trackModules.findIndex(m => m.id === id))
      .filter(idx => idx !== -1)
      .sort((a, b) => a - b)

    if (selectedIndices.length > 1) {
      const isContiguous = selectedIndices.every((idx, i) =>
        i === 0 || idx === selectedIndices[i - 1] + 1
      )

      if (!isContiguous) {
        alert('选择的模块必须是连续的！')
        return
      }
    }

    setSelectedModuleIds(newSelectedIds)

    if (newSelectedIds.size > 0 && selectedTrackId) {
      onAlignmentChange({
        targetTrackId: selectedTrackId,
        targetModuleIds: Array.from(newSelectedIds)
      })
    } else {
      onAlignmentChange(undefined)
    }
  }

  // 清除对齐
  const handleClearAlignment = () => {
    setSelectedTrackId('')
    setSelectedModuleIds(new Set())
    onAlignmentChange(undefined)
  }

  return (
    <div className="alignment-control">
      <div className="alignment-track-selector">
        <label>目标轨道:</label>
        <select
          value={selectedTrackId}
          onChange={(e) => handleTrackChange(e.target.value)}
          style={{ width: '100%', padding: '4px', marginTop: '4px' }}
        >
          <option value="">未选择</option>
          {tracks
            .filter(t => t.id !== module.trackId)
            .map(track => (
              <option key={track.id} value={track.id}>
                {track.name}
              </option>
            ))}
        </select>
      </div>

      {selectedTrackId && trackModules.length > 0 && (
        <div className="alignment-module-selector" style={{ marginTop: '8px' }}>
          <label>目标模块 (可多选，必须连续):</label>
          <div style={{ maxHeight: '150px', overflowY: 'auto', marginTop: '4px', border: '1px solid #ccc', padding: '4px' }}>
            {trackModules.map(m => (
              <div key={m.id} style={{ padding: '2px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedModuleIds.has(m.id)}
                    onChange={() => handleModuleToggle(m.id)}
                    style={{ marginRight: '6px' }}
                  />
                  <span>{m.name}</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {module.properties.alignment && (
        <button
          onClick={handleClearAlignment}
          style={{ marginTop: '8px', padding: '4px 8px', width: '100%' }}
        >
          清除对齐
        </button>
      )}

      {selectedModuleIds.size > 0 && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
          已选择 {selectedModuleIds.size} 个模块
        </div>
      )}
    </div>
  )
}

interface ModulePropertiesEditorProps {
  module: Module
}

export const ModulePropertiesEditor: React.FC<ModulePropertiesEditorProps> = ({ module }) => {
  const updateModuleProperty = useTimelineStore((state) => state.updateModuleProperty)
  const tracks = useTimelineStore((state) => state.tracks)
  const properties = module.properties

  // 获取当前模块所在的轨道类型
  const currentTrack = tracks.find(t => t.id === module.trackId)
  const isOnAudioTrack = currentTrack?.type === 'audio'

  const handlePropertyChange = useCallback((
    propertyPath: string,
    value: number | string | { x?: number; y?: number } | { targetTrackId: string; targetModuleIds: string[] } | undefined
  ) => {
    // 修正：updateModuleProperty 直接操作 properties 对象，不需要前缀
    const fullPath = propertyPath

    useDebugStore.getState().addLog('Property Change', { propertyPath, fullPath, value })

    // 更新模块属性
    updateModuleProperty(module.id, fullPath, value)
  }, [module.id, updateModuleProperty])

  return (
    <div className="module-properties-editor">
      {/* 占位模块只显示对齐设置 */}
      {module.type === 'placeholder' ? (
        <>
          <PropertySection title="对齐设置">
            <AlignmentControl
              module={module}
              onAlignmentChange={(alignment) => handlePropertyChange('alignment', alignment)}
            />
          </PropertySection>
        </>
      ) : (
        <>
          {/* 通用属性 - 仅在非音频轨道显示视频相关参数 */}
          {!isOnAudioTrack && (
            <PropertySection title="通用属性">
              <PropertyField
                label="不透明度"
                value={Math.round(properties.opacity * 100)}
                min={0}
                max={100}
                step={1}
                unit="%"
                onChange={(value) => handlePropertyChange('opacity', value / 100)}
              />

              {/* 位置 - 分行显示 */}
              <PropertyField
                label="位置 X"
                value={properties.position.x}
                onChange={(value) => handlePropertyChange('position', { x: value, y: properties.position.y })}
              />
              <PropertyField
                label="位置 Y"
                value={properties.position.y}
                onChange={(value) => handlePropertyChange('position', { x: properties.position.x, y: value })}
              />

              {/* 缩放 - 关联控制 */}
              <ScaleControl
                scale={properties.scale}
                onChange={(newScale) => {
                  // 直接更新整个 scale 对象
                  handlePropertyChange('scale', newScale)
                }}
              />

              <PropertyField
                label="旋转"
                value={properties.rotation}
                min={-360}
                max={360}
                step={1}
                unit="°"
                onChange={(value) => handlePropertyChange('rotation', value)}
              />
            </PropertySection>
          )}

          {/* 音量控制 - 仅显示在 audio 和 video 模块 */}
          {(module.type === 'audio' || module.type === 'video') && (
            <PropertySection title="音量">
              <PropertyField
                label="音量"
                value={properties.volume || 0}
                min={-60}
                max={20}
                step={1}
                unit="dB"
                onChange={(value) => handlePropertyChange('volume', value)}
              />
            </PropertySection>
          )}

          {/* 遮罩设置 (仅视频和图片，且不在音频轨道) */}
          {!isOnAudioTrack && (module.type === 'video' || module.type === 'image') && (
            <PropertySection title="遮罩 (Luma Matte)">
              <PropertyField
                label="遮罩路径"
                value={properties.mask || ''}
                onChange={(val) => handlePropertyChange('mask', val)}
                type="text"
              />
            </PropertySection>
          )}

          {/* 时长属性 */}
          <PropertySection title="时长">
            <PropertyField
              label="时间轴时长"
              value={properties.timelineDuration}
              min={0.1}
              max={3600}
              step={0.1}
              unit="秒"
              onChange={(value) => handlePropertyChange('timelineDuration', value)}
              hint={module.properties.alignment ? "已对齐，时长由目标模块决定" : "修改此值不会改变模块的视觉宽度"}
              disabled={!!module.properties.alignment}
            />
          </PropertySection>

          {/* Fade 参数（根据模块类型显示，且不在音频轨道） */}
          {!isOnAudioTrack && (module.type === 'video' || module.type === 'image') && (
            <PropertySection title="淡入淡出">
              <PropertyField
                label="淡入时长"
                value={properties.fadeIn ?? 0}
                min={0}
                max={properties.timelineDuration}
                step={0.1}
                unit="秒"
                onChange={(value) => handlePropertyChange('fadeIn', value)}
              />
              <PropertyField
                label="淡出时长"
                value={properties.fadeOut ?? 0}
                min={0}
                max={properties.timelineDuration}
                step={0.1}
                unit="秒"
                onChange={(value) => handlePropertyChange('fadeOut', value)}
              />
            </PropertySection>
          )}

          {module.type === 'audio' && (
            <PropertySection title="音频淡入淡出">
              <PropertyField
                label="音频淡入"
                value={properties.audioFadeIn ?? 0}
                min={0}
                max={properties.timelineDuration}
                step={0.1}
                unit="秒"
                onChange={(value) => handlePropertyChange('audioFadeIn', value)}
              />
              <PropertyField
                label="音频淡出"
                value={properties.audioFadeOut ?? 0}
                min={0}
                max={properties.timelineDuration}
                step={0.1}
                unit="秒"
                onChange={(value) => handlePropertyChange('audioFadeOut', value)}
              />
            </PropertySection>
          )}

          {/* 对齐设置 */}
          <PropertySection title="对齐设置">
            <AlignmentControl
              module={module}
              onAlignmentChange={(alignment) => handlePropertyChange('alignment', alignment)}
            />
          </PropertySection>
        </>
      )}
    </div>
  )
}
