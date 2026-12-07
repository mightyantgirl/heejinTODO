import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

// Edge Function parse-task가 돌려주는 값 (docs/SPEC.md 9장)
export type ParsedTask = {
  title: string
  priority: 1 | 2 | 3 | 4
  type: string | null // 유형 이름
  start_date: string | null
  due_date: string | null
}

export type ParseErrorCode = 'quota_exceeded' | 'unauthorized' | 'failed'

export class ParseError extends Error {
  code: ParseErrorCode
  constructor(code: ParseErrorCode) {
    super(code)
    this.code = code
  }
}

export function parseErrorMessage(error: unknown): string {
  const code = error instanceof ParseError ? error.code : 'failed'
  if (code === 'quota_exceeded') return '오늘 AI 사용 한도(100회)를 다 썼어요. 직접 채워 주세요.'
  if (code === 'unauthorized') return '로그인이 만료됐어요. 다시 로그인해 주세요.'
  return 'AI가 분석하지 못했어요. 직접 채워 주세요.'
}

export async function parseTaskLine(text: string, types: string[], today: string): Promise<ParsedTask> {
  const { data, error } = await supabase.functions.invoke('parse-task', { body: { text, today, types } })
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = (await error.context.json().catch(() => null)) as { error?: string } | null
      if (import.meta.env.DEV) console.warn('[parse-task] 실패 상세:', JSON.stringify(body))
      if (body?.error === 'quota_exceeded') throw new ParseError('quota_exceeded')
      if (body?.error === 'unauthorized') throw new ParseError('unauthorized')
    }
    throw new ParseError('failed')
  }
  return data as ParsedTask
}
