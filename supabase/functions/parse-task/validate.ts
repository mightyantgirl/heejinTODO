// 입력 검사와 AI 결과 검증. Deno API를 쓰지 않아서 Node에서도 테스트할 수 있어요.

export type ParseRequest = { text: string; today: string; types: string[] }

export type ParsedTask = {
  title: string
  priority: 1 | 2 | 3 | 4
  type: string | null
  start_date: string | null
  due_date: string | null
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

/** 요청 본문 검사. 잘못되면 null */
export function parseRequest(body: unknown): ParseRequest | null {
  if (typeof body !== 'object' || body === null) return null
  const { text, today, types } = body as Record<string, unknown>
  if (typeof text !== 'string') return null
  const trimmed = text.trim()
  if (trimmed.length < 1 || trimmed.length > 300) return null
  if (!isValidDate(today)) return null
  if (!Array.isArray(types) || types.length > 50) return null
  if (!types.every((t) => typeof t === 'string' && t.length >= 1 && t.length <= 30)) return null
  return { text: trimmed, today, types: types as string[] }
}

/** AI가 돌려준 값을 믿지 않고 한 번 더 거른다. */
export function sanitizeOutput(raw: unknown, types: string[]): ParsedTask | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>

  const title = typeof r.title === 'string' ? r.title.trim().slice(0, 30) : ''
  if (!title) return null

  const priority = [1, 2, 3, 4].includes(r.priority as number) ? (r.priority as 1 | 2 | 3 | 4) : 3
  const type = typeof r.type === 'string' && types.includes(r.type) ? r.type : null
  const start_date = isValidDate(r.start_date) ? r.start_date : null
  const due_date = isValidDate(r.due_date) ? r.due_date : null

  return { title, priority, type, start_date, due_date }
}
