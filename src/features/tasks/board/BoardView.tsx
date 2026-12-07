import { TitleBar } from '../../../components/TitleBar'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useMemo, useState } from 'react'
import { todayKst } from '../../../lib/date'
import { useTaskTypes } from '../../settings/useTaskTypes'
import { AddTaskInput } from '../../ai-input/AddTaskInput'
import { TaskDetail } from '../TaskDetail'
import { TASK_STATUSES, type Task } from '../types'
import { useUpdateTask } from '../useTaskMutations'
import { useTasks } from '../useTasks'
import { BoardCard } from './BoardCard'
import { BoardColumn } from './BoardColumn'
import { computeMove, type Columns } from './dragMove'
import { BoardFilters } from './BoardFilters'
import { EMPTY_FILTERS, type Filters } from './filters'

type Props = { onBack: () => void; onOpenSettings: () => void }

export function BoardView({ onBack, onOpenSettings }: Props) {
  const tasksQuery = useTasks()
  const { data: types } = useTaskTypes()
  const update = useUpdateTask()
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), // 6px 이상 움직여야 드래그로 봐요
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data])
  const typeById = useMemo(() => new Map(types?.map((t) => [t.id, t])), [types])
  const today = todayKst()
  const detailTask = selectedId ? tasks.find((t) => t.id === selectedId) : undefined

  const filtered = tasks.filter(
    (t) =>
      (filters.types.length === 0 || filters.types.includes(t.type_id ?? 'none')) &&
      (filters.priorities.length === 0 || filters.priorities.includes(t.priority)),
  )
  const statuses = filters.statuses.length === 0 ? TASK_STATUSES : TASK_STATUSES.filter((s) => filters.statuses.includes(s))

  // 완료 열은 최근에 끝낸 순서, 나머지는 열 안 순서(sort_order)
  const columns = Object.fromEntries(
    TASK_STATUSES.map((status) => {
      const list = filtered.filter((t) => t.status === status)
      return [
        status,
        status === 'done'
          ? list.sort((a, b) => (b.done_at ?? '').localeCompare(a.done_at ?? ''))
          : list.sort((a, b) => a.sort_order - b.sort_order),
      ]
    }),
  ) as Columns
  const draggingTask = draggingId ? tasks.find((t) => t.id === draggingId) : undefined

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggingId(null)
    if (!over) return
    const patch = computeMove(columns, String(active.id), String(over.id))
    if (patch) update.mutate({ id: String(active.id), patch })
  }
  const toggleDone = (t: Task) => update.mutate({ id: t.id, patch: { status: t.status === 'done' ? 'todo' : 'done' } })

  return (
    <div className="widget-frame mx-auto flex h-screen w-[1280px] max-w-full flex-col gap-4 rounded-[20px] bg-surface p-6">
      <div className="-m-6 mb-0">
        <TitleBar />
      </div>
      <header data-tauri-drag-region className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-[20px] font-bold text-accent">업무 보드</h1>
          <button type="button" onClick={onBack} className="text-[13px] text-sub underline">
            위젯으로 돌아가기
          </button>
        </div>
        <button type="button" onClick={onOpenSettings} className="text-[13px] text-sub underline">
          설정
        </button>
      </header>

      <BoardFilters filters={filters} types={types ?? []} onChange={setFilters} />

      <div className="max-w-[560px] rounded-card border border-line">
        <AddTaskInput className="p-3" />
      </div>

      {tasksQuery.isPending && <p className="text-sub">불러오는 중이에요</p>}
      {tasksQuery.isError && <p role="alert" className="text-overdue">불러오지 못했어요. 새로고침해 주세요.</p>}
      {tasksQuery.isSuccess && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={({ active }: DragStartEvent) => setDraggingId(String(active.id))}
          onDragEnd={onDragEnd}
          onDragCancel={() => setDraggingId(null)}
          accessibility={{
            screenReaderInstructions: {
              draggable: '스페이스바로 카드를 집고, 방향키로 옮기고, 스페이스바로 놓아요. Esc를 누르면 취소해요.',
            },
          }}
        >
          <div
            className="grid min-h-0 flex-1 gap-3"
            style={{ gridTemplateColumns: `repeat(${statuses.length}, minmax(0, 1fr))` }}
          >
            {statuses.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                tasks={columns[status]}
                typeById={typeById}
                today={today}
                onToggleDone={toggleDone}
                onOpen={setSelectedId}
              />
            ))}
          </div>
          <DragOverlay>
            {draggingTask && (
              <ul>
                <BoardCard
                  task={draggingTask}
                  type={draggingTask.type_id ? typeById.get(draggingTask.type_id) : undefined}
                  today={today}
                  onToggleDone={() => undefined}
                  onOpen={() => undefined}
                />
              </ul>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {detailTask && (
        <aside
          aria-label="업무 상세"
          className="fixed right-0 top-0 z-10 flex h-full w-[360px] flex-col border-l border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]"
        >
          <TaskDetail key={detailTask.id} task={detailTask} types={types ?? []} onBack={() => setSelectedId(null)} />
        </aside>
      )}
    </div>
  )
}
