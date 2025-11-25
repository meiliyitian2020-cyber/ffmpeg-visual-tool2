import React from 'react'
import { useDrag } from 'react-dnd'
import './ModuleLibraryItem.css'

interface ModuleLibraryItemProps {
  moduleType: 'video' | 'image' | 'audio' | 'text'
  name: string
  icon?: string
}

export const ModuleLibraryItem: React.FC<ModuleLibraryItemProps> = ({
  moduleType,
  name,
  icon,
}) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'MODULE',
    item: { type: 'NEW_MODULE', moduleType, name },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }))

  return (
    <div
      ref={drag}
      className={`module-library-item ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      {icon && <span className="module-library-item-icon">{icon}</span>}
      <span className="module-library-item-name">{name}</span>
    </div>
  )
}

