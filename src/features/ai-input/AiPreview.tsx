import { useState } from 'react'
import { LoadingDots } from '../../components/LoadingDots'
import { useTaskTypes } from '../settings/useTaskTypes'
import { useCreateTask } from '../tasks/useTaskMutations'
import { AiPreviewForm, type PreviewValues } from './AiPreviewForm'
import { parseErrorMessage } from './parseTask'
import { useAiParse } from './useAiParse'

type Props = { raw: string; onClose: (registered: boolean) => void }

// 한 줄 입력을 AI로 분석해서 보여주는 미리보기 창 (400px)
export function AiPreview({ raw, onClose }: Props) {
  const { data: types } = useTaskTypes()
  const [nonce] = useState(() => Date.now())
  const parse = useAiParse(raw, nonce, types?.map((t) => t.name) ?? [], !!types)
  const create = useCreateTask()

  const register = (v: PreviewValues) => {
    create.mutate({ ...v, source: parse.data ? 'ai' : 'manual', raw_input: raw })
    onClose(true)
  }

  const loading = !types || parse.isPending
  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-[rgba(25,31,40,0.4)] p-2"
      onKeyDown={(e) => e.key === 'Escape' && onClose(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-preview-title"
        className="max-h-full w-[400px] max-w-full overflow-y-auto rounded-[10px] bg-surface p-4 shadow-[0_8px_32px_rgba(25,31,40,0.12)]"
      >
        <h2 id="ai-preview-title" className="mb-4 text-[17px] font-bold">업무 미리보기</h2>
        {loading ? (
          <div className="py-8 text-center">
            <LoadingDots label="분석하는 중이에요" />
          </div>
        ) : (
          <AiPreviewForm
            raw={raw}
            ai={parse.data ?? null}
            types={types}
            notice={parse.isError ? parseErrorMessage(parse.error) : undefined}
            onCancel={() => onClose(false)}
            onSubmit={register}
          />
        )}
      </div>
    </div>
  )
}
