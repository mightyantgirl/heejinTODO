import { useState } from 'react'
import { formatKstDateTime } from '../../lib/date'
import type { TaskType } from '../settings/useTaskTypes'
import { TaskEditForm } from './TaskEditForm'
import { TaskSummary } from './TaskSummary'
import type { Task } from './types'
import { useDeleteTask, useUpdateTask } from './useTaskMutations'

type Props = { task: Task; types: TaskType[]; onBack: () => void }

export function TaskDetail({ task, types, onBack }: Props) {
  const update = useUpdateTask()
  const remove = useDeleteTask()
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  return (
    <>
      <header data-tauri-drag-region className="flex items-center justify-between px-4 pb-2 pt-4">
        <button type="button" onClick={onBack} className="text-[13px] text-sub underline">
          목록으로 돌아가기
        </button>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="h-8 rounded-input border border-line px-3 text-[13px] font-medium text-accent"
        >
          {editing ? '수정 끝내기' : '수정하기'}
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 pt-2">
        {editing ? (
          <TaskEditForm task={task} types={types} />
        ) : (
          <TaskSummary
            task={task}
            type={types.find((t) => t.id === task.type_id)}
            onToggleDone={() => update.mutate({ id: task.id, patch: { status: task.status === 'done' ? 'todo' : 'done' } })}
          />
        )}
        <p className="text-[12px] text-sub">등록 {formatKstDateTime(task.created_at)}</p>
      </div>

      <footer className="border-t border-line p-3">
        {confirmingDelete ? (
          <div className="flex items-center gap-2">
            <p className="flex-1 text-[13px]">이 업무를 삭제할까요?</p>
            <button type="button" onClick={() => setConfirmingDelete(false)} className="h-9 rounded-input border border-line px-3 text-[13px]">
              취소하기
            </button>
            <button
              type="button"
              onClick={() => { remove.mutate(task.id); onBack() }}
              className="h-9 rounded-input bg-overdue px-3 text-[13px] font-semibold text-on-solid"
            >
              삭제하기
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmingDelete(true)} className="h-9 rounded-input border border-line px-3 text-[13px] text-overdue">
            삭제하기
          </button>
        )}
      </footer>
    </>
  )
}
