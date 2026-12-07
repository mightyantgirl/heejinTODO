// 로딩 표시는 점 3개 (바운스 없이 투명도만 바뀌어요)
export function LoadingDots({ label }: { label: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-1.5">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-pulse rounded-full bg-accent" style={{ animationDelay: `${i * 200}ms` }} />
        ))}
      </span>
      <span className="text-[14px] text-sub">{label}</span>
    </span>
  )
}
