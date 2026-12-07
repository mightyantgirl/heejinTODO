import { useEffect } from 'react'
import { applyAppearance } from '../../lib/appearance'
import { useUserSettings } from './useUserSettings'

// 저장된 테마·강조 색을 화면에 반영해요. (화면에 그리는 건 없어요)
export function AppearanceSync() {
  const { data } = useUserSettings()
  const accent = data?.accent
  const theme = data?.theme
  useEffect(() => {
    if (accent && theme) applyAppearance({ accent, theme })
  }, [accent, theme])
  return null
}
