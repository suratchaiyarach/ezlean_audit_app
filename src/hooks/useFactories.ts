import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Factory } from '@/lib/database.types'

export function useFactories() {
  return useQuery({
    queryKey: ['factories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('factories')
        .select('*')
        .order('factory_code')

      if (error) throw error
      return data as Factory[]
    },
  })
}
