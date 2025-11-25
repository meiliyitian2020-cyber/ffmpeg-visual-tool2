import React from 'react'
import type { Module } from '@/types/timeline'
import './ModuleItemContent.css'

interface ModuleItemContentProps {
  module: Module
}

export const ModuleItemContent: React.FC<ModuleItemContentProps> = ({ module }) => {
  return (
    <div className="module-item-content">
      <span className="module-name">{module.name || '未命名模块'}</span>
    </div>
  )
}

