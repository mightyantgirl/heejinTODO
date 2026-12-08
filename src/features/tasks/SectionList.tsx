import { TaskRow } from './TaskRow'
import { STATUS_LABEL, TASK_STATUSES, type Task } from './types'
import { sortTasks } from './useTasks'
import type { ViewProps } from './viewTypes'

const SECTIONS: { key: string; title: string; match: (t: Task, today: string) => boolean }[] = [
  { key: 'due', title: '마감 지남·오늘', match: (t, today) => !!t.due_date && t.due_date <= today },
  // 마감 묶음 아래는 보드의 열과 같은 순서예요. 완료는 목록형의 완료 탭에서 봐요.
  ...TASK_STATUSES.filter((s) => s !== 'done').map((s) => ({
    key: s,
    title: STATUS_LABEL[s],
    match: (t: Task) => t.status === s,
  })),
]

// 한 업무는 위에서부터 처음 맞는 섹션에만 나와요. (같은 업무가 두 번 보이지 않게)
export function SectionList({ tasks, typeById, today, onComplete, onStatusChange, onOpen }: ViewProps) {
  const groups = new Map<string, Task[]>(SECTIONS.map((s) => [s.key, []]))
  for (const t of tasks) {
    if (t.status === 'done') continue
    const section = SECTIONS.find((s) => s.match(t, today))
    if (section) groups.get(section.key)?.push(t)
  }

  const visible = SECTIONS.filter((s) => (groups.get(s.key)?.length ?? 0) > 0)

  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-2">
      {visible.length === 0 && <p className="p-4 text-sub">남은 업무가 없어요</p>}
      {visible.map((s) => {
        const items = sortTasks(groups.get(s.key) ?? [])
        return (
          <section key={s.key} aria-label={s.title}>
            <h2 className="flex items-center gap-1.5 px-4 pb-1 pt-4 text-[13px] font-semibold">
              {s.title}
              <span className="font-normal text-sub">{items.length}</span>
            </h2>
            <ul>
              {items.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  type={task.type_id ? typeById.get(task.type_id) : undefined}
                  today={today}
                  onComplete={onComplete}
                  onStatusChange={onStatusChange}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
