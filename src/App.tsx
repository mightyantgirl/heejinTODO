import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './app/AuthProvider'
import { HomePage } from './app/HomePage'
import { useAuth } from './app/auth-context'
import { LoginPage } from './features/auth/LoginPage'

const queryClient = new QueryClient()

function Gate() {
  const { session, loading } = useAuth()
  if (loading) return <p className="mt-16 text-center text-sub">불러오는 중이에요</p>
  return session ? <HomePage /> : <LoginPage />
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
