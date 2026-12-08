import { useState, type ReactNode } from 'react'
import { ChipGroup } from '../../components/ChipGroup'
import type { TaskType } from '../settings/useTaskTypes'
import type { Priority } from '../tasks/types'
import type { AiCorrection } from '../tasks/useTaskMutations'
import { AiDot } from './AiDot'
import type { ParsedTask } from './parseTask'
import { TypeSelect } from './TypeSelect'

const PRIORITIES = ([1, 2, 3, 4] as Priority[]).map((p) => ({ value: p, label: `P${p}` }))
const fieldClass =
  'h-10 w-full min-w-0 rounded-input border border-line bg-surface px-3 text-[14px] outline-none'

export type PreviewValues = {
  title: string
  priority: Priority
  type_id: string | null
  start_date: string | null
  due_date: string | null
  memo: string | null
  correction?: AiCorrection
}

function Label({ text, ai, children }: { text: string; ai: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-center gap-1.5 text-[12px] font-medium text-sub">
        {text}
        {ai && <AiDot />}
      </p>
      {children}
    </div>
  )
}

type Props = {
  raw: string
  ai: ParsedTask | null // null이면 AI 없이 직접 채우는 상태
  types: TaskType[]
  notice?: string
  onCancel: () => void
  onSubmit: (values: PreviewValues) => void
}

export function AiPreviewForm({ raw, ai, types, notice, onCancel, onSubmit }: Props) {
  const aiTypeId = ai?.type ? (types.find((t) => t.name === ai.type)?.id ?? '') : ''
  const [title, setTitle] = useState(ai?.title ?? raw.slice(0, 200))
  const [priority, setPriority] = useState<Priority>(ai?.priority ?? 3)
  const [typeId, setTypeId] = useState(aiTypeId)
  const [startDate, setStartDate] = useState(ai?.start_date ?? '')
  const [dueDate, setDueDate] = useState(ai?.due_date ?? '')
  const [memo, setMemo] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const finalTitle = title.trim()
    if (!finalTitle) return
    const typeName = types.find((t) => t.id === typeId)?.name ?? null
    const final = { title: finalTitle, priority, type: typeName, start_date: startDate || null, due_date: dueDate || null }
    // AI 결과를 하나라도 고쳤을 때만 수정 기록을 남겨요.
    const changed = ai !== null && JSON.stringify(final) !== JSON.stringify(ai)
    onSubmit({
      title: finalTitle,
      priority,
      type_id: typeId || null,
      start_date: final.start_date,
      due_date: final.due_date,
      memo: memo.trim() || null,
      correction: changed ? { ai_output: ai, final_output: final } : undefined,
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {notice && <p role="alert" className="rounded-input bg-surface-sub px-3 py-2 text-[13px]">{notice}</p>}

      <Label text="입력한 내용" ai={false}>
        <p className="rounded-input bg-surface-sub px-3 py-2 text-[13px] text-sub">{raw}</p>
      </Label>

      <Label text="제목" ai={!!ai && title === ai.title}>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
          aria-label="제목"
          className={fieldClass}
        />
      </Label>

      <Label text="우선순위" ai={!!ai && priority === ai.priority}>
        <ChipGroup label="우선순위" options={PRIORITIES} value={priority} onChange={setPriority} />
      </Label>

      <Label text="유형" ai={!!ai?.type && typeId === aiTypeId && aiTypeId !== ''}>
        <TypeSelect types={types} value={typeId} onChange={setTypeId} />
      </Label>

      <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
        <Label text="시작일" ai={!!ai?.start_date && startDate === ai.start_date}>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} aria-label="시작일" className={fieldClass} />
        </Label>
        <Label text="마감일" ai={!!ai?.due_date && dueDate === ai.due_date}>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="마감일" className={fieldClass} />
        </Label>
      </div>
      {startDate && dueDate && startDate > dueDate && (
        <p role="alert" className="-mt-2 text-[13px] text-overdue">시작일이 마감일보다 늦어요.</p>
      )}

      <Label text="메모" ai={false}>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={3}
          aria-label="메모"
          className="w-full resize-none rounded-input border border-line bg-surface p-3 text-[14px] outline-none"
        />
      </Label>

      <div className="sticky -bottom-4 -mx-4 -mb-4 flex justify-end gap-2 border-t border-line bg-surface px-4 py-3">
        <button type="button" onClick={onCancel} className="h-11 rounded-input border border-line px-4 text-[14px]">
          취소하기
        </button>
        <button type="submit" className="h-11 rounded-input bg-accent px-5 text-[14px] font-semibold text-on-solid">
          등록하기
        </button>
      </div>
    </form>
  )
}
