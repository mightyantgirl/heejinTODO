import { useState } from 'react'
import { DueCards } from './DueCards'
import { TaskRow } from './TaskRow'
import { STATUS_LABEL, TASK_STATUSES, type TaskStatus } from './types'
import { sortTasks } from './useTasks'
import type { ViewProps } from './viewTypes'

// 탭은 보드의 열과 같은 5단계예요
const EMPTY: Record<TaskStatus, string> = {
  todo: '할 일이 없어요',
  doing: '진행중인 업무가 없어요',
  confirming: '컨펌을 기다리는 업무가 없어요',
  confirmed: '반영할 업무가 없어요',
  done: '최근 7일 동안 완료한 업무가 없어요',
}

export function ListView({ tasks, typeById, today, onComplete, onStatusChange, onOpen }: ViewProps) {
  const [tab, setTab] = useState<TaskStatus>('todo')
  const matched = tasks.filter((t) => t.status === tab)
  // 완료 탭은 최근에 끝낸 순서 (방금 체크해서 done_at이 아직 없으면 맨 위)
  const visible =
    tab === 'done'
      ? matched.sort((a, b) => (b.done_at ?? '9999').localeCompare(a.done_at ?? '9999'))
      : sortTasks(matched)

  return (
    <>
      <DueCards tasks={tasks} />

      <div role="tablist" className="mt-3 flex justify-between border-b border-line px-2">
        {TASK_STATUSES.map((status) => {
          const count = tasks.filter((x) => x.status === status).length
          const selected = status === tab
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(status)}
              className={`-mb-px flex h-10 items-center gap-0.5 whitespace-nowrap border-b-2 px-0.5 text-[13px] transition-colors duration-[120ms] ${
                selected ? 'border-text font-semibold' : 'border-transparent text-sub'
              }`}
            >
              {STATUS_LABEL[status]}
              <span
                className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[12px] leading-none ${
                  status === 'confirmed' && count > 0 ? 'bg-accent text-on-solid' : 'bg-surface-sub text-sub'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {visible.length === 0 && <p className="p-4 text-sub">{EMPTY[tab]}</p>}
        <ul>
          {visible.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              type={task.type_id ? typeById.get(task.type_id) : undefined}
              today={today}
              onComplete={onComplete}
              onStatusChange={onStatusChange}
              onOpen={onOpen}
            />
          ))}
        </ul>
      </div>
    </>
  )
}
