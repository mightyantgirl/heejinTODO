// 날짜 계산은 전부 Asia/Seoul 기준이에요. 화면 코드는 여기 함수만 써요.
// 날짜 문자열은 'YYYY-MM-DD'(DB의 date 타입과 같은 모양)로 주고받아요.

export type DateKey = string

const KST = 'Asia/Seoul'

const kstFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: KST,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** 어떤 시각이든 서울 기준 날짜(YYYY-MM-DD)로 바꿔요. */
export function toKstDateKey(value: Date | string): DateKey {
  return kstFormatter.format(typeof value === 'string' ? new Date(value) : value)
}

/** 서울 기준 오늘 */
export function todayKst(now: Date = new Date()): DateKey {
  return toKstDateKey(now)
}

function dayNumber(key: DateKey): number {
  const [y, m, d] = key.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

/** b - a (일 수). 같은 날이면 0 */
export function diffDays(a: DateKey, b: DateKey): number {
  return dayNumber(b) - dayNumber(a)
}

/** 마감까지 남은 일수. 오늘 마감이면 0, 지났으면 음수 */
export function daysUntil(due: DateKey, today: DateKey = todayKst()): number {
  return diffDays(today, due)
}

export function isOverdue(due: DateKey, today: DateKey = todayKst()): boolean {
  return daysUntil(due, today) < 0
}

/** 'D-3', 'D-day', 'D+2' */
export function formatDDay(due: DateKey, today: DateKey = todayKst()): string {
  const n = daysUntil(due, today)
  if (n === 0) return 'D-day'
  return n > 0 ? `D-${n}` : `D+${-n}`
}

/** 컨펌중으로 바뀐 뒤 지난 일수 (statusChangedAt은 DB의 timestamptz 문자열) */
export function waitingDays(statusChangedAt: string, today: DateKey = todayKst()): number {
  return diffDays(toKstDateKey(statusChangedAt), today)
}

/** '12월 11일 (금)' */
export function formatKoreanDate(key: DateKey): string {
  const [y, m, d] = key.split('-').map(Number)
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return `${m}월 ${d}일 (${weekday})`
}

/** '12월 7일 10:44' (서울 시각) */
export function formatKstDateTime(iso: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: KST,
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

/** 'YYYY-MM'에 달 수를 더해요 */
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7)
}

/** 달력 칸: 1일 앞의 빈칸(null) 다음에 그 달의 날짜들 */
export function monthCells(month: string): (DateKey | null)[] {
  const [y, m] = month.split('-').map(Number)
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]
}

/** 서울 기준 그날 0시의 시각(ISO). DB의 timestamptz를 거를 때 써요. */
export function kstStartIso(key: DateKey): string {
  return new Date(`${key}T00:00:00+09:00`).toISOString()
}

/** 서울 기준 오늘 HH:MM까지 남은 분. 지났으면 0 이하 */
export function minutesUntilKst(time: string, now: Date = new Date()): number {
  const target = new Date(`${todayKst(now)}T${time}:00+09:00`)
  return Math.ceil((target.getTime() - now.getTime()) / 60_000)
}
