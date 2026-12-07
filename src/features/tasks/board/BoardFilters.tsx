import { FilterChip } from '../../../components/FilterChip'
import type { TaskType } from '../../settings/useTaskTypes'
import { STATUS_LABEL, TASK_STATUSES, type Priority } from '../types'
import { EMPTY_FILTERS, hasFilter, type Filters } from './filters'

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="mr-1 text-[12px] font-medium text-sub">{label}</span>
      {children}
    </div>
  )
}

type Props = { filters: Filters; types: TaskType[]; onChange: (f: Filters) => void }

export function BoardFilters({ filters, types, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <Group label="유형">
        {types.map((t) => (
          <FilterChip
            key={t.id}
            label={t.name}
            active={filters.types.includes(t.id)}
            onToggle={() => onChange({ ...filters, types: toggle(filters.types, t.id) })}
          />
        ))}
        <FilterChip
          label="미분류"
          active={filters.types.includes('none')}
          onToggle={() => onChange({ ...filters, types: toggle(filters.types, 'none') })}
        />
      </Group>
      <Group label="우선순위">
        {([1, 2, 3, 4] as Priority[]).map((p) => (
          <FilterChip
            key={p}
            label={`P${p}`}
            active={filters.priorities.includes(p)}
            onToggle={() => onChange({ ...filters, priorities: toggle(filters.priorities, p) })}
          />
        ))}
      </Group>
      <Group label="상태">
        {TASK_STATUSES.map((s) => (
          <FilterChip
            key={s}
            label={STATUS_LABEL[s]}
            active={filters.statuses.includes(s)}
            onToggle={() => onChange({ ...filters, statuses: toggle(filters.statuses, s) })}
          />
        ))}
      </Group>
      {hasFilter(filters) && (
        <button type="button" onClick={() => onChange(EMPTY_FILTERS)} className="self-start text-[13px] text-sub underline">
          필터 모두 끄기
        </button>
      )}
    </div>
  )
}
