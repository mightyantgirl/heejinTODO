import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { TAG_COLORS } from './taskTypeColors'
import type { TaskType } from './useTaskTypes'

const KEY = ['task_types'] as const

export function useCreateTaskType(existing: TaskType[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (name: string): Promise<TaskType> => {
      const used = new Set(existing.map((t) => t.color))
      const color = TAG_COLORS.find((c) => !used.has(c.key))?.key ?? TAG_COLORS[existing.length % TAG_COLORS.length].key
      const sort_order = existing.reduce((max, t) => Math.max(max, t.sort_order), 0) + 1
      const { data, error } = await supabase
        .from('task_types')
        .insert({ name, color, sort_order })
        .select('id, name, color, sort_order')
        .single()
      if (error) throw error
      return data as TaskType
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

// 화면부터 바꾸고 실패하면 되돌려요.
function useOptimisticTypes<V>(
  apply: (list: TaskType[], vars: V) => TaskType[],
  request: (vars: V) => Promise<void>,
  alsoRefreshTasks = false,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: request,
    onMutate: async (vars: V) => {
      await qc.cancelQueries({ queryKey: KEY })
      const previous = qc.getQueryData<TaskType[]>(KEY)
      if (previous) qc.setQueryData<TaskType[]>(KEY, apply(previous, vars))
      return { previous }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: KEY })
      // 유형을 지우면 DB가 업무의 유형을 비워요(미분류). 업무 목록도 다시 읽어요.
      if (alsoRefreshTasks) void qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTaskType() {
  return useOptimisticTypes<{ id: string; patch: Partial<Pick<TaskType, 'name' | 'color'>> }>(
    (list, { id, patch }) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    async ({ id, patch }) => {
      const { error } = await supabase.from('task_types').update(patch).eq('id', id)
      if (error) throw error
    },
  )
}

export function useDeleteTaskType() {
  return useOptimisticTypes<string>(
    (list, id) => list.filter((t) => t.id !== id),
    async (id) => {
      const { error } = await supabase.from('task_types').delete().eq('id', id)
      if (error) throw error
    },
    true,
  )
}

/** 새 순서(배열)를 받아 1, 2, 3… 으로 다시 번호를 매겨요. 바뀐 행만 저장해요. */
export function useReorderTaskTypes() {
  return useOptimisticTypes<TaskType[]>(
    (_list, next) => next.map((t, i) => ({ ...t, sort_order: i + 1 })),
    async (next) => {
      const results = await Promise.all(
        next.map((t, i) =>
          t.sort_order === i + 1
            ? Promise.resolve({ error: null })
            : supabase.from('task_types').update({ sort_order: i + 1 }).eq('id', t.id),
        ),
      )
      const failed = results.find((r) => r.error)
      if (failed?.error) throw failed.error
    },
  )
}
