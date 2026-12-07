// 자동 실행, 항상 위, 전역 단축키. PC별 설정이라 DB가 아니라 이 PC에 저장해요.
import { isDesktop } from './window'

export const QUICK_ADD_SHORTCUT = 'Ctrl+Shift+Space'

export type DesktopOptions = { autostart: boolean; alwaysOnTop: boolean; shortcut: boolean }

const readFlag = (key: string) => localStorage.getItem(key) !== 'off' // 기본은 켜짐
const writeFlag = (key: string, on: boolean) => localStorage.setItem(key, on ? 'on' : 'off')

let onQuickAdd: () => void = () => {}

async function applyAlwaysOnTop(on: boolean): Promise<void> {
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  await getCurrentWindow().setAlwaysOnTop(on)
}

async function applyShortcut(on: boolean): Promise<void> {
  const { register, unregister, isRegistered } = await import('@tauri-apps/plugin-global-shortcut')
  if (await isRegistered(QUICK_ADD_SHORTCUT)) await unregister(QUICK_ADD_SHORTCUT)
  if (!on) return
  await register(QUICK_ADD_SHORTCUT, async (event) => {
    if (event.state !== 'Pressed') return
    const { getCurrentWindow } = await import('@tauri-apps/api/window')
    const win = getCurrentWindow()
    await win.unminimize()
    await win.show()
    await win.setFocus()
    onQuickAdd()
  })
}

let queue: Promise<unknown> = Promise.resolve()

/** 앱이 켜질 때 저장해 둔 설정을 적용해요. 단축키를 누르면 handler가 불려요. */
export function startDesktopFeatures(handler: () => void): void {
  if (!isDesktop()) return
  onQuickAdd = handler
  // 연달아 불려도 단축키가 두 번 등록되지 않게 순서대로 처리해요
  queue = queue
    .then(async () => {
      await applyAlwaysOnTop(readFlag('always-on-top'))
      await applyShortcut(readFlag('quick-add-shortcut'))
    })
    .catch((e) => console.warn('데스크톱 설정을 적용하지 못했어요', e))
}

export async function getDesktopOptions(): Promise<DesktopOptions> {
  const { isEnabled } = await import('@tauri-apps/plugin-autostart')
  return {
    autostart: await isEnabled(),
    alwaysOnTop: readFlag('always-on-top'),
    shortcut: readFlag('quick-add-shortcut'),
  }
}

export async function setDesktopOption(key: keyof DesktopOptions, on: boolean): Promise<void> {
  if (key === 'autostart') {
    const { enable, disable } = await import('@tauri-apps/plugin-autostart')
    await (on ? enable() : disable())
  } else if (key === 'alwaysOnTop') {
    await applyAlwaysOnTop(on)
    writeFlag('always-on-top', on)
  } else {
    await applyShortcut(on)
    writeFlag('quick-add-shortcut', on)
  }
}
