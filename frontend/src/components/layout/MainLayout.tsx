import React from 'react'
import { Sidebar } from './Sidebar'
import { TimelineWorkspace } from '../timeline/TimelineWorkspace'
import { PropertyPanel } from './PropertyPanel'
import './MainLayout.css'

export const MainLayout: React.FC = () => {
  return (
    <div className="main-layout">
      <Sidebar />
      <TimelineWorkspace />
      <PropertyPanel />
    </div>
  )
}

