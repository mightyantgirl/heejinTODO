// 테마와 강조 색을 화면에 적용해요. 값은 <html>의 data-theme, data-accent로만 바꾸고
// 실제 색은 src/styles/tokens.css의 CSS 변수가 정해요.

export type Theme = 'system' | 'light' | 'dark'
export type AccentKey = 'blue' | 'purple' | 'green' | 'teal' | 'pink' | 'orange' | 'graphite'
export type Appearance = { accent: AccentKey; theme: Theme }

export const ACCENTS: { key: AccentKey; label: string }[] = [
  { key: 'blue', label: '블루' },
  { key: 'purple', label: '보라' },
  { key: 'green', label: '초록' },
  { key: 'teal', label: '청록' },
  { key: 'pink', label: '분홍' },
  { key: 'orange', label: '주황' },
  { key: 'graphite', label: '그래파이트' },
]

export const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: '시스템' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
]

export const DEFAULT_APPEARANCE: Appearance = { accent: 'blue', theme: 'system' }

const STORAGE_KEY = 'appearance'

export function toAccent(value: unknown): AccentKey {
  return ACCENTS.some((a) => a.key === value) ? (value as AccentKey) : 'blue'
}

export function toTheme(value: unknown): Theme {
  return THEMES.some((t) => t.value === value) ? (value as Theme) : 'system'
}

const media = window.matchMedia('(prefers-color-scheme: dark)')
let followSystem: (() => void) | null = null

export function applyAppearance({ accent, theme }: Appearance): void {
  const root = document.documentElement
  root.dataset.accent = accent

  if (followSystem) media.removeEventListener('change', followSystem)
  followSystem = null
  const resolve = () => (theme === 'system' ? (media.matches ? 'dark' : 'light') : theme)
  root.dataset.theme = resolve()
  if (theme === 'system') {
    followSystem = () => {
      root.dataset.theme = resolve()
    }
    media.addEventListener('change', followSystem)
  }

  // 다음에 열 때 첫 화면부터 같은 모습이도록 이 기기에 기억해 둬요.
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ accent, theme }))
  } catch {
    // 저장소를 못 써도 앱은 그대로 동작해요.
  }
}

/** 앱이 뜨자마자(로그인 전에도) 마지막에 쓴 모습을 적용해서 깜빡임을 줄여요. */
export function applyCachedAppearance(): void {
  let cached: Partial<Appearance> = {}
  try {
    cached = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Appearance>
  } catch {
    cached = {}
  }
  applyAppearance({ accent: toAccent(cached.accent), theme: toTheme(cached.theme) })
}
