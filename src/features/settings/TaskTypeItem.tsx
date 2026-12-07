import { useState } from 'react'
import { TypeTag } from '../../components/TypeTag'
import { TAG_COLORS } from './taskTypeColors'
import type { TaskType } from './useTaskTypes'

type Props = {
  type: TaskType
  isFirst: boolean
  isLast: boolean
  takenNames: Set<string> // 다른 유형들의 이름(소문자). 이름이 겹치지 않게 확인해요
  onMove: (dir: -1 | 1) => void
  onRename: (name: string) => void
  onRecolor: (color: string) => void
  onDelete: () => void
}

const iconButton =
  'grid size-8 place-items-center rounded-input border border-line text-[13px] hover:bg-surface-sub disabled:opacity-40'

export function TaskTypeItem({ type, isFirst, isLast, takenNames, onMove, onRename, onRecolor, onDelete }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(type.name)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  const saveName = () => {
    const next = name.trim()
    if (!next) {
      setName(type.name)
      setNameError(null)
    } else if (takenNames.has(next.toLowerCase())) {
      setNameError('이미 있는 유형 이름이에요.')
    } else {
      setNameError(null)
      if (next !== type.name) onRename(next)
    }
  }

  return (
    <li className="rounded-card border border-line">
      <div className="flex items-center gap-2 p-2 pl-3">
        <div className="min-w-0 flex-1">
          <TypeTag name={type.name} color={type.color} />
        </div>
        <button type="button" disabled={isFirst} onClick={() => onMove(-1)} aria-label={`${type.name} 위로 옮기기`} className={iconButton}>
          ↑
        </button>
        <button type="button" disabled={isLast} onClick={() => onMove(1)} aria-label={`${type.name} 아래로 옮기기`} className={iconButton}>
          ↓
        </button>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="h-8 rounded-input border border-line px-3 text-[13px] hover:bg-surface-sub"
        >
          {open ? '닫기' : '편집하기'}
        </button>
      </div>

      {open && (
        <div className="flex flex-col gap-3 border-t border-line p-3">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-sub">
            이름
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={saveName}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              maxLength={30}
              className="h-10 rounded-input border border-line bg-surface px-3 text-[14px] font-normal text-text outline-none focus:border-accent"
            />
          </label>
          {nameError && <p role="alert" className="-mt-1 text-[13px] text-overdue">{nameError}</p>}

          <div role="radiogroup" aria-label="태그 색" className="flex flex-wrap gap-2">
            {TAG_COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={c.key === type.color}
                aria-label={c.label}
                title={c.label}
                onClick={() => onRecolor(c.key)}
                className="grid size-8 place-items-center rounded-full border border-line"
                style={{ background: `var(--tag-${c.key}-bg)`, color: `var(--tag-${c.key}-fg)` }}
              >
                {c.key === type.color && (
                  <svg viewBox="0 0 12 12" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {confirmDelete ? (
            <div className="flex flex-col gap-2">
              <p className="text-[13px]">이 유형을 지우면 해당 업무는 미분류가 돼요. 삭제할까요?</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmDelete(false)} className="h-9 rounded-input border border-line px-3 text-[13px]">
                  취소하기
                </button>
                <button type="button" onClick={onDelete} className="h-9 rounded-input bg-overdue px-3 text-[13px] font-semibold text-on-solid">
                  삭제하기
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="h-9 self-start rounded-input border border-line px-3 text-[13px] text-overdue"
            >
              삭제하기
            </button>
          )}
        </div>
      )}
    </li>
  )
}
