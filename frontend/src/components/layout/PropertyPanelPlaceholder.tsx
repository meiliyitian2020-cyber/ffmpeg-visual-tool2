import React from 'react'
import './PropertyPanelPlaceholder.css'

interface PropertyPanelPlaceholderProps {
  message?: string
}

export const PropertyPanelPlaceholder: React.FC<PropertyPanelPlaceholderProps> = ({
  message = '参数面板（占位）'
}) => {
  return (
    <div className="property-panel-placeholder">
      <p>{message}</p>
    </div>
  )
}

