import React from 'react'
import { PropertyPanel as PropertyPanelComponent } from '../property-panel/PropertyPanel'
import './PropertyPanel.css'

interface PropertyPanelProps {
  width?: number
}

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ width = 300 }) => {
  return (
    <div className="property-panel-container" style={{ width: `${width}px` }}>
      <PropertyPanelComponent />
    </div>
  )
}

