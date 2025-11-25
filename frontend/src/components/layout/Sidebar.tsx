import React from 'react'
import { ModuleLibrary } from '../module-library/ModuleLibrary'
import './Sidebar.css'

interface SidebarProps {
  width?: number
}

export const Sidebar: React.FC<SidebarProps> = ({ width = 200 }) => {
  return (
    <div className="sidebar" style={{ width: `${width}px` }}>
      <ModuleLibrary />
    </div>
  )
}

