import { useState } from 'react'
import { useCreateTaskType } from '../settings/useTaskTypeMutations'
import type { TaskType } from '../settings/useTaskTypes'

const NEW = '__new__'
const fieldClass =
  'h-10 w-full rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent'

type Props = { types: TaskType[]; value: string; onChange: (id: string) => void }

// 유형 드롭다운. 목록 맨 아래에서 바로 새 유형을 만들 수 있어요.
export function TypeSelect({ types, value, onChange }: Props) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const create = useCreateTaskType(types)

  const submit = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    create.mutate(trimmed, {
      onSuccess: (row) => {
        onChange(row.id)
        setAdding(false)
        setName('')
      },
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <select
        value={adding ? NEW : value}
        onChange={(e) => (e.target.value === NEW ? setAdding(true) : (setAdding(false), onChange(e.target.value)))}
        aria-label="유형"
        className={fieldClass}
      >
        <option value="">미분류</option>
        {types.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
        <option value={NEW}>+ 새 유형 추가하기</option>
      </select>
      {adding && (
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submit())}
            maxLength={30}
            placeholder="새 유형 이름"
            aria-label="새 유형 이름"
            className={fieldClass}
          />
          <button
            type="button"
            onClick={submit}
            disabled={create.isPending}
            className="h-10 shrink-0 rounded-input border border-line px-3 text-[13px] font-semibold disabled:opacity-60"
          >
            만들기
          </button>
        </div>
      )}
      {create.isError && <p role="alert" className="text-[13px] text-overdue">유형을 만들지 못했어요.</p>}
    </div>
  )
}
