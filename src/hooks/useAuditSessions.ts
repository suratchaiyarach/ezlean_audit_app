import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type {
  AuditSessionWithRelations,
  AuditResponse,
} from '@/lib/database.types'

export function useAuditSession(id?: string) {
  return useQuery({
    queryKey: ['audit-session', id],
    queryFn: async () => {
      if (!id) return null

      const { data: session, error: sessionError } = await supabase
        .from('audit_sessions')
        .select('*, production_line:production_lines(*, factory:factories(*))')
        .eq('id', id)
        .single()

      if (sessionError) throw sessionError

      const { data: responses, error: responsesError } = await supabase
        .from('audit_responses')
        .select('*')
        .eq('session_id', id)

      if (responsesError) throw responsesError

      return {
        session: session as AuditSessionWithRelations,
        responses: responses as AuditResponse[],
      }
    },
    enabled: !!id,
  })
}

export function useCreateAuditSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      lineId: string
      auditorName: string
      auditDate: string
      shift: 'morning' | 'afternoon' | 'night'
      status: 'in_progress' | 'completed'
      totalScore: number
      percentage: number
      itemCount: number
      responses: Array<{
        itemId: string
        score: 0 | 1 | 2
        note?: string
        photoUrl?: string
      }>
    }) => {
      // Create audit session
      const { data: session, error: sessionError } = await supabase
        .from('audit_sessions')
        .insert({
          line_id: data.lineId,
          auditor_name: data.auditorName,
          audit_date: data.auditDate,
          shift: data.shift,
          status: data.status,
          total_score: data.totalScore,
          percentage: data.percentage,
          item_count: data.itemCount,
        })
        .select()
        .single()

      if (sessionError) throw sessionError

      // Create audit responses
      const responses = data.responses.map((response) => ({
        session_id: session.id,
        item_id: response.itemId,
        score: response.score,
        note: response.note || null,
        photo_url: response.photoUrl || null,
      }))

      const { error: responsesError } = await supabase
        .from('audit_responses')
        .insert(responses)

      if (responsesError) throw responsesError

      return session
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-sessions'] })
      toast.success('บันทึกการตรวจประเมินสำเร็จ')
    },
    onError: (error) => {
      console.error('Error creating audit session:', error)
      toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
    },
  })
}

export function useUpdateAuditSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string
      lineId: string
      auditorName: string
      auditDate: string
      shift: 'morning' | 'afternoon' | 'night'
      status: 'in_progress' | 'completed'
      totalScore: number
      percentage: number
      itemCount: number
      responses: Array<{
        itemId: string
        score: 0 | 1 | 2
        note?: string
        photoUrl?: string
      }>
    }) => {
      // Update audit session
      const { error: sessionError } = await supabase
        .from('audit_sessions')
        .update({
          line_id: data.lineId,
          auditor_name: data.auditorName,
          audit_date: data.auditDate,
          shift: data.shift,
          status: data.status,
          total_score: data.totalScore,
          percentage: data.percentage,
          item_count: data.itemCount,
        })
        .eq('id', data.id)

      if (sessionError) throw sessionError

      // Delete existing responses
      const { error: deleteError } = await supabase
        .from('audit_responses')
        .delete()
        .eq('session_id', data.id)

      if (deleteError) throw deleteError

      // Insert new responses
      const responses = data.responses.map((response) => ({
        session_id: data.id,
        item_id: response.itemId,
        score: response.score,
        note: response.note || null,
        photo_url: response.photoUrl || null,
      }))

      const { error: responsesError } = await supabase
        .from('audit_responses')
        .insert(responses)

      if (responsesError) throw responsesError

      return data.id
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['audit-session', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['audit-sessions'] })
      toast.success('อัปเดตการตรวจประเมินสำเร็จ')
    },
    onError: (error) => {
      console.error('Error updating audit session:', error)
      toast.error('เกิดข้อผิดพลาดในการอัปเดตข้อมูล')
    },
  })
}

export function useDeleteAuditSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('audit_sessions')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-sessions'] })
      toast.success('ลบการตรวจประเมินสำเร็จ')
    },
    onError: (error) => {
      console.error('Error deleting audit session:', error)
      toast.error('เกิดข้อผิดพลาดในการลบข้อมูล')
    },
  })
}
