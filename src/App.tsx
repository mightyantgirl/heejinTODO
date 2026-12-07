import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { MinimizeContext } from './components/minimize-context'
import { AuthProvider } from './app/AuthProvider'
import { useAuth } from './app/auth-context'
import { LoginPage } from './features/auth/LoginPage'
import { AppearanceSync } from './features/settings/AppearanceSync'
import { startDesktopFeatures } from './platform/desktop'
import { setWindowMode } from './platform/window'
import { SettingsPage } from './features/settings/SettingsPage'
import { BoardView } from './features/tasks/board/BoardView'
import { Pill } from './features/tasks/Pill'
import { Widget } from './features/tasks/Widget'

const queryClient = new QueryClient()

type Screen = 'widget' | 'board' | 'settings' | 'pill'

function Gate() {
  const { session, loading } = useAuth()
  const [screen, setScreen] = useState<Screen>('widget')
  const [before, setBefore] = useState<'widget' | 'board'>('widget') // 설정을 닫으면 돌아갈 화면

  // 화면이 바뀌면 데스크톱 창 크기도 맞춰요. (웹에서는 아무 일도 안 해요)
  const windowMode = screen === 'pill' ? 'pill' : screen === 'board' || (screen === 'settings' && before === 'board') ? 'board' : 'widget'
  useEffect(() => {
    void setWindowMode(windowMode)
  }, [windowMode])

  // 단축키를 누르면 위젯 첫 화면으로 돌아가서 입력창에 커서를 둬요
  const [quickAdd, setQuickAdd] = useState(0)
  useEffect(() => {
    startDesktopFeatures(() => {
      setScreen('widget')
      setQuickAdd((n) => n + 1)
    })
  }, [])
  useEffect(() => {
    if (quickAdd) document.querySelector<HTMLInputElement>('[data-quick-input]')?.focus()
  }, [quickAdd])

  if (loading) return <p className="mt-16 text-center text-sub">불러오는 중이에요</p>
  if (!session) return <LoginPage />

  const openSettings = () => {
    if (screen === 'widget' || screen === 'board') setBefore(screen)
    setScreen('settings')
  }

  return (
    <MinimizeContext.Provider value={() => setScreen('pill')}>
      <AppearanceSync />
      {screen === 'settings' && <SettingsPage onBack={() => setScreen(before)} />}
      {screen === 'board' && <BoardView onBack={() => setScreen('widget')} onOpenSettings={openSettings} />}
      {screen === 'widget' && (
        <Widget key={quickAdd} onOpenBoard={() => setScreen('board')} onOpenSettings={openSettings} onCollapse={() => setScreen('pill')} />
      )}
      {screen === 'pill' && <Pill onExpand={() => setScreen('widget')} />}
    </MinimizeContext.Provider>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </QueryClientProvider>
  )
}
