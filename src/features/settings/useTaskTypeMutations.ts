import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { TaskType } from './useTaskTypes'

const COLORS = ['yellow', 'purple', 'green', 'teal', 'blue', 'pink', 'orange', 'grey']

export function useCreateTaskType(existing: TaskType[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (name: string): Promise<TaskType> => {
      const used = new Set(existing.map((t) => t.color))
      const color = COLORS.find((c) => !used.has(c)) ?? COLORS[existing.length % COLORS.length]
      const sort_order = existing.reduce((max, t) => Math.max(max, t.sort_order), 0) + 1
      const { data, error } = await supabase
        .from('task_types')
        .insert({ name, color, sort_order })
        .select('id, name, color, sort_order')
        .single()
      if (error) throw error
      return data as TaskType
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['task_types'] }),
  })
}
