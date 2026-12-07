import { useState, type FormEvent } from 'react'
import {
  useCreateTaskType,
  useDeleteTaskType,
  useReorderTaskTypes,
  useUpdateTaskType,
} from './useTaskTypeMutations'
import { TaskTypeItem } from './TaskTypeItem'
import { useTaskTypes } from './useTaskTypes'

export function TaskTypeManager() {
  const { data: types, isPending, isError } = useTaskTypes()
  const list = types ?? []
  const create = useCreateTaskType(list)
  const update = useUpdateTaskType()
  const remove = useDeleteTaskType()
  const reorder = useReorderTaskTypes()
  const [newName, setNewName] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  const failed = update.isError || remove.isError || reorder.isError || create.isError

  const move = (index: number, dir: -1 | 1) => {
    const next = [...list]
    const [item] = next.splice(index, 1)
    next.splice(index + dir, 0, item)
    reorder.mutate(next)
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    if (list.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      setAddError('이미 있는 유형 이름이에요.')
      return
    }
    setAddError(null)
    create.mutate(name, { onSuccess: () => setNewName('') })
  }

  return (
    <div className="flex flex-col gap-3">
      {isPending && <p className="text-[13px] text-sub">불러오는 중이에요</p>}
      {isError && <p role="alert" className="text-[13px] text-overdue">유형을 불러오지 못했어요.</p>}
      <ul className="flex flex-col gap-2">
        {list.map((t, i) => (
          <TaskTypeItem
            key={t.id}
            type={t}
            isFirst={i === 0}
            isLast={i === list.length - 1}
            takenNames={new Set(list.filter((x) => x.id !== t.id).map((x) => x.name.toLowerCase()))}
            onMove={(dir) => move(i, dir)}
            onRename={(name) => update.mutate({ id: t.id, patch: { name } })}
            onRecolor={(color) => update.mutate({ id: t.id, patch: { color } })}
            onDelete={() => remove.mutate(t.id)}
          />
        ))}
      </ul>
      {!isPending && list.length === 0 && <p className="text-[13px] text-sub">아직 유형이 없어요. 아래에서 추가해 보세요.</p>}

      <form onSubmit={add} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          maxLength={30}
          placeholder="새 유형 이름"
          aria-label="새 유형 이름"
          className="h-10 min-w-0 flex-1 rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent"
        />
        <button type="submit" disabled={create.isPending} className="h-10 shrink-0 rounded-input bg-accent px-4 text-[13px] font-semibold text-on-solid disabled:opacity-60">
          추가하기
        </button>
      </form>
      {addError && <p role="alert" className="text-[13px] text-overdue">{addError}</p>}
      {failed && <p role="alert" className="text-[13px] text-overdue">저장하지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
    </div>
  )
}
