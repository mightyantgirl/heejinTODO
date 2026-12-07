import type { Priority, TaskStatus } from '../types'

export type Filters = {
  types: string[] // 유형 id, 미분류는 'none'
  priorities: Priority[]
  statuses: TaskStatus[]
}

export const EMPTY_FILTERS: Filters = { types: [], priorities: [], statuses: [] }

export function hasFilter(f: Filters): boolean {
  return f.types.length + f.priorities.length + f.statuses.length > 0
}
