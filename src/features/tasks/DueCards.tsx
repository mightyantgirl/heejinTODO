import { daysUntil, todayKst } from '../../lib/date'
import type { Task } from './types'

// 끝내지 않은 업무 중 마감이 지났거나 오늘·내일인 개수를 한 줄로 보여줘요.
export function DueCards({ tasks }: { tasks: Task[] }) {
  const today = todayKst()
  let overdue = 0
  let dueToday = 0
  let tomorrow = 0
  for (const t of tasks) {
    if (t.status === 'done' || !t.due_date) continue
    const n = daysUntil(t.due_date, today)
    if (n < 0) overdue++
    else if (n === 0) dueToday++
    else if (n === 1) tomorrow++
  }

  const items = [
    { label: '지난 마감', count: overdue, alert: overdue > 0 },
    { label: '오늘 마감', count: dueToday, alert: false },
    { label: '내일 마감', count: tomorrow, alert: false },
  ]

  return (
    <p className="flex gap-4 px-4 text-[13px] text-sub">
      {items.map((c) => (
        <span key={c.label} className={c.alert ? 'text-overdue' : ''}>
          {c.label} <strong className={c.alert ? '' : 'text-text'}>{c.count}</strong>
        </span>
      ))}
    </p>
  )
}
