import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { AuditCategory, AuditItem, AuditItemWithCategory } from '@/lib/database.types'

export type AuditCategoryWithItems = AuditCategory & {
  items: AuditItem[]
}

export function useAuditItems() {
  return useQuery({
    queryKey: ['audit-items'],
    queryFn: async () => {
      // Fetch categories
      const { data: categories, error: categoriesError } = await supabase
        .from('audit_categories')
        .select('*')
        .order('order')

      if (categoriesError) throw categoriesError

      // Fetch items
      const { data: items, error: itemsError } = await supabase
        .from('audit_items')
        .select('*')
        .order('order')

      if (itemsError) throw itemsError

      // Group items by category
      const categoriesWithItems: AuditCategoryWithItems[] = categories.map(
        (category) => ({
          ...category,
          items: items.filter((item) => item.category_id === category.id),
        })
      )

      return categoriesWithItems
    },
  })
}

export function useAuditItemsList() {
  return useQuery({
    queryKey: ['audit-items-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_items')
        .select('*, category:audit_categories(*)')
        .order('order')

      if (error) throw error
      return data as AuditItemWithCategory[]
    },
  })
}

// CREATE Audit Item
export function useCreateAuditItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      category_id: string
      item_number: number
      description: string
      criteria: string
      method: string
      order: number
    }) => {
      const { data: result, error } = await supabase
        .from('audit_items')
        .insert(data)
        .select()
        .single()

      if (error) throw error
      return result as AuditItem
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-items'] })
      toast.success('เพิ่มรายการตรวจสอบสำเร็จ')
    },
    onError: (error) => {
      console.error('Create audit item error:', error)
      toast.error('ไม่สามารถเพิ่มรายการตรวจสอบได้')
    },
  })
}

// UPDATE Audit Item
export function useUpdateAuditItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string
      category_id: string
      item_number: number
      description: string
      criteria: string
      method: string
      order: number
    }) => {
      const { id, ...updateData } = data
      const { data: result, error } = await supabase
        .from('audit_items')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result as AuditItem
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-items'] })
      toast.success('อัปเดตรายการตรวจสอบสำเร็จ')
    },
    onError: (error) => {
      console.error('Update audit item error:', error)
      toast.error('ไม่สามารถอัปเดตรายการตรวจสอบได้')
    },
  })
}

// DELETE Audit Item
export function useDeleteAuditItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error} = await supabase
        .from('audit_items')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-items'] })
      toast.success('ลบรายการตรวจสอบสำเร็จ')
    },
    onError: (error) => {
      console.error('Delete audit item error:', error)
      toast.error('ไม่สามารถลบรายการตรวจสอบได้')
    },
  })
}
