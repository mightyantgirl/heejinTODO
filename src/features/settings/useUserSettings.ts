import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../app/auth-context'
import { toAccent, toTheme, type AccentKey, type Theme } from '../../lib/appearance'
import { supabase } from '../../lib/supabase'

export type ViewMode = 'list' | 'sections'

export type UserSettings = {
  accent: AccentKey
  theme: Theme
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
      if (!data) return DEFAULTS
      return {
        accent: toAccent(data.accent),
        theme: toTheme(data.theme),
        view_mode: data.view_mode === 'sections' ? 'sections' : 'list',
      }
    },
  })
}

/** 설정을 일부만 바꿔요. 화면이 먼저 바뀌고, 저장에 실패하면 되돌려요. */
export function useUpdateSettings() {
  const qc = useQueryClient()
  const { session } = useAuth()
  return useMutation({
    mutationFn: async (patch: Partial<UserSettings>) => {
      if (!session) throw new Error('로그인이 필요해요.')
      const { error } = await supabase
        .from('user_settings')
        .upsert({ user_id: session.user.id, ...patch, updated_at: new Date().toISOString() })
      if (error) throw error
    },
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: KEY })
      const previous = qc.getQueryData<UserSettings>(KEY)
      qc.setQueryData<UserSettings>(KEY, { ...(previous ?? DEFAULTS), ...patch })
      return { previous }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
