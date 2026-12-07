import { useTaskTypes } from '../features/settings/useTaskTypes'
import { useAuth } from './auth-context'

// 2단계 확인용 화면: 로그인한 계정의 기본 유형이 보이면 DB와 RLS가 동작하는 거예요.
export function HomePage() {
  const { session, signOut } = useAuth()
  const { data, isPending, error } = useTaskTypes()

  return (
    <main className="mx-auto mt-16 w-[360px] rounded-card border border-line p-6">
      <h1 className="text-lg font-bold text-accent">내 업무</h1>
      <p className="mt-1 text-sub">{session?.user.email}</p>

      <h2 className="mt-5 text-[13px] font-semibold">내 업무 유형</h2>
      {isPending && <p className="mt-2 text-sub">불러오는 중이에요</p>}
      {error && <p role="alert" className="mt-2 text-overdue">불러오지 못했어요.</p>}
      {data && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {data.map((t) => (
            <li
              key={t.id}
              className="rounded-full px-2.5 py-1 text-[13px]"
              style={{ background: `var(--tag-${t.color}-bg)`, color: `var(--tag-${t.color}-fg)` }}
            >
              {t.name}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => void signOut()}
        className="mt-6 h-9 rounded-input border border-line px-3 text-[13px]"
      >
        로그아웃하기
      </button>
    </main>
  )
}
