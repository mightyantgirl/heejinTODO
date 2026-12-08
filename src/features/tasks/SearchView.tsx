import { IconButton } from '../../components/IconButton'
import { TaskRow } from './TaskRow'
import { sortTasks } from './useTasks'
import type { ViewProps } from './viewTypes'

type Props = ViewProps & { query: string; onQuery: (q: string) => void; onBack: () => void }

// 제목, 메모, 유형 이름에서 찾아요. 완료한 업무는 최근 7일 것만 들어 있어요.
export function SearchView({ query, onQuery, onBack, tasks, typeById, today, onComplete, onStatusChange, onOpen }: Props) {
  const keyword = query.trim().toLowerCase()
  const results = keyword
    ? sortTasks(
        tasks.filter((t) =>
          [t.title, t.memo, t.type_id ? typeById.get(t.type_id)?.name : null].some((v) => v?.toLowerCase().includes(keyword)),
        ),
      )
    : []

  return (
    <>
      <header data-tauri-drag-region className="flex items-center gap-1 pb-2 pl-2 pr-3 pt-2">
        <IconButton icon="back" label="목록으로 돌아가기" onClick={onBack} />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onBack()}
          placeholder="업무 검색"
          aria-label="업무 검색"
          className="h-9 min-w-0 flex-1 rounded-input bg-surface-sub px-3 text-[13px] outline-none"
        />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {!keyword && <p className="p-4 text-sub">제목, 메모, 유형으로 찾을 수 있어요</p>}
        {keyword && results.length === 0 && <p className="p-4 text-sub">찾는 업무가 없어요</p>}
        <ul>
          {results.map((task) => (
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
      </div>
    </>
  )
}
