import { useEffect, useState } from 'react'
import { Checkbox } from '../../components/Checkbox'
import { getDesktopOptions, setDesktopOption, type DesktopOptions } from '../../platform/desktop'

const ITEMS: { key: keyof DesktopOptions; label: string }[] = [
  { key: 'autostart', label: 'PC를 켜면 자동으로 실행' },
  { key: 'alwaysOnTop', label: '항상 위에 두기' },
  { key: 'shortcut', label: 'Ctrl + Shift + Space로 입력창 열기' },
]

export function DesktopOptionsSection() {
  const [options, setOptions] = useState<DesktopOptions | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    getDesktopOptions().then(setOptions, () => setFailed(true))
  }, [])

  const toggle = async (key: keyof DesktopOptions) => {
    if (!options) return
    setFailed(false)
    try {
      await setDesktopOption(key, !options[key])
      setOptions({ ...options, [key]: !options[key] })
    } catch {
      setFailed(true)
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[13px] font-semibold">위젯 옵션</h2>
      {options &&
        ITEMS.map((item) => (
          <div key={item.key} className="flex items-center gap-2.5 text-[13px]">
            <Checkbox checked={options[item.key]} label={item.label} onChange={() => void toggle(item.key)} />
            <span>{item.label}</span>
          </div>
        ))}
      {failed && <p role="alert" className="text-[13px] text-overdue">설정을 바꾸지 못했어요.</p>}
    </section>
  )
}
