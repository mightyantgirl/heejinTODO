import type { ViewMode } from '../settings/useUserSettings'

const OPTIONS: { value: ViewMode; label: string }[] = [
  { value: 'list', label: '목록형' },
  { value: 'sections', label: '섹션형' },
]

export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div role="radiogroup" aria-label="보기 방식" className="flex rounded-full bg-surface-sub p-0.5">
      {OPTIONS.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={`h-7 rounded-full border px-3 text-[13px] transition-colors duration-[120ms] ${
              selected ? 'border-line bg-surface font-semibold' : 'border-transparent text-sub'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
