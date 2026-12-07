import { IconButton } from '../../components/IconButton'
import { TitleBar } from '../../components/TitleBar'
import type { ReactNode } from 'react'
import { useAuth } from '../../app/auth-context'
import { ChipGroup } from '../../components/ChipGroup'
import { THEMES } from '../../lib/appearance'
import { isDesktop } from '../../platform/window'
import { DesktopOptionsSection } from './DesktopOptionsSection'
import { AccentPicker } from './AccentPicker'
import { TaskTypeManager } from './TaskTypeManager'
import { useUpdateSettings, useUserSettings } from './useUserSettings'

const FRAME =
  'widget-frame mx-auto my-8 flex h-[640px] max-h-[calc(100vh-4rem)] w-[360px] flex-col overflow-hidden rounded-[10px] border border-line bg-surface shadow-[0_8px_32px_rgba(25,31,40,0.12)]'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[13px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function SettingsPage({ onBack }: { onBack: () => void }) {
  const { session, signOut } = useAuth()
  const { data: settings } = useUserSettings()
  const update = useUpdateSettings()

  return (
    <main className={FRAME}>
      <TitleBar />
      <header data-tauri-drag-region className="flex items-center justify-between px-4 pb-2 pt-4">
        <h1 data-tauri-drag-region className="text-[17px] font-bold">설정</h1>
        <IconButton icon="back" label="돌아가기" onClick={onBack} />
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-4 py-4">
        {settings && (
          <>
            <Section title="테마">
              <ChipGroup
                label="테마"
                options={THEMES}
                value={settings.theme}
                onChange={(theme) => update.mutate({ theme })}
              />
            </Section>
            <Section title="강조 색">
              <AccentPicker value={settings.accent} onChange={(accent) => update.mutate({ accent })} />
            </Section>
          </>
        )}
        {update.isError && (
          <p role="alert" className="text-[13px] text-overdue">저장하지 못했어요. 잠시 후 다시 시도해 주세요.</p>
        )}

        <Section title="업무 유형">
          <TaskTypeManager />
        </Section>

        {isDesktop() && <DesktopOptionsSection />}

        <Section title="계정">
          <p className="text-[13px] text-sub">{session?.user.email}</p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="h-10 self-start rounded-input border border-line px-4 text-[13px]"
          >
            로그아웃하기
          </button>
        </Section>
      </div>
    </main>
  )
}
