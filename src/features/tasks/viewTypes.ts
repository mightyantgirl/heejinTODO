import type { TaskType } from '../settings/useTaskTypes'
import type { Task, TaskStatus } from './types'

// 목록형·섹션형이 같이 받는 값
export type ViewProps = {
  tasks: Task[]
  typeById: Map<string, TaskType>
  today: string
  onComplete: (id: string) => void
  onStatusChange: (id: string, status: TaskStatus) => void
  onOpen: (id: string) => void
}
