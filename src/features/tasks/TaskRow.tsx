import { Checkbox } from '../../components/Checkbox'
import { PriorityBadge } from '../../components/PriorityBadge'
import { TypeTag } from '../../components/TypeTag'
import { formatDDay, isOverdue, waitingDays } from '../../lib/date'
import type { TaskType } from '../settings/useTaskTypes'
import { StatusSelect } from './StatusSelect'
import type { Task, TaskStatus } from './types'

type Props = {
  task: Task
  type?: TaskType
  today: string
  onComplete: (id: string) => void
  onStatusChange: (id: string, status: TaskStatus) => void
  onOpen: (id: string) => void
}

export function TaskRow({ task, type, today, onComplete, onStatusChange, onOpen }: Props) {
  const saving = task.id.startsWith('temp-') // 아직 서버에 저장 중
  const done = task.status === 'done'
  const overdue = !done && task.due_date ? isOverdue(task.due_date, today) : false
  const waiting = task.status === 'confirming' ? waitingDays(task.status_changed_at, today) : null

  return (
    <li className="flex min-h-10 items-center gap-2.5 px-4 py-1">
      <Checkbox
        checked={done}
        label={done ? `${task.title} 할 일로 되돌리기` : `${task.title} 완료하기`}
        disabled={saving}
        onChange={() => onComplete(task.id)}
      />
      <PriorityBadge priority={task.priority} />
      {type && <TypeTag name={type.name} color={type.color} className="shrink-0" />}
      <button
        type="button"
        disabled={saving}
        onClick={() => onOpen(task.id)}
        className={`min-w-0 flex-1 truncate text-left text-[14px] ${done ? 'text-sub line-through' : ''}`}
      >
        {task.title}
      </button>

      {waiting !== null && waiting >= 1 && (
        <span
          className={`shrink-0 rounded-[6px] px-1.5 py-0.5 text-[12px] font-medium leading-none ${
            waiting >= 3 ? 'bg-p2-bg text-p2' : 'bg-surface-sub text-sub'
          }`}
        >
          {waiting}일째 대기
        </span>
      )}
      {task.due_date && (
        <span className={`shrink-0 text-[12px] font-medium ${overdue ? 'text-overdue' : 'text-sub'}`}>
          {formatDDay(task.due_date, today)}
        </span>
      )}
      <StatusSelect
        value={task.status}
        label={`${task.title} 단계 바꾸기`}
        disabled={saving}
        onChange={(status) => onStatusChange(task.id, status)}
      />
    </li>
  )
}
