import { useState, type FormEvent } from 'react'
import { IconButton } from '../../components/IconButton'
import { isDesktop } from '../../platform/window'
import { AiPreview } from './AiPreview'

// 한 줄 입력창. Enter를 누르면 AI 미리보기가 열려요.
type Props = { className?: string; onCollapse?: () => void }

export function AddTaskInput({ className = 'border-t border-line p-3', onCollapse }: Props) {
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
        <div className="flex items-center gap-2">
          <div className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-input border border-transparent bg-surface-sub pl-3 pr-2 focus-within:shadow-[inset_0_0_0_100px_color-mix(in_srgb,var(--color-text)_8%,transparent)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 text-sub" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <input
              data-quick-input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={300}
              placeholder="할 일 추가"
              aria-label="새 업무 한 줄 입력. Enter를 누르면 AI가 채워요"
              className="min-w-0 flex-1 bg-transparent text-[13px] outline-none"
            />
            {isDesktop() && <span className="shrink-0 text-[11px] font-medium text-sub">Ctrl ⇧ Space</span>}
          </div>
          {onCollapse && <IconButton icon="collapse" label="작게 접기" onClick={onCollapse} />}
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
