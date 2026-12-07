import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { AuthProvider } from './app/AuthProvider'
import { useAuth } from './app/auth-context'
import { LoginPage } from './features/auth/LoginPage'
import { AppearanceSync } from './features/settings/AppearanceSync'
import { SettingsPage } from './features/settings/SettingsPage'
import { BoardView } from './features/tasks/board/BoardView'
import { Widget } from './features/tasks/Widget'

const queryClient = new QueryClient()

type Screen = 'widget' | 'board' | 'settings'

function Gate() {
  const { session, loading } = useAuth()
  const [screen, setScreen] = useState<Screen>('widget')
  const [before, setBefore] = useState<Exclude<Screen, 'settings'>>('widget') // 설정을 닫으면 돌아갈 화면

  if (loading) return <p className="mt-16 text-center text-sub">불러오는 중이에요</p>
  if (!session) return <LoginPage />

  const openSettings = () => {
    if (screen !== 'settings') setBefore(screen)
    setScreen('settings')
  }

  return (
    <>
      <AppearanceSync />
      {screen === 'settings' && <SettingsPage onBack={() => setScreen(before)} />}
      {screen === 'board' && <BoardView onBack={() => setScreen('widget')} onOpenSettings={openSettings} />}
      {screen === 'widget' && <Widget onOpenBoard={() => setScreen('board')} onOpenSettings={openSettings} />}
    </>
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
