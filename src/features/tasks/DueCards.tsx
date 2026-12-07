import { daysUntil, todayKst } from '../../lib/date'
import type { Task } from './types'

// 끝내지 않은 업무 중 마감이 지났거나 오늘·내일인 개수를 보여줘요.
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

  const cards = [
    { label: '지난 마감', count: overdue, alert: overdue > 0 },
    { label: '오늘 마감', count: dueToday, alert: false },
    { label: '내일 마감', count: tomorrow, alert: false },
  ]

  return (
    <div className="grid grid-cols-3 gap-2 px-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-card border border-line px-3 py-2.5">
          <p className="text-[12px] text-sub">{c.label}</p>
          <p className={`mt-0.5 text-[20px] font-bold leading-tight ${c.alert ? 'text-overdue' : ''}`}>
            {c.count}
          </p>
        </div>
      ))}
    </div>
  )
}
