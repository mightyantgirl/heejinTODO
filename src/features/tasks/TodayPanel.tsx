import { useEffect, useState } from 'react'
import { formatKoreanDate, minutesUntilKst, todayKst } from '../../lib/date'

const KEY = 'work-end-time' // 퇴근 시각은 이 PC에만 저장해요
const DEFAULT_END = '18:00'

function formatLeft(minutes: number): string {
  if (minutes <= 0) return '퇴근 시간이에요'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`
}

// 왼쪽은 오늘 날짜, 오른쪽은 퇴근까지 남은 시간. 퇴근 시각을 누르면 바꿀 수 있어요.
export function TodayPanel() {
  const [now, setNow] = useState(() => new Date())
  const [end, setEnd] = useState(() => localStorage.getItem(KEY) || DEFAULT_END)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10_000)
    return () => window.clearInterval(timer)
  }, [])

  const changeEnd = (value: string) => {
    if (!value) return
    setEnd(value)
    localStorage.setItem(KEY, value)
  }

  return (
    <div className="mb-3 grid grid-cols-2 gap-2 px-3">
      <div className="rounded-card bg-surface-sub px-3 py-2">
        <p className="flex h-5 items-center text-[12px] text-sub">오늘</p>
        <p className="text-[15px] font-bold">{formatKoreanDate(todayKst(now))}</p>
      </div>
      <div className="rounded-card bg-surface-sub px-3 py-2">
        <div className="flex h-5 items-center justify-between gap-1 text-[12px] text-sub">
          <span className="whitespace-nowrap">퇴근까지</span>
          <input
            type="time"
            value={end}
            onChange={(e) => changeEnd(e.target.value)}
            aria-label="퇴근 시각"
            className="min-w-0 rounded-[4px] bg-transparent text-right [&::-webkit-calendar-picker-indicator]:hidden"
          />
        </div>
        <p className="text-[15px] font-bold">{formatLeft(minutesUntilKst(end, now))}</p>
      </div>
    </div>
  )
}
