import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { NewTask, Task, TaskPatch } from './types'
import { TASKS_KEY } from './useTasks'

// 낙관적 업데이트: 서버 응답을 기다리지 않고 화면부터 바꾸고, 실패하면 되돌려요.
function useOptimistic<V>(apply: (tasks: Task[], vars: V) => Task[], request: (vars: V) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: request,
    onMutate: async (vars: V) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY })
      const previous = qc.getQueryData<Task[]>(TASKS_KEY)
      if (previous) qc.setQueryData<Task[]>(TASKS_KEY, apply(previous, vars))
      return { previous }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(TASKS_KEY, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  })
}

/** AI 결과를 고쳐서 등록한 경우에 같이 보내는 값 (ai_corrections에 저장) */
export type AiCorrection = { ai_output: unknown; final_output: unknown }

export function useCreateTask() {
  return useOptimistic<NewTask & { correction?: AiCorrection }>(
    (tasks, { correction: _correction, ...input }) => {
      const now = new Date().toISOString()
      const temp: Task = {
        id: `temp-${crypto.randomUUID()}`,
        status: 'todo',
        priority: 3,
        type_id: null,
        start_date: null,
        due_date: null,
        memo: null,
        source: 'manual',
        raw_input: null,
        sort_order: Date.now(),
        status_changed_at: now,
        done_at: input.status === 'done' ? now : null,
        created_at: now,
        updated_at: now,
        ...input,
      } as Task
      return [...tasks, temp]
    },
    async ({ correction, ...input }) => {
      // 같은 상태 칸 맨 아래에 놓이도록 sort_order에 현재 시각을 써요.
      const { data, error } = await supabase
        .from('tasks')
        .insert({ ...input, sort_order: Date.now() })
        .select('id')
        .single()
      if (error) throw error
      if (correction && input.raw_input) {
        // 수정 기록이 실패해도 업무 등록은 그대로 성공으로 둬요.
        await supabase.from('ai_corrections').insert({
          task_id: data.id,
          raw_input: input.raw_input,
          ai_output: correction.ai_output,
          final_output: correction.final_output,
        })
      }
    },
  )
}

export function useUpdateTask() {
  return useOptimistic<{ id: string; patch: TaskPatch }>(
    (tasks, { id, patch }) =>
      tasks.map((t) => {
        if (t.id !== id) return t
        const next = { ...t, ...patch } as Task
        if (patch.status && patch.status !== t.status) {
          const now = new Date().toISOString()
          next.status_changed_at = now
          next.done_at = patch.status === 'done' ? now : null
        }
        return next
      }),
    async ({ id, patch }) => {
      const { error } = await supabase.from('tasks').update(patch).eq('id', id)
      if (error) throw error
    },
  )
}

/** 소프트 삭제: 행을 지우지 않고 deleted_at만 채워요. */
export function useDeleteTask() {
  return useOptimistic<string>(
    (tasks, id) => tasks.filter((t) => t.id !== id),
    async (id) => {
      const { error } = await supabase
        .from('tasks')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
  )
}
