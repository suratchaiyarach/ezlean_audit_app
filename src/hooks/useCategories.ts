import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AuditCategory } from '@/lib/database.types'

export function useCategories() {
  return useQuery({
    queryKey: ['audit-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_categories')
        .select('*')
        .order('order')

      if (error) throw error
      return data as AuditCategory[]
    },
  })
}
