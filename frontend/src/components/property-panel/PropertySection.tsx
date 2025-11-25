import React from 'react'
import './PropertySection.css'

interface PropertySectionProps {
  title: string
  children: React.ReactNode
}

export const PropertySection: React.FC<PropertySectionProps> = ({ title, children }) => {
  return (
    <div className="property-section">
      <h4 className="property-section-title">{title}</h4>
      <div className="property-section-content">
        {children}
      </div>
    </div>
  )
}

