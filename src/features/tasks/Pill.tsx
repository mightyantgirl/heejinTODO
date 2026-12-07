import { isOverdue, todayKst } from '../../lib/date'
import { useTasks } from './useTasks'

// 최소화 알약: 남은 할 일 개수와 지난 마감 개수. 누르면 위젯이 펼쳐져요.
export function Pill({ onExpand }: { onExpand: () => void }) {
  const { data, isPending, isError } = useTasks()

  const today = todayKst()
  const remaining = data?.filter((t) => t.status !== 'done') ?? []
  const overdue = remaining.filter((t) => t.due_date && isOverdue(t.due_date, today)).length

  const text = isPending ? '불러오는 중이에요' : isError ? '불러오지 못했어요' : `남은 할 일 ${remaining.length}개`

  return (
    <div data-tauri-drag-region className="flex h-24 items-center justify-center">
    <button
      type="button"
      onClick={onExpand}
      aria-label={`${text}${overdue > 0 ? `, 지난 마감 ${overdue}개` : ''}. 눌러서 위젯 펼치기`}
      className="flex h-12 w-fit items-center gap-2.5 rounded-full border border-line bg-surface px-5 text-[14px] font-semibold shadow-[0_8px_32px_rgba(25,31,40,0.12)] transition-colors duration-[120ms] hover:bg-surface-sub"
    >
      <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
      {text}
      {overdue > 0 && (
        <span className="rounded-full bg-p1-bg px-2 py-0.5 text-[12px] font-semibold leading-none text-p1">
          지난 마감 {overdue}
        </span>
      )}
    </button>
    </div>
  )
}
