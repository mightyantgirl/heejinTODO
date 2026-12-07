import { useState, type FormEvent } from 'react'
import { AiPreview } from './AiPreview'

// 한 줄 입력창. Enter를 누르면 AI 미리보기가 열려요.
export function AddTaskInput({ className = 'border-t border-line p-3' }: { className?: string }) {
  const [text, setText] = useState('')
  const [raw, setRaw] = useState<string | null>(null)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (trimmed) setRaw(trimmed)
  }

  return (
    <>
      <form onSubmit={onSubmit} className={className}>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={300}
            placeholder="할 일을 한 줄로 입력해 주세요"
            aria-label="새 업무 한 줄 입력"
            className="h-11 min-w-0 flex-1 rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent"
          />
          <button type="submit" className="h-11 shrink-0 rounded-input bg-accent px-4 text-[14px] font-semibold text-on-solid">
            AI로 채우기
          </button>
        </div>
      </form>
      {raw && (
        <AiPreview
          raw={raw}
          onClose={(registered) => {
            setRaw(null)
            if (registered) setText('')
          }}
        />
      )}
    </>
  )
}
