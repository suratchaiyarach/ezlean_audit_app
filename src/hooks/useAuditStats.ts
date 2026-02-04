import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { subDays, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns'
import type { AuditHistoryFilters } from './useAuditHistory'

export function useAuditStats(filters?: Omit<AuditHistoryFilters, 'limit' | 'offset'>) {
  return useQuery({
    queryKey: ['audit-stats', filters],
    queryFn: async () => {
      let query = supabase
        .from('audit_sessions')
        .select('total_score, percentage, audit_date, created_at')
        .eq('status', 'completed')

      // Apply filters
      if (filters?.factoryId) {
        // Note: Need to join with production_lines
        const { data: lines } = await supabase
          .from('production_lines')
          .select('id')
          .eq('factory_id', filters.factoryId)

        const lineIds = lines?.map((l) => l.id) || []
        if (lineIds.length > 0) {
          query = query.in('line_id', lineIds)
        }
      }

      if (filters?.lineId) {
        query = query.eq('line_id', filters.lineId)
      }

      if (filters?.startDate) {
        query = query.gte('audit_date', filters.startDate)
      }

      if (filters?.endDate) {
        query = query.lte('audit_date', filters.endDate)
      }

      const { data, error } = await query

      if (error) throw error

      if (!data || data.length === 0) {
        return {
          totalAudits: 0,
          averageScore: 0,
          averagePercentage: 0,
          trend: 0,
          thisWeek: 0,
        }
      }

      // Calculate statistics
      const totalAudits = data.length
      const averageScore =
        data.reduce((sum, d) => sum + d.total_score, 0) / totalAudits
      const averagePercentage =
        data.reduce((sum, d) => sum + d.percentage, 0) / totalAudits

      // Calculate trend (compare last 7 days vs previous 7 days)
      const now = new Date()
      const last7Days = data.filter((d) => {
        const date = new Date(d.audit_date)
        return date >= subDays(now, 7) && date <= now
      })
      const previous7Days = data.filter((d) => {
        const date = new Date(d.audit_date)
        return (
          date >= subDays(now, 14) && date < subDays(now, 7)
        )
      })

      const last7Avg =
        last7Days.length > 0
          ? last7Days.reduce((sum, d) => sum + d.percentage, 0) /
            last7Days.length
          : 0
      const prev7Avg =
        previous7Days.length > 0
          ? previous7Days.reduce((sum, d) => sum + d.percentage, 0) /
            previous7Days.length
          : 0

      const trend = prev7Avg > 0 ? ((last7Avg - prev7Avg) / prev7Avg) * 100 : 0

      // Count this week's audits
      const weekStart = startOfWeek(now, { weekStartsOn: 1 }) // Monday
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

      const thisWeek = data.filter((d) =>
        isWithinInterval(new Date(d.audit_date), {
          start: weekStart,
          end: weekEnd,
        })
      ).length

      return {
        totalAudits,
        averageScore: Math.round(averageScore * 10) / 10,
        averagePercentage: Math.round(averagePercentage * 10) / 10,
        trend: Math.round(trend * 10) / 10,
        thisWeek,
      }
    },
  })
}

export function useAuditTrends(filters?: Omit<AuditHistoryFilters, 'limit' | 'offset'>) {
  return useQuery({
    queryKey: ['audit-trends', filters],
    queryFn: async () => {
      let query = supabase
        .from('audit_sessions')
        .select('percentage, audit_date')
        .eq('status', 'completed')
        .order('audit_date', { ascending: true })

      // Apply filters
      if (filters?.factoryId) {
        const { data: lines } = await supabase
          .from('production_lines')
          .select('id')
          .eq('factory_id', filters.factoryId)

        const lineIds = lines?.map((l) => l.id) || []
        if (lineIds.length > 0) {
          query = query.in('line_id', lineIds)
        }
      }

      if (filters?.lineId) {
        query = query.eq('line_id', filters.lineId)
      }

      if (filters?.startDate) {
        query = query.gte('audit_date', filters.startDate)
      }

      if (filters?.endDate) {
        query = query.lte('audit_date', filters.endDate)
      }

      const { data, error } = await query

      if (error) throw error

      // Group by date and calculate average
      const grouped = (data || []).reduce((acc, item) => {
        const date = item.audit_date
        if (!acc[date]) {
          acc[date] = []
        }
        acc[date].push(item.percentage)
        return acc
      }, {} as Record<string, number[]>)

      const trendData = Object.entries(grouped).map(([date, percentages]) => ({
        date,
        percentage: Math.round(
          (percentages.reduce((sum, p) => sum + p, 0) / percentages.length) * 10
        ) / 10,
      }))

      return trendData
    },
  })
}
