import { useState } from 'react'
import { DueCards } from './DueCards'
import { TaskRow } from './TaskRow'
import type { TaskStatus } from './types'
import { sortTasks } from './useTasks'
import type { ViewProps } from './viewTypes'

const TABS: { key: string; label: string; statuses: TaskStatus[]; empty: string }[] = [
  { key: 'todo', label: '할 일', statuses: ['todo', 'doing'], empty: '할 일이 없어요' },
  { key: 'confirming', label: '컨펌 대기', statuses: ['confirming'], empty: '컨펌을 기다리는 업무가 없어요' },
  { key: 'confirmed', label: '반영할 것', statuses: ['confirmed'], empty: '반영할 업무가 없어요' },
  { key: 'done', label: '완료', statuses: ['done'], empty: '최근 7일 동안 완료한 업무가 없어요' },
]

export function ListView({ tasks, typeById, today, onComplete, onOpen }: ViewProps) {
  const [tabKey, setTabKey] = useState('todo')
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0]
  const matched = tasks.filter((t) => tab.statuses.includes(t.status))
  // 완료 탭은 최근에 끝낸 순서 (방금 체크해서 done_at이 아직 없으면 맨 위)
  const visible =
    tab.key === 'done'
      ? matched.sort((a, b) => (b.done_at ?? '9999').localeCompare(a.done_at ?? '9999'))
      : sortTasks(matched)

  return (
    <>
      <DueCards tasks={tasks} />

      <div role="tablist" className="mt-3 flex border-b border-line px-2">
        {TABS.map((t) => {
          const count = tasks.filter((x) => t.statuses.includes(x.status)).length
          const selected = t.key === tab.key
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTabKey(t.key)}
              className={`-mb-px flex h-10 items-center gap-1 whitespace-nowrap border-b-2 px-1.5 text-[14px] transition-colors duration-[120ms] ${
                selected ? 'border-text font-semibold' : 'border-transparent text-sub'
              }`}
            >
              {t.label}
              <span
                className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[12px] leading-none ${
                  t.key === 'confirmed' && count > 0 ? 'bg-accent text-on-solid' : 'bg-surface-sub text-sub'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {visible.length === 0 && <p className="p-4 text-sub">{tab.empty}</p>}
        <ul>
          {visible.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              type={task.type_id ? typeById.get(task.type_id) : undefined}
              today={today}
              onComplete={onComplete}
              onOpen={onOpen}
            />
          ))}
        </ul>
      </div>
    </>
  )
}
