import { STATUS_LABEL, TASK_STATUSES, type TaskStatus } from './types'

type Props = { value: TaskStatus; label: string; disabled?: boolean; onChange: (status: TaskStatus) => void }

// 지금 단계를 작게 보여주고, 누르면 5단계 중에서 골라요. (브라우저 기본 select라 키보드로도 돼요)
export function StatusSelect({ value, label, disabled, onChange }: Props) {
  return (
    <select
      value={value}
      aria-label={label}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as TaskStatus)}
      className="h-6 shrink-0 cursor-pointer appearance-none rounded-[6px] border border-line bg-surface px-1.5 text-center text-[12px] text-sub"
    >
      {TASK_STATUSES.map((s) => (
        <option key={s} value={s} className="bg-surface text-text">
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  )
}
