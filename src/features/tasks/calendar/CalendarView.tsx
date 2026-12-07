import { IconButton } from '../../../components/IconButton'
import { useState } from 'react'
import { addMonths, formatKoreanDate, monthCells, todayKst } from '../../../lib/date'
import { STATUS_LABEL, type Task } from '../types'
import { useMonthActivity } from './useMonthActivity'

type Props = { tasks: Task[]; onOpen: (id: string) => void; onBack: () => void }

export function CalendarView({ tasks, onOpen, onBack }: Props) {
  const today = todayKst()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selected, setSelected] = useState(today)
  const activity = useMonthActivity(month)
  const items = [...(activity.data?.get(selected)?.values() ?? [])]
  const [year, monthNumber] = month.split('-').map(Number)

  const move = (n: number) => {
    const next = addMonths(month, n)
    setMonth(next)
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`)
  }

  return (
    <>
      <header data-tauri-drag-region className="flex items-center justify-between px-4 pb-2 pt-4">
        <IconButton icon="back" label="목록으로 돌아가기" onClick={onBack} />
        <div className="flex items-center gap-1">
          <button type="button" aria-label="이전 달" onClick={() => move(-1)} className="size-8 text-sub">‹</button>
          <h1 className="text-[14px] font-bold">{year}년 {monthNumber}월</h1>
          <button type="button" aria-label="다음 달" onClick={() => move(1)} className="size-8 text-sub">›</button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-y-1 px-3 text-center">
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
          <span key={d} className="text-[12px] text-sub">{d}</span>
        ))}
        {monthCells(month).map((key, i) => {
          if (!key) return <span key={`blank-${i}`} />
          const count = activity.data?.get(key)?.size ?? 0
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-pressed={key === selected}
              aria-label={`${formatKoreanDate(key)}, 진행한 업무 ${count}개`}
              className={`mx-auto flex size-10 flex-col items-center justify-center rounded-input text-[13px] ${
                key === selected ? 'bg-accent font-semibold text-on-solid' : key === today ? 'font-bold text-accent' : ''
              }`}
            >
              {Number(key.slice(8))}
              <span className={`size-1 rounded-full ${count === 0 ? '' : key === selected ? 'bg-on-solid' : 'bg-accent'}`} />
            </button>
          )
        })}
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-line px-4 py-3">
        <h2 className="pb-2 text-[13px] font-semibold">{formatKoreanDate(selected)}</h2>
        {activity.isPending && <p className="text-sub">불러오는 중이에요</p>}
        {activity.isError && <p role="alert" className="text-overdue">불러오지 못했어요.</p>}
        {activity.isSuccess && items.length === 0 && <p className="text-sub">이날 진행한 업무가 없어요</p>}
        <ul>
          {items.map((item) => (
            <li key={item.taskId} className="flex min-h-9 items-center gap-2">
              {/* 7일보다 전에 완료한 업무는 상세를 열 수 없어요 */}
              <button
                type="button"
                disabled={!tasks.some((t) => t.id === item.taskId)}
                onClick={() => onOpen(item.taskId)}
                className="min-w-0 flex-1 truncate text-left"
              >
                {item.title}
              </button>
              <span className="shrink-0 text-[12px] text-sub">{STATUS_LABEL[item.status]}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
