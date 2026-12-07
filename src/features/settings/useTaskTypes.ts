import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export type TaskType = {
  id: string
  name: string
  color: string
  sort_order: number
}

export function useTaskTypes() {
  return useQuery({
    queryKey: ['task_types'],
    queryFn: async (): Promise<TaskType[]> => {
      const { data, error } = await supabase
        .from('task_types')
        .select('id, name, color, sort_order')
        .order('sort_order')
      if (error) throw error
      return data
    },
  })
}
