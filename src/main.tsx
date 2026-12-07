import { applyOpacity, loadOpacity } from './platform/opacity'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyCachedAppearance } from './lib/appearance'
import { markPlatform } from './platform/window'

markPlatform()
applyOpacity(loadOpacity())
applyCachedAppearance() // 첫 화면부터 마지막에 쓴 테마·강조 색으로 그려요

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
