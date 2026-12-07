import { useContext } from 'react'
import { OpacitySlider } from './OpacitySlider'
import { closeWindow, isDesktop, toggleMaximizeWindow } from '../platform/window'
import { MinimizeContext } from './minimize-context'

const BUTTON = 'flex h-7 w-9 items-center justify-center text-sub transition-colors duration-[120ms] hover:bg-surface-sub'

// 데스크톱 창 오른쪽 위의 최소화·최대화·닫기. 웹에서는 안 보여요.
export function TitleBar() {
  const minimize = useContext(MinimizeContext)
  if (!isDesktop()) return null

  return (
    <div data-tauri-drag-region className="flex shrink-0 items-center">
      <OpacitySlider />
      <div data-tauri-drag-region className="h-7 flex-1" />
      <button type="button" onClick={minimize} aria-label="최소화" className={BUTTON}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 5h10" stroke="currentColor" /></svg>
      </button>
      <button type="button" onClick={() => void toggleMaximizeWindow()} aria-label="최대화" className={BUTTON}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M.5.5h9v9h-9z" fill="none" stroke="currentColor" /></svg>
      </button>
      <button type="button" onClick={() => void closeWindow()} aria-label="닫기" className={BUTTON}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0l10 10M10 0L0 10" stroke="currentColor" /></svg>
      </button>
    </div>
  )
}
