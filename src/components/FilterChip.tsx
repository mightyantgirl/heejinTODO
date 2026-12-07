// 켜고 끄는 알약형 칩 (여러 개를 함께 고를 수 있는 필터용)
export function FilterChip({ label, active, onToggle }: { label: string; active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={`h-8 rounded-full border px-3 text-[13px] transition-colors duration-[120ms] ${
        active ? 'border-accent bg-accent font-semibold text-on-solid' : 'border-line hover:bg-surface-sub'
      }`}
    >
      {label}
    </button>
  )
}
