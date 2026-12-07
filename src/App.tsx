import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './app/AuthProvider'
import { useAuth } from './app/auth-context'
import { LoginPage } from './features/auth/LoginPage'
import { BoardView } from './features/tasks/board/BoardView'
import { Widget } from './features/tasks/Widget'

const queryClient = new QueryClient()

function Gate() {
  const { session, loading } = useAuth()
  const [screen, setScreen] = useState<'widget' | 'board'>('widget')
  if (loading) return <p className="mt-16 text-center text-sub">불러오는 중이에요</p>
  if (!session) return <LoginPage />
  return screen === 'board' ? (
    <BoardView onBack={() => setScreen('widget')} />
  ) : (
    <Widget onOpenBoard={() => setScreen('board')} />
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
