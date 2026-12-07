import type { DateKey } from '../../lib/date'

export const TASK_STATUSES = ['todo', 'doing', 'confirming', 'confirmed', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: '할 일',
  doing: '진행중',
  confirming: '컨펌중',
  confirmed: '컨펌완료',
  done: '완료',
}

export type Priority = 1 | 2 | 3 | 4

export type Task = {
  id: string
  title: string
  status: TaskStatus
  priority: Priority
  type_id: string | null
  start_date: DateKey | null
  due_date: DateKey | null
  memo: string | null
  source: 'manual' | 'ai'
  raw_input: string | null
  sort_order: number
  status_changed_at: string
  done_at: string | null
  created_at: string
  updated_at: string
}

/** 새 업무를 만들 때 보내는 값. 나머지는 DB 기본값이 채워요. */
export type NewTask = Pick<Task, 'title'> &
  Partial<
    Pick<Task, 'status' | 'priority' | 'type_id' | 'start_date' | 'due_date' | 'memo' | 'source' | 'raw_input'>
  >

/** 수정할 때 보내는 값 */
export type TaskPatch = Partial<
  Pick<Task, 'title' | 'status' | 'priority' | 'type_id' | 'start_date' | 'due_date' | 'memo' | 'sort_order'>
>
