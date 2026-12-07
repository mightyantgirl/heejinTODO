import { ACCENTS, type AccentKey } from '../../lib/appearance'

// 강조 색 고르기. 색 동그라미는 tokens.css의 --accent-* 변수를 그대로 써요.
export function AccentPicker({ value, onChange }: { value: AccentKey; onChange: (k: AccentKey) => void }) {
  return (
    <div role="radiogroup" aria-label="강조 색" className="flex flex-wrap gap-3">
      {ACCENTS.map((a) => {
        const selected = a.key === value
        return (
          <button
            key={a.key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={a.label}
            title={a.label}
            onClick={() => onChange(a.key)}
            className="grid size-9 place-items-center rounded-full text-white transition-opacity duration-[120ms] hover:opacity-85"
            style={{ background: `var(--accent-${a.key})` }}
          >
            {selected && (
              <svg viewBox="0 0 12 12" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )
      })}
    </div>
  )
}
