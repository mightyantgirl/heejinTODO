import { useState, type FormEvent } from 'react'
import { useCreateTask } from './useTaskMutations'

export function AddTaskInput({ className = 'border-t border-line p-3' }: { className?: string }) {
  const [text, setText] = useState('')
  const create = useCreateTask()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    create.mutate({ title })
    setText('')
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={200}
          placeholder="할 일을 입력해 주세요"
          aria-label="새 업무 제목"
          className="h-11 min-w-0 flex-1 rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent"
        />
        <button type="submit" className="h-11 shrink-0 rounded-input bg-accent px-4 text-[14px] font-semibold text-white">
          추가하기
        </button>
      </div>
      {create.isError && (
        <p role="alert" className="mt-2 text-[13px] text-overdue">
          등록하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </form>
  )
}
