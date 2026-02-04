import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { ProductionLine, ProductionLineWithFactory } from '@/lib/database.types'

export function useProductionLines(factoryId?: string) {
  return useQuery({
    queryKey: ['production-lines', factoryId],
    queryFn: async () => {
      let query = supabase
        .from('production_lines')
        .select('*, factory:factories(*)')
        .order('line_name')

      if (factoryId) {
        query = query.eq('factory_id', factoryId)
      }

      const { data, error } = await query

      if (error) throw error
      return data as ProductionLineWithFactory[]
    },
    enabled: factoryId !== undefined || factoryId === '',
  })
}

// CREATE Production Line
export function useCreateProductionLine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      factory_id: string
      line_name: string
      line_type: string
    }) => {
      const { data: result, error } = await supabase
        .from('production_lines')
        .insert({
          factory_id: data.factory_id,
          line_name: data.line_name,
          line_type: data.line_type,
        })
        .select()
        .single()

      if (error) throw error
      return result as ProductionLine
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-lines'] })
      toast.success('เพิ่มไลน์การผลิตสำเร็จ')
    },
    onError: (error) => {
      console.error('Create production line error:', error)
      toast.error('ไม่สามารถเพิ่มไลน์การผลิตได้')
    },
  })
}

// UPDATE Production Line
export function useUpdateProductionLine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string
      factory_id: string
      line_name: string
      line_type: string
    }) => {
      const { id, ...updateData } = data
      const { data: result, error } = await supabase
        .from('production_lines')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result as ProductionLine
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-lines'] })
      toast.success('อัปเดตไลน์การผลิตสำเร็จ')
    },
    onError: (error) => {
      console.error('Update production line error:', error)
      toast.error('ไม่สามารถอัปเดตไลน์การผลิตได้')
    },
  })
}

// DELETE Production Line
export function useDeleteProductionLine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('production_lines')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['production-lines'] })
      toast.success('ลบไลน์การผลิตสำเร็จ')
    },
    onError: (error) => {
      console.error('Delete production line error:', error)
      toast.error('ไม่สามารถลบไลน์การผลิตได้')
    },
  })
}
