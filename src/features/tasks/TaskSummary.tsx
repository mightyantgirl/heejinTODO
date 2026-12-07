import { LinkedText } from '../../components/LinkedText'
import { Checkbox } from '../../components/Checkbox'
import { PriorityBadge } from '../../components/PriorityBadge'
import { TypeTag } from '../../components/TypeTag'
import { formatDDay, formatKoreanDate } from '../../lib/date'
import type { TaskType } from '../settings/useTaskTypes'
import { STATUS_LABEL, type Task } from './types'

type Props = { task: Task; type?: TaskType; onToggleDone: () => void }

// 읽기 전용 정리 화면
export function TaskSummary({ task, type, onToggleDone }: Props) {
  const done = task.status === 'done'
  const rows = [
    { label: '상태', value: STATUS_LABEL[task.status] },
    { label: '시작일', value: task.start_date ? formatKoreanDate(task.start_date) : '없음' },
    {
      label: '마감일',
      value: task.due_date
        ? `${formatKoreanDate(task.due_date)}${done ? '' : ` · ${formatDDay(task.due_date)}`}`
        : '없음',
    },
  ]

  return (
    <>
      <div className="flex items-start gap-3">
        <div className="pt-1">
          <Checkbox checked={done} label={`${task.title} 완료하기`} onChange={onToggleDone} />
        </div>
        <h2 className="min-w-0 flex-1 break-words text-[18px] font-bold">{task.title}</h2>
      </div>

      <div className="flex items-center gap-2">
        <PriorityBadge priority={task.priority} />
        {type ? <TypeTag name={type.name} color={type.color} /> : <span className="text-[12px] text-sub">미분류</span>}
      </div>

      <dl className="flex flex-col gap-2 border-y border-line py-3">
        {rows.map((r) => (
          <div key={r.label} className="flex gap-3">
            <dt className="w-14 shrink-0 text-sub">{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>

      <p className={`whitespace-pre-wrap break-words ${task.memo ? '' : 'text-sub'}`}>{task.memo ? <LinkedText text={task.memo} /> : '메모가 없어요'}</p>
    </>
  )
}
