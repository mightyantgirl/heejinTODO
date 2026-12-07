import { useState } from 'react'
import { Checkbox } from '../../components/Checkbox'
import { ChipGroup } from '../../components/ChipGroup'
import { formatKstDateTime } from '../../lib/date'
import type { TaskType } from '../settings/useTaskTypes'
import { STATUS_LABEL, TASK_STATUSES, type Priority, type Task, type TaskPatch } from './types'
import { useDeleteTask, useUpdateTask } from './useTaskMutations'

const PRIORITY_OPTIONS = ([1, 2, 3, 4] as Priority[]).map((p) => ({ value: p, label: `P${p}` }))
const STATUS_OPTIONS = TASK_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))

const fieldClass =
  'h-10 w-full rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[12px] font-medium text-sub">{label}</p>
      {children}
    </div>
  )
}

type Props = { task: Task; types: TaskType[]; onBack: () => void }

export function TaskDetail({ task, types, onBack }: Props) {
  const update = useUpdateTask()
  const remove = useDeleteTask()
  const [title, setTitle] = useState(task.title)
  const [memo, setMemo] = useState(task.memo ?? '')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const save = (patch: TaskPatch) => update.mutate({ id: task.id, patch })

  const saveTitle = () => {
    const next = title.trim()
    if (!next) setTitle(task.title)
    else if (next !== task.title) save({ title: next })
  }
  const saveMemo = () => {
    const next = memo.trim() || null
    if (next !== task.memo) save({ memo: next })
  }

  const badRange = task.start_date && task.due_date && task.start_date > task.due_date

  return (
    <>
      <header className="px-4 pb-2 pt-4">
        <button type="button" onClick={onBack} className="text-[13px] text-sub underline">
          목록으로 돌아가기
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 pt-2">
        <div className="flex items-start gap-3">
          <div className="pt-1.5">
            <Checkbox
              checked={task.status === 'done'}
              label={`${task.title} 완료하기`}
              onChange={() => save({ status: task.status === 'done' ? 'todo' : 'done' })}
            />
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            maxLength={200}
            aria-label="업무 제목"
            className="min-w-0 flex-1 rounded-input border border-transparent px-1 py-1 text-[18px] font-bold outline-none focus:border-accent"
          />
        </div>

        <Field label="우선순위">
          <ChipGroup label="우선순위" options={PRIORITY_OPTIONS} value={task.priority} onChange={(priority) => save({ priority })} />
        </Field>

        <Field label="유형">
          <select
            value={task.type_id ?? ''}
            onChange={(e) => save({ type_id: e.target.value || null })}
            aria-label="유형"
            className={fieldClass}
          >
            <option value="">미분류</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </Field>

        <Field label="상태">
          <ChipGroup label="상태" options={STATUS_OPTIONS} value={task.status} onChange={(status) => save({ status })} />
        </Field>

        <Field label="일정">
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[12px] text-sub">
              시작일
              <input
                type="date"
                value={task.start_date ?? ''}
                onChange={(e) => save({ start_date: e.target.value || null })}
                className={fieldClass}
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-sub">
              마감일
              <input
                type="date"
                value={task.due_date ?? ''}
                onChange={(e) => save({ due_date: e.target.value || null })}
                className={fieldClass}
              />
            </label>
          </div>
          {badRange && <p role="alert" className="text-[13px] text-overdue">시작일이 마감일보다 늦어요.</p>}
        </Field>

        <Field label="메모">
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            onBlur={saveMemo}
            rows={4}
            aria-label="메모"
            className="w-full resize-none rounded-input border border-line bg-surface p-3 text-[14px] outline-none focus:border-accent"
          />
        </Field>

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
