type Option<T> = { value: T; label: string }

type Props<T extends string | number> = {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

// 하나만 고르는 알약형 칩 묶음 (우선순위, 상태 등)
export function ChipGroup<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={`h-8 rounded-full border px-3 text-[13px] transition-colors duration-[120ms] ${
              selected
                ? 'border-accent bg-accent font-semibold text-on-solid'
                : 'border-line hover:bg-surface-sub'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
