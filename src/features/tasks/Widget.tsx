import { useMemo, useState } from 'react'
import { useAuth } from '../../app/auth-context'
import { todayKst } from '../../lib/date'
import { useTaskTypes } from '../settings/useTaskTypes'
import { AddTaskInput } from './AddTaskInput'
import { DueCards } from './DueCards'
import { TaskDetail } from './TaskDetail'
import { TaskRow } from './TaskRow'
import type { TaskStatus } from './types'
import { useUpdateTask } from './useTaskMutations'
import { sortTasks, useTasks } from './useTasks'

const TABS: { key: string; label: string; statuses: TaskStatus[]; empty: string }[] = [
  { key: 'todo', label: '할 일', statuses: ['todo', 'doing'], empty: '할 일이 없어요' },
  { key: 'confirming', label: '컨펌 대기', statuses: ['confirming'], empty: '컨펌을 기다리는 업무가 없어요' },
  { key: 'confirmed', label: '반영할 것', statuses: ['confirmed'], empty: '반영할 업무가 없어요' },
]

const FRAME =
  'mx-auto my-8 flex h-[640px] max-h-[calc(100vh-4rem)] w-[360px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]'

export function Widget() {
  const { signOut } = useAuth()
  const tasksQuery = useTasks()
  const { data: types } = useTaskTypes()
  const update = useUpdateTask()
  const [tabKey, setTabKey] = useState('todo')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data])
  const typeById = useMemo(() => new Map(types?.map((t) => [t.id, t])), [types])
  const detailTask = selectedId ? tasks.find((t) => t.id === selectedId) : undefined
  const today = todayKst()
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0]
  const visible = sortTasks(tasks.filter((t) => tab.statuses.includes(t.status)))

  if (detailTask) {
    return (
      <main className={FRAME}>
        <TaskDetail key={detailTask.id} task={detailTask} types={types ?? []} onBack={() => setSelectedId(null)} />
      </main>
    )
  }

  return (
    <main className={FRAME}>
      <header className="flex items-center justify-between px-4 pb-3 pt-4">
        <h1 className="text-[17px] font-bold text-accent">내 업무</h1>
        <button type="button" onClick={() => void signOut()} className="text-[13px] text-sub underline">
          로그아웃하기
        </button>
      </header>

      <DueCards tasks={tasks} />

      <div role="tablist" className="mt-3 flex gap-1 border-b border-line px-4">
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
              className={`-mb-px flex h-10 items-center gap-1.5 border-b-2 px-2 text-[14px] transition-colors duration-[120ms] ${
                selected ? 'border-text font-semibold' : 'border-transparent text-sub'
              }`}
            >
              {t.label}
              <span
                className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[12px] leading-none ${
                  t.key === 'confirmed' && count > 0 ? 'bg-accent text-white' : 'bg-surface-sub text-sub'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {tasksQuery.isPending && <p className="p-4 text-sub">불러오는 중이에요</p>}
        {tasksQuery.isError && (
          <p role="alert" className="p-4 text-overdue">불러오지 못했어요. 새로고침해 주세요.</p>
        )}
        {tasksQuery.isSuccess && visible.length === 0 && <p className="p-4 text-sub">{tab.empty}</p>}
        <ul>
          {visible.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              type={task.type_id ? typeById.get(task.type_id) : undefined}
              today={today}
              onComplete={(id) => update.mutate({ id, patch: { status: 'done' } })}
              onOpen={setSelectedId}
            />
          ))}
        </ul>
      </div>

      <AddTaskInput />
    </main>
  )
}
