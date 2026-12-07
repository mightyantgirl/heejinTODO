import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// anon 키만 써요. service_role 키는 화면 코드에 절대 넣지 않아요.
export const supabase = createClient(
  url ?? 'http://localhost:54321',
  anonKey ?? 'missing-anon-key',
)

export type ConnectionResult = { ok: true } | { ok: false; reason: string }

// 테이블은 2단계에서 만들어요. 지금은 Auth 서버가 응답하는지만 확인해요.
export async function checkConnection(): Promise<ConnectionResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, reason: '.env 파일에 Supabase 값이 없어요.' }
  }
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: anonKey },
    })
    if (!res.ok) return { ok: false, reason: `서버가 ${res.status}로 답했어요.` }
    return { ok: true }
  } catch {
    return { ok: false, reason: '서버에 닿지 않아요. URL을 확인해 주세요.' }
  }
}
