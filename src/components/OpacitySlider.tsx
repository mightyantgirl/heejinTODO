import { useState } from 'react'
import { applyOpacity, loadOpacity, MIN_OPACITY } from '../platform/opacity'

export function OpacitySlider() {
  const [value, setValue] = useState(loadOpacity)

  return (
    <input
      type="range"
      min={MIN_OPACITY}
      max={100}
      step={5}
      value={value}
      onChange={(e) => {
        const next = Number(e.target.value)
        setValue(next)
        applyOpacity(next)
      }}
      aria-label="위젯 투명도"
      title={`투명도 ${value}%`}
      className="opacity-slider ml-3 w-[53px]"
    />
  )
}
