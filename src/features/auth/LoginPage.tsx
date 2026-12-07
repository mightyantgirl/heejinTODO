import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'

type Mode = 'login' | 'signup'

function toMessage(error: { message: string }): string {
  const m = error.message.toLowerCase()
  if (m.includes('invalid login')) return '이메일이나 비밀번호가 맞지 않아요.'
  if (m.includes('already registered')) return '이미 가입된 이메일이에요.'
  if (m.includes('email not confirmed')) return '메일로 보낸 확인 링크를 먼저 눌러주세요.'
  if (m.includes('password')) return '비밀번호는 6자 이상으로 해주세요.'
  return '잠시 후 다시 시도해주세요.'
}

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setNotice(null)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(toMessage(error))
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setError(toMessage(error))
      else if (!data.session) setNotice('확인 메일을 보냈어요. 링크를 누른 뒤 로그인해주세요.')
    }
    setBusy(false)
  }

  const inputClass =
    'h-11 w-full rounded-input border border-line bg-surface px-3 text-[14px] outline-none focus:border-accent'

  return (
    <main className="mx-auto mt-16 w-[360px] rounded-card border border-line bg-surface p-6">
      <h1 className="text-lg font-bold text-accent">Todo Widget</h1>
      <p className="mt-1 text-sub">
        {mode === 'login' ? '로그인하고 업무를 이어서 봐요.' : '이메일로 새 계정을 만들어요.'}
      </p>

      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          이메일
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          비밀번호
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && <p role="alert" className="text-[13px] text-overdue">{error}</p>}
        {notice && <p role="status" className="text-[13px] text-sub">{notice}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-1 h-11 rounded-input bg-accent font-semibold text-on-solid disabled:opacity-60"
        >
          {mode === 'login' ? '로그인하기' : '가입하기'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login')
          setError(null)
          setNotice(null)
        }}
        className="mt-4 text-[13px] text-sub underline"
      >
        {mode === 'login' ? '계정이 없다면 가입하기' : '이미 계정이 있다면 로그인하기'}
      </button>
    </main>
  )
}
