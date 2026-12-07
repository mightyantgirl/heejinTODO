import type { ViewMode } from '../settings/useUserSettings'

const OPTIONS: { value: ViewMode; label: string; path: string }[] = [
  { value: 'list', label: '목록형', path: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01' },
  { value: 'sections', label: '섹션형', path: 'M5 4h14v6H5zM5 14h14v6H5z' },
]

export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div role="radiogroup" aria-label="보기 방식" className="flex rounded-input bg-surface-sub p-0.5">
      {OPTIONS.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            aria-label={`${o.label} 보기`}
            title={`${o.label} 보기`}
            className={`flex h-7 w-8 items-center justify-center rounded-[6px] border transition-colors duration-[120ms] ${
              selected ? 'border-line bg-surface' : 'border-transparent text-sub'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={o.path} />
            </svg>
          </button>
        )
      })}
    </div>
  )
}
