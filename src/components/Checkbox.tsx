type Props = {
  checked: boolean
  label: string
  disabled?: boolean
  onChange: () => void
}

export function Checkbox({ checked, label, disabled, onChange }: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-[120ms] disabled:opacity-50 ${
        checked ? 'border-accent bg-accent text-on-solid' : 'border-sub text-transparent hover:border-accent'
      }`}
    >
      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
