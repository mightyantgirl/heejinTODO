import { TASK_STATUSES, type Task, type TaskPatch, type TaskStatus } from '../types'

export type Columns = Record<TaskStatus, Task[]>

function isStatus(id: string): id is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(id)
}

function columnOf(columns: Columns, id: string): TaskStatus | undefined {
  return TASK_STATUSES.find((s) => columns[s].some((t) => t.id === id))
}

/**
 * 카드를 놓았을 때 DB에 보낼 값을 계산해요. 바뀔 게 없으면 null.
 * columns: 화면에 보이는 순서 그대로의 열별 업무
 * overId: 놓은 자리의 대상 (다른 카드의 id 또는 열의 상태 이름)
 */
export function computeMove(columns: Columns, activeId: string, overId: string): TaskPatch | null {
  const from = columnOf(columns, activeId)
  const to = isStatus(overId) ? overId : columnOf(columns, overId)
  if (!from || !to) return null

  // 완료 열은 최근 완료 순으로 보여줘서 순서를 따로 정하지 않아요.
  if (to === 'done') return from === 'done' ? null : { status: 'done' }

  const list = columns[to].filter((t) => t.id !== activeId)
  let index: number
  if (isStatus(overId)) {
    index = list.length // 열의 빈 곳에 놓으면 맨 아래
  } else {
    const overIndex = list.findIndex((t) => t.id === overId)
    if (from === to) {
      const original = columns[to]
      const activeAt = original.findIndex((t) => t.id === activeId)
      const overAt = original.findIndex((t) => t.id === overId)
      if (activeAt === overAt) return null
      index = activeAt < overAt ? overIndex + 1 : overIndex // 아래로 끌면 대상 뒤, 위로 끌면 앞
    } else {
      index = overIndex
    }
  }

  if (from === to && index === columns[to].findIndex((t) => t.id === activeId)) return null

  const prev = list[index - 1]?.sort_order
  const next = list[index]?.sort_order
  const sort_order =
    prev !== undefined && next !== undefined ? (prev + next) / 2
    : prev !== undefined ? prev + 1
    : next !== undefined ? next - 1
    : Date.now()

  return from === to ? { sort_order } : { status: to, sort_order }
}
