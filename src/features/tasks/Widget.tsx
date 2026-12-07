import { useMemo, useState } from 'react'
import { useAuth } from '../../app/auth-context'
import { todayKst } from '../../lib/date'
import { useTaskTypes } from '../settings/useTaskTypes'
import { useSetViewMode, useUserSettings } from '../settings/useUserSettings'
import { AddTaskInput } from '../ai-input/AddTaskInput'
import { ListView } from './ListView'
import { SectionList } from './SectionList'
import { TaskDetail } from './TaskDetail'
import { useUpdateTask } from './useTaskMutations'
import { useTasks } from './useTasks'
import { ViewToggle } from './ViewToggle'

const FRAME =
  'mx-auto my-8 flex h-[640px] max-h-[calc(100vh-4rem)] w-[360px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]'

export function Widget({ onOpenBoard }: { onOpenBoard: () => void }) {
  const { signOut } = useAuth()
  const tasksQuery = useTasks()
  const settings = useUserSettings()
  const setViewMode = useSetViewMode()
  const { data: types } = useTaskTypes()
  const update = useUpdateTask()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data])
  const typeById = useMemo(() => new Map(types?.map((t) => [t.id, t])), [types])
  const detailTask = selectedId ? tasks.find((t) => t.id === selectedId) : undefined

  if (detailTask) {
    return (
      <main className={FRAME}>
        <TaskDetail key={detailTask.id} task={detailTask} types={types ?? []} onBack={() => setSelectedId(null)} />
      </main>
    )
  }

  const viewMode = settings.data?.view_mode ?? 'list'
  const viewProps = {
    tasks,
    typeById,
    today: todayKst(),
    onComplete: (id: string) => update.mutate({ id, patch: { status: 'done' } }),
    onOpen: setSelectedId,
  }

  return (
    <main className={FRAME}>
      <header className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
        <h1 className="text-[17px] font-bold text-accent">내 업무</h1>
        <ViewToggle value={viewMode} onChange={(v) => setViewMode.mutate(v)} />
        <button type="button" onClick={onOpenBoard} className="text-[13px] font-medium text-accent">
          보드
        </button>
        <button type="button" onClick={() => void signOut()} className="text-[13px] text-sub underline">
          로그아웃하기
        </button>
      </header>

      {(tasksQuery.isPending || settings.isPending) && <p className="p-4 text-sub">불러오는 중이에요</p>}
      {tasksQuery.isError && (
        <p role="alert" className="p-4 text-overdue">불러오지 못했어요. 새로고침해 주세요.</p>
      )}
      {tasksQuery.isSuccess && !settings.isPending && (viewMode === 'list' ? <ListView {...viewProps} /> : <SectionList {...viewProps} />)}

      <AddTaskInput />
    </main>
  )
}
