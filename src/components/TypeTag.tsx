// 업무 유형 태그 (알약형). 색은 tokens.css의 --tag-* 변수만 써요.
export function TypeTag({ name, color, className = '' }: { name: string; color: string; className?: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[12px] leading-none ${className}`}
      style={{ background: `var(--tag-${color}-bg)`, color: `var(--tag-${color}-fg)` }}
    >
      {name}
    </span>
  )
}
