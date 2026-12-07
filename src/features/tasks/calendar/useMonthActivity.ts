import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import { addMonths, kstStartIso, toKstDateKey, type DateKey } from '../../../lib/date'
import type { TaskStatus } from '../types'

export type Activity = { taskId: string; title: string; status: TaskStatus }

type Row = {
  task_id: string
  from_status: TaskStatus | null
  to_status: TaskStatus
  created_at: string
  tasks: { title: string }
}

// 상태 변경 이력(task_events)을 날짜별로 묶어요. 한 업무는 하루에 한 번, 마지막 상태로 보여요.
export function useMonthActivity(month: string) {
  return useQuery({
    queryKey: ['activity', month],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_events')
        .select('task_id, from_status, to_status, created_at, tasks!inner(title)')
        .is('tasks.deleted_at', null)
        .gte('created_at', kstStartIso(`${month}-01`))
        .lt('created_at', kstStartIso(`${addMonths(month, 1)}-01`))
        .order('created_at')
      if (error) throw error

      const days = new Map<DateKey, Map<string, Activity>>()
      for (const row of data as unknown as Row[]) {
        // 새로 등록만 한 건 "진행"이 아니라서 빼요 (완료 상태로 등록한 건 포함)
        if (row.from_status === null && row.to_status !== 'done') continue
        const key = toKstDateKey(row.created_at)
        const day = days.get(key) ?? new Map<string, Activity>()
        day.set(row.task_id, { taskId: row.task_id, title: row.tasks.title, status: row.to_status })
        days.set(key, day)
      }
      return days
    },
  })
}
