import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { TaskType } from '../../settings/useTaskTypes'
import { STATUS_LABEL, type Task, type TaskStatus } from '../types'
import { SortableBoardCard } from './SortableBoardCard'

type Props = {
  status: TaskStatus
  tasks: Task[]
  typeById: Map<string, TaskType>
  today: string
  onToggleDone: (task: Task) => void
  onOpen: (id: string) => void
}

export function BoardColumn({ status, tasks, typeById, today, onToggleDone, onOpen }: Props) {
  // 열 전체가 놓을 수 있는 자리예요. 비어 있는 열에도 놓을 수 있어요.
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABEL[status]}
      className={`flex min-h-0 flex-col rounded-card p-2 transition-colors duration-[120ms] ${isOver ? 'bg-line' : 'bg-surface-sub'}`}
    >
      <h2 className="flex items-center gap-1.5 px-2 pb-2 pt-1 text-[13px] font-semibold">
        {STATUS_LABEL[status]}
        <span className="font-normal text-sub">{tasks.length}</span>
      </h2>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
          {tasks.map((task) => (
            <SortableBoardCard
              key={task.id}
              task={task}
              type={task.type_id ? typeById.get(task.type_id) : undefined}
              today={today}
              onToggleDone={onToggleDone}
              onOpen={onOpen}
            />
          ))}
        </ul>
      </SortableContext>
      {tasks.length === 0 && <p className="px-2 py-3 text-[13px] text-sub">업무가 없어요</p>}
    </section>
  )
}
