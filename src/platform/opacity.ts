// 위젯 투명도. PC별 설정이라 이 PC에 저장해요. 데스크톱 창이 투명해서 CSS만으로 뒤가 비쳐요.
import { isDesktop } from './window'

export const MIN_OPACITY = 40 // 너무 흐려서 못 찾는 일이 없게
const KEY = 'window-opacity'

export function loadOpacity(): number {
  const saved = Number(localStorage.getItem(KEY))
  return saved >= MIN_OPACITY && saved <= 100 ? saved : 100
}

export function applyOpacity(percent: number): void {
  if (!isDesktop()) return
  document.documentElement.style.setProperty('--window-opacity', String(percent / 100))
  localStorage.setItem(KEY, String(percent))
}
