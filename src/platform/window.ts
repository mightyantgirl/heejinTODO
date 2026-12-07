// 데스크톱(Tauri) 전용 기능은 이 폴더에서만 다뤄요. 다른 곳은 여기 함수만 불러요.
// 웹(브라우저)에서는 아무 일도 하지 않고 에러도 내지 않아요.

export type WindowMode = 'widget' | 'pill' | 'board'

type Size = { w: number; h: number }

// 창 크기(논리 픽셀). 처음 크기와, 손으로 줄일 수 있는 최소 크기
const SIZES: Record<WindowMode, Size> = {
  widget: { w: 360, h: 640 },
  pill: { w: 340, h: 96 },
  board: { w: 1280, h: 860 },
}
const MIN_SIZES: Record<WindowMode, Size> = {
  widget: { w: 340, h: 420 },
  pill: SIZES.pill,
  board: { w: 900, h: 560 },
}

let currentMode: WindowMode = 'widget'
let watching = false

const storageKey = (mode: WindowMode) => `window-size:${mode}`

function loadSize(mode: WindowMode): Size {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(mode)) ?? 'null') as Size | null
    if (mode !== 'pill' && saved && saved.w >= MIN_SIZES[mode].w && saved.h >= MIN_SIZES[mode].h) return saved
  } catch {
    // 저장된 값이 깨졌으면 처음 크기를 써요
  }
  return SIZES[mode]
}

// 손으로 바꾼 크기를 이 PC에 기억해요
function watchResize(): void {
  if (watching) return
  watching = true
  let timer: number | undefined
  window.addEventListener('resize', () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      const size = { w: window.innerWidth, h: window.innerHeight }
      // 최소화 등으로 최소보다 작아진 값은 저장하지 않아요
      // 최대화한 크기는 기억하지 않아요
      if (size.w >= window.screen.availWidth && size.h >= window.screen.availHeight) return
      if (currentMode === 'pill' || size.w < MIN_SIZES[currentMode].w || size.h < MIN_SIZES[currentMode].h) return
      localStorage.setItem(storageKey(currentMode), JSON.stringify(size))
    }, 200)
  })
}

export function isDesktop(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

/** 데스크톱이면 <html data-platform="desktop">을 달아서 CSS가 투명 배경 등을 맞춰요. */
export function markPlatform(): void {
  if (isDesktop()) document.documentElement.dataset.platform = 'desktop'
}

/** 창을 위젯·알약·보드 크기로 바꿔요. 웹에서는 아무것도 하지 않아요. */
export async function setWindowMode(mode: WindowMode): Promise<void> {
  if (!isDesktop()) return
  try {
    const { getCurrentWindow, LogicalSize } = await import('@tauri-apps/api/window')
    const win = getCurrentWindow()
    const size = loadSize(mode)
    const min = MIN_SIZES[mode]
    currentMode = mode
    await win.unmaximize()
    await win.setMinSize(null) // 알약으로 줄일 때 이전 최소 크기에 걸리지 않게 먼저 풀어요
    await win.setResizable(mode !== 'pill')
    await win.setSize(new LogicalSize(size.w, size.h))
    await win.setMinSize(new LogicalSize(min.w, min.h))
    if (mode === 'board') await win.center()
    watchResize()
  } catch (e) {
    console.warn('창 크기를 바꾸지 못했어요', e)
  }
}

export async function toggleMaximizeWindow(): Promise<void> {
  if (!isDesktop()) return
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  await getCurrentWindow().toggleMaximize()
}

export async function closeWindow(): Promise<void> {
  if (!isDesktop()) return
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  await getCurrentWindow().close()
}
