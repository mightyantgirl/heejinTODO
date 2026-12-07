import { useMemo, useState } from 'react'
import { TitleBar } from '../../components/TitleBar'
import { isDesktop } from '../../platform/window'
import { todayKst } from '../../lib/date'
import { useTaskTypes } from '../settings/useTaskTypes'
import { useUpdateSettings, useUserSettings } from '../settings/useUserSettings'
import { AddTaskInput } from '../ai-input/AddTaskInput'
import { CalendarView } from './calendar/CalendarView'
import { ListView } from './ListView'
import { SectionList } from './SectionList'
import { TaskDetail } from './TaskDetail'
import { useUpdateTask } from './useTaskMutations'
import { useTasks } from './useTasks'
import { ViewToggle } from './ViewToggle'

const FRAME =
  'widget-frame mx-auto my-8 flex h-[640px] max-h-[calc(100vh-4rem)] w-[360px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]'

type Props = { onOpenBoard: () => void; onOpenSettings: () => void; onCollapse: () => void }

export function Widget({ onOpenBoard, onOpenSettings, onCollapse }: Props) {
  const tasksQuery = useTasks()
  const settings = useUserSettings()
  const updateSettings = useUpdateSettings()
  const { data: types } = useTaskTypes()
  const update = useUpdateTask()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [calendarOpen, setCalendarOpen] = useState(false)

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data])
  const typeById = useMemo(() => new Map(types?.map((t) => [t.id, t])), [types])
  const detailTask = selectedId ? tasks.find((t) => t.id === selectedId) : undefined

  if (detailTask) {
    return (
      <main className={FRAME}>
        <TitleBar />
        <TaskDetail key={detailTask.id} task={detailTask} types={types ?? []} onBack={() => setSelectedId(null)} />
      </main>
    )
  }

  if (calendarOpen) {
    return (
      <main className={FRAME}>
        <TitleBar />
        <CalendarView tasks={tasks} onOpen={setSelectedId} onBack={() => setCalendarOpen(false)} />
      </main>
    )
  }

  const viewMode = settings.data?.view_mode ?? 'list'
  const viewProps = {
    tasks,
    typeById,
    today: todayKst(),
    // 체크하면 완료, 완료한 업무의 체크를 풀면 할 일로 돌아가요
    onComplete: (id: string) =>
      update.mutate({ id, patch: { status: tasks.find((t) => t.id === id)?.status === 'done' ? 'todo' : 'done' } }),
    onOpen: setSelectedId,
  }

  return (
    <main className={FRAME}>
      <TitleBar />
      <header data-tauri-drag-region className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
        <h1 data-tauri-drag-region className="whitespace-nowrap text-[17px] font-bold text-accent">Todo Widget</h1>
        <ViewToggle value={viewMode} onChange={(v) => updateSettings.mutate({ view_mode: v })} />
        <button type="button" onClick={onOpenBoard} className="text-[13px] font-medium text-accent">
          보드
        </button>
        <button type="button" onClick={onOpenSettings} className="text-[13px] text-sub underline">
          설정
        </button>
      </header>

      {(tasksQuery.isPending || settings.isPending) && <p className="p-4 text-sub">불러오는 중이에요</p>}
      {tasksQuery.isError && (
        <p role="alert" className="p-4 text-overdue">불러오지 못했어요. 새로고침해 주세요.</p>
      )}
      {tasksQuery.isSuccess && !settings.isPending && (viewMode === 'list' ? <ListView {...viewProps} /> : <SectionList {...viewProps} />)}

      <AddTaskInput />
      <div className="flex justify-between px-4 pb-3">
        <button type="button" onClick={() => setCalendarOpen(true)} className="text-[13px] font-medium text-accent">
          캘린더
        </button>
        {!isDesktop() && (
          <button type="button" onClick={onCollapse} className="text-[13px] text-sub underline">
            알약으로 접기
          </button>
        )}
      </div>
    </main>
  )
}
