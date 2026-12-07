import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../app/auth-context'
import { supabase } from '../../lib/supabase'

export type ViewMode = 'list' | 'sections'

export type UserSettings = {
  accent: string
  theme: 'system' | 'light' | 'dark'
  view_mode: ViewMode
}

const KEY = ['user_settings'] as const
const DEFAULTS: UserSettings = { accent: 'blue', theme: 'system', view_mode: 'list' }

export function useUserSettings() {
  return useQuery({
    queryKey: KEY,
    queryFn: async (): Promise<UserSettings> => {
      const { data, error } = await supabase
        .from('user_settings')
        .select('accent, theme, view_mode')
        .maybeSingle()
      if (error) throw error
      return (data as UserSettings | null) ?? DEFAULTS
    },
  })
}

export function useSetViewMode() {
  const qc = useQueryClient()
  const { session } = useAuth()
  return useMutation({
    mutationFn: async (view_mode: ViewMode) => {
      if (!session) throw new Error('로그인이 필요해요.')
      const { error } = await supabase
        .from('user_settings')
        .upsert({ user_id: session.user.id, view_mode, updated_at: new Date().toISOString() })
      if (error) throw error
    },
    onMutate: async (view_mode) => {
      await qc.cancelQueries({ queryKey: KEY })
      const previous = qc.getQueryData<UserSettings>(KEY)
      qc.setQueryData<UserSettings>(KEY, { ...(previous ?? DEFAULTS), view_mode })
      return { previous }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
