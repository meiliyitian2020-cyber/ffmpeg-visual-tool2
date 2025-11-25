import React, { useState, useCallback } from 'react'
import './PropertyField.css'

interface PropertyFieldProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  hint?: string
  disabled?: boolean
  onChange: (value: number) => void
}

export const PropertyField: React.FC<PropertyFieldProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  hint,
  disabled = false,
  onChange,
}) => {
  const [localValue, setLocalValue] = useState(value.toString())

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    // 仅更新本地状态，不触发 onChange
    setLocalValue(newValue)
  }, [])

  const handleBlur = useCallback(() => {
    // 失焦时确保值有效并提交更改
    const numValue = parseFloat(localValue)
    if (isNaN(numValue)) {
      // 无效值：恢复原值
      setLocalValue(value.toString())
    } else {
      // 有效值：应用范围限制
      let clampedValue = numValue
      if (min !== undefined && clampedValue < min) clampedValue = min
      if (max !== undefined && clampedValue > max) clampedValue = max
      setLocalValue(clampedValue.toString())

      // 只有在值真的改变时才触发 onChange
      if (clampedValue !== value) {
        onChange(clampedValue)
      }
    }
  }, [localValue, value, min, max, onChange])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // 按回车键时也提交更改
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }, [])

  // 同步外部值变化
  React.useEffect(() => {
    setLocalValue(value.toString())
  }, [value])

  return (
    <div className="property-field">
      <label className="property-field-label">
        <span>{label}</span>
        {hint && <span className="property-field-hint" title={hint}>ℹ️</span>}
      </label>
      <div className="property-field-input-group">
        <input
          type="number"
          className="property-field-input"
          value={localValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
        {unit && <span className="property-field-unit">{unit}</span>}
      </div>
    </div>
  )
}

