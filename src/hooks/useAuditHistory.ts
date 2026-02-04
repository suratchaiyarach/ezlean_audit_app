import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AuditSessionWithRelations } from '@/lib/database.types'

export interface AuditHistoryFilters {
  factoryId?: string
  lineId?: string
  auditorName?: string
  startDate?: string
  endDate?: string
  status?: string
  performanceLevel?: string
  limit?: number
  offset?: number
}

export function useAuditHistory(filters?: AuditHistoryFilters) {
  return useQuery({
    queryKey: ['audit-history', filters],
    queryFn: async () => {
      let query = supabase
        .from('audit_sessions')
        .select(`
          *,
          production_line:production_lines(
            *,
            factory:factories(*)
          )
        `)
        .eq('status', 'completed') // Only show completed audits by default
        .order('audit_date', { ascending: false })

      // Apply filters
      if (filters?.factoryId) {
        query = query.eq('production_line.factory_id', filters.factoryId)
      }

      if (filters?.lineId) {
        query = query.eq('line_id', filters.lineId)
      }

      if (filters?.auditorName) {
        query = query.ilike('auditor_name', `%${filters.auditorName}%`)
      }

      if (filters?.startDate) {
        query = query.gte('audit_date', filters.startDate)
      }

      if (filters?.endDate) {
        query = query.lte('audit_date', filters.endDate)
      }

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      // Apply performance level filter
      if (filters?.performanceLevel) {
        switch (filters.performanceLevel) {
          case 'red':
            query = query.lt('percentage', 80)
            break
          case 'yellow':
            query = query.gte('percentage', 80).lt('percentage', 100)
            break
          case 'green':
            query = query.eq('percentage', 100)
            break
          case 'blue':
            query = query.gt('percentage', 100)
            break
        }
      }

      // Pagination
      if (filters?.limit) {
        query = query.limit(filters.limit)
      }

      if (filters?.offset) {
        query = query.range(
          filters.offset,
          filters.offset + (filters.limit || 25) - 1
        )
      }

      const { data, error } = await query

      if (error) throw error
      return data as AuditSessionWithRelations[]
    },
  })
}

export function useAuditCount(filters?: Omit<AuditHistoryFilters, 'limit' | 'offset'>) {
  return useQuery({
    queryKey: ['audit-count', filters],
    queryFn: async () => {
      let query = supabase
        .from('audit_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')

      // Apply same filters as useAuditHistory
      if (filters?.factoryId) {
        query = query.eq('production_line.factory_id', filters.factoryId)
      }

      if (filters?.lineId) {
        query = query.eq('line_id', filters.lineId)
      }

      if (filters?.auditorName) {
        query = query.ilike('auditor_name', `%${filters.auditorName}%`)
      }

      if (filters?.startDate) {
        query = query.gte('audit_date', filters.startDate)
      }

      if (filters?.endDate) {
        query = query.lte('audit_date', filters.endDate)
      }

      const { count, error } = await query

      if (error) throw error
      return count || 0
    },
  })
}
