import { IconButton } from '../../components/IconButton'
import { useMemo, useState } from 'react'
import { TitleBar } from '../../components/TitleBar'
import { todayKst } from '../../lib/date'
import { useTaskTypes } from '../settings/useTaskTypes'
import { useUpdateSettings, useUserSettings } from '../settings/useUserSettings'
import { AddTaskInput } from '../ai-input/AddTaskInput'
import { CalendarView } from './calendar/CalendarView'
import { ListView } from './ListView'
import { SearchView } from './SearchView'
import { SectionList } from './SectionList'
import { TaskDetail } from './TaskDetail'
import type { TaskStatus } from './types'
import { TodayPanel } from './TodayPanel'
import { useUpdateTask } from './useTaskMutations'
import { useTasks } from './useTasks'
import { ViewToggle } from './ViewToggle'

const FRAME =
  'widget-frame mx-auto my-8 flex h-[640px] max-h-[calc(100vh-4rem)] w-[360px] flex-col overflow-hidden rounded-[10px] border border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]'

type Props = { onOpenBoard: () => void; onOpenSettings: () => void; onCollapse: () => void }

export function Widget({ onOpenBoard, onOpenSettings, onCollapse }: Props) {
  const tasksQuery = useTasks()
  const settings = useUserSettings()
  const updateSettings = useUpdateSettings()
  const { data: types } = useTaskTypes()
  const update = useUpdateTask()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [calendarOpen, setCalendarOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null) // null이면 검색 화면이 닫힌 상태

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
    onStatusChange: (id: string, status: TaskStatus) => update.mutate({ id, patch: { status } }),
    onOpen: setSelectedId,
  }

  if (query !== null) {
    return (
      <main className={FRAME}>
        <TitleBar />
        <SearchView {...viewProps} query={query} onQuery={setQuery} onBack={() => setQuery(null)} />
      </main>
    )
  }

  return (
    <main className={FRAME}>
      <TitleBar />
      <header data-tauri-drag-region className="flex items-center justify-between gap-2 pb-3 pl-2 pr-2 pt-2">
        <div className="flex items-center">
          <IconButton icon="calendar" label="캘린더" onClick={() => setCalendarOpen(true)} />
          <IconButton icon="board" label="보드로 펼치기" onClick={onOpenBoard} />
          <IconButton icon="search" label="검색" onClick={() => setQuery('')} />
        </div>
        <div className="flex items-center gap-1">
          <ViewToggle value={viewMode} onChange={(v) => updateSettings.mutate({ view_mode: v })} />
          <IconButton icon="more" label="설정" onClick={onOpenSettings} />
        </div>
      </header>

      <TodayPanel />

      {(tasksQuery.isPending || settings.isPending) && <p className="p-4 text-sub">불러오는 중이에요</p>}
      {tasksQuery.isError && (
        <p role="alert" className="p-4 text-overdue">불러오지 못했어요. 새로고침해 주세요.</p>
      )}
      {tasksQuery.isSuccess && !settings.isPending && (viewMode === 'list' ? <ListView {...viewProps} /> : <SectionList {...viewProps} />)}

      <AddTaskInput onCollapse={onCollapse} />
    </main>
  )
}
