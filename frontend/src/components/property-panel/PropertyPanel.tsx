import React from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import { ModulePropertiesEditor } from './ModulePropertiesEditor'
import { AssetPoolEditor } from './AssetPoolEditor'
import './PropertyPanel.css'

export const PropertyPanel: React.FC = () => {
  const selectedModuleIds = useTimelineStore((state) => state.selection.moduleIds)
  const modules = useTimelineStore((state) => state.modules)

  // 获取第一个选中的模块（多选时显示第一个）
  const selectedModule = selectedModuleIds.length > 0
    ? modules.find((m) => m.id === selectedModuleIds[0])
    : null

  if (!selectedModule) {
    return (
      <div className="property-panel">
        <div className="property-panel-empty">
          <p>未选择模块</p>
          <p className="hint">点击时间线上的模块以编辑属性</p>
        </div>
      </div>
    )
  }

  return (
    <div className="property-panel">
      <div className="property-panel-header">
        <h3>{selectedModule.name}</h3>
        <span className="module-type-badge">{selectedModule.type}</span>
      </div>

      <div className="property-panel-content">
        <ModulePropertiesEditor module={selectedModule} />
        {/* 占位模块不显示素材池 */}
        {selectedModule.type !== 'placeholder' && (
          <AssetPoolEditor module={selectedModule} />
        )}
      </div>
    </div>
  )
}
