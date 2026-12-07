import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { Task } from './types'

export const TASKS_KEY = ['tasks'] as const

const COLUMNS =
  'id, title, status, priority, type_id, start_date, due_date, memo, source, raw_input, sort_order, status_changed_at, done_at, created_at, updated_at'

// 삭제하지 않은 업무 중, 완료는 최근 7일 것만 가져와요.
export function useTasks() {
  return useQuery({
    queryKey: TASKS_KEY,
    queryFn: async (): Promise<Task[]> => {
      const since = new Date(Date.now() - 7 * 86_400_000).toISOString()
      const { data, error } = await supabase
        .from('tasks')
        .select(COLUMNS)
        .is('deleted_at', null)
        .or(`status.neq.done,done_at.gte.${since}`)
        .order('sort_order')
      if (error) throw error
      return data as Task[]
    },
  })
}

/** 위젯 정렬: 우선순위 → 마감일(없으면 맨 뒤) → 등록 순서 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority
    if (a.due_date !== b.due_date) {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return a.due_date < b.due_date ? -1 : 1
    }
    return a.sort_order - b.sort_order
  })
}
