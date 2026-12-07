import type { Priority } from '../features/tasks/types'

// 우선순위 색은 강조 색과 상관없이 고정이에요.
const STYLE: Record<Priority, string> = {
  1: 'bg-p1-bg text-p1',
  2: 'bg-p2-bg text-p2',
  3: 'bg-surface-sub text-sub',
  4: 'border border-line text-sub',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`rounded-[6px] px-1.5 py-0.5 text-[12px] font-semibold leading-none ${STYLE[priority]}`}>
      P{priority}
    </span>
  )
}
