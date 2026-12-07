import type { CSSProperties, ReactNode, Ref } from 'react'
import { Checkbox } from '../../../components/Checkbox'
import { PriorityBadge } from '../../../components/PriorityBadge'
import { formatDDay, isOverdue, waitingDays } from '../../../lib/date'
import type { TaskType } from '../../settings/useTaskTypes'
import type { Task } from '../types'

export type BoardCardProps = {
  task: Task
  type?: TaskType
  today: string
  onToggleDone: (task: Task) => void
  onOpen: (id: string) => void
  rootRef?: Ref<HTMLLIElement>
  style?: CSSProperties
  dimmed?: boolean
  handle?: ReactNode
}

export function BoardCard({ task, type, today, onToggleDone, onOpen, rootRef, style, dimmed, handle }: BoardCardProps) {
  const saving = task.id.startsWith('temp-')
  const overdue = task.due_date ? isOverdue(task.due_date, today) : false
  const waiting = task.status === 'confirming' ? waitingDays(task.status_changed_at, today) : 0

  return (
    <li
      ref={rootRef}
      style={style}
      className={`flex flex-col gap-2 rounded-card border border-line bg-surface p-3 ${dimmed ? 'opacity-40' : ''}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="pt-0.5">
          <Checkbox
            checked={task.status === 'done'}
            label={`${task.title} ${task.status === 'done' ? '완료 취소하기' : '완료하기'}`}
            disabled={saving}
            onChange={() => onToggleDone(task)}
          />
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => onOpen(task.id)}
          className="min-w-0 flex-1 text-left text-[14px] font-medium leading-snug"
        >
          {task.title}
        </button>
        {handle}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 pl-[30px]">
        <PriorityBadge priority={task.priority} />
        {type && (
          <span
            className="rounded-full px-2 py-0.5 text-[12px] leading-none"
            style={{ background: `var(--tag-${type.color}-bg)`, color: `var(--tag-${type.color}-fg)` }}
          >
            {type.name}
          </span>
        )}
        {task.due_date && (
          <span className={`text-[12px] font-medium ${overdue ? 'text-overdue' : 'text-sub'}`}>
            {formatDDay(task.due_date, today)}
          </span>
        )}
        {waiting >= 1 && (
          <span
            className={`rounded-[6px] px-1.5 py-0.5 text-[12px] font-medium leading-none ${
              waiting >= 3 ? 'bg-p2-bg text-p2' : 'bg-surface-sub text-sub'
            }`}
          >
            {waiting}일째 대기
          </span>
        )}
      </div>
    </li>
  )
}
