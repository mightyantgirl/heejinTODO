import { useSortable } from '@dnd-kit/sortable'
import { BoardCard, type BoardCardProps } from './BoardCard'

type Props = Omit<BoardCardProps, 'rootRef' | 'style' | 'dimmed' | 'handle'>

// 드래그할 수 있는 카드. 손잡이(⋮⋮)를 잡고 끌어요. 제목·체크박스 클릭은 그대로 동작해요.
export function SortableBoardCard(props: Props) {
  const { task } = props
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: task.id.startsWith('temp-'), // 저장 중인 업무는 옮기지 않아요
  })

  return (
    <BoardCard
      {...props}
      rootRef={setNodeRef}
      dimmed={isDragging}
      style={{
        transform: transform ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)` : undefined,
        transition,
      }}
      handle={
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`${task.title} 옮기기`}
          className="-mr-1 grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded text-sub hover:bg-surface-sub"
        >
          <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="2.5" r="1" /><circle cx="8" cy="2.5" r="1" />
            <circle cx="4" cy="6" r="1" /><circle cx="8" cy="6" r="1" />
            <circle cx="4" cy="9.5" r="1" /><circle cx="8" cy="9.5" r="1" />
          </svg>
        </button>
      }
    />
  )
}
