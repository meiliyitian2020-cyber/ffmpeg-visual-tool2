import React from 'react'
import { ModuleLibraryItem } from './ModuleLibraryItem'
import './ModuleLibrary.css'

const MODULE_TYPES = [
  { type: 'video', name: '视频模块', icon: '🎬' },
  { type: 'image', name: '图片模块', icon: '🖼️' },
  { type: 'audio', name: '音频模块', icon: '🎵' },
  { type: 'text', name: '文本模块', icon: '📝' },
  { type: 'placeholder', name: '占位模块', icon: '⚡' },
] as const

export const ModuleLibrary: React.FC = () => {
  return (
    <div className="module-library">
      <h3 className="module-library-title">模块库</h3>
      <div className="module-library-list">
        {MODULE_TYPES.map((item) => (
          <ModuleLibraryItem
            key={item.type}
            moduleType={item.type}
            name={item.name}
            icon={item.icon}
          />
        ))}
      </div>
    </div>
  )
}

