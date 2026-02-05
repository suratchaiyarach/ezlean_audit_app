import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AuditHistoryFilters } from './useAuditHistory'

export interface CategoryStat {
  categoryId: string
  categoryCode: string
  categoryName: string
  avgPercentage: number
  totalResponses: number
  itemCount: number
}

export function useCategoryStats(filters?: Omit<AuditHistoryFilters, 'limit' | 'offset'>) {
  return useQuery({
    queryKey: ['category-stats', filters],
    queryFn: async () => {
      // First get all categories and items
      const { data: categories, error: categoriesError } = await supabase
        .from('audit_categories')
        .select('id, code, name_th')
        .order('order')

      if (categoriesError) throw categoriesError

      const { data: items, error: itemsError } = await supabase
        .from('audit_items')
        .select('id, category_id')

      if (itemsError) throw itemsError

      // Get session IDs that match filters
      let sessionQuery = supabase
        .from('audit_sessions')
        .select('id, line_id')
        .eq('status', 'completed')

      if (filters?.factoryId) {
        const { data: lines } = await supabase
          .from('production_lines')
          .select('id')
          .eq('factory_id', filters.factoryId)

        const lineIds = lines?.map((l) => l.id) || []
        if (lineIds.length > 0) {
          sessionQuery = sessionQuery.in('line_id', lineIds)
        }
      }

      if (filters?.lineId) {
        sessionQuery = sessionQuery.eq('line_id', filters.lineId)
      }

      if (filters?.startDate) {
        sessionQuery = sessionQuery.gte('audit_date', filters.startDate)
      }

      if (filters?.endDate) {
        sessionQuery = sessionQuery.lte('audit_date', filters.endDate)
      }

      const { data: sessions, error: sessionsError } = await sessionQuery

      if (sessionsError) throw sessionsError

      if (!sessions || sessions.length === 0) {
        // Return categories with zero stats
        return categories.map((cat) => ({
          categoryId: cat.id,
          categoryCode: cat.code,
          categoryName: cat.name_th,
          avgPercentage: 0,
          totalResponses: 0,
          itemCount: items.filter((i) => i.category_id === cat.id).length,
        })) as CategoryStat[]
      }

      const sessionIds = sessions.map((s) => s.id)

      // Get all responses for these sessions
      const { data: responses, error: responsesError } = await supabase
        .from('audit_responses')
        .select('session_id, item_id, score')
        .in('session_id', sessionIds)

      if (responsesError) throw responsesError

      // Create a map of item_id -> category_id
      const itemToCategoryMap = new Map<string, string>()
      items.forEach((item) => {
        itemToCategoryMap.set(item.id, item.category_id)
      })

      // Group responses by category
      const categoryResponses = new Map<string, number[]>()
      categories.forEach((cat) => {
        categoryResponses.set(cat.id, [])
      })

      responses?.forEach((response) => {
        const categoryId = itemToCategoryMap.get(response.item_id)
        if (categoryId) {
          const scores = categoryResponses.get(categoryId)
          if (scores) {
            scores.push(response.score)
          }
        }
      })

      // Calculate average percentage per category
      // Score 1 = 100%, Score 2 = 200%, Score 0 = 0%
      const categoryStats: CategoryStat[] = categories.map((cat) => {
        const scores = categoryResponses.get(cat.id) || []
        const itemCount = items.filter((i) => i.category_id === cat.id).length

        if (scores.length === 0 || itemCount === 0) {
          return {
            categoryId: cat.id,
            categoryCode: cat.code,
            categoryName: cat.name_th,
            avgPercentage: 0,
            totalResponses: 0,
            itemCount,
          }
        }

        // Calculate total score for all responses in this category
        const totalScore = scores.reduce((sum, score) => sum + score, 0)

        // Average score per item per session
        // Then calculate percentage: (avgScorePerItem / 1) * 100
        // Because score 1 = 100% (follow standard)
        const avgScorePerItem = totalScore / scores.length
        const avgPercentage = avgScorePerItem * 100

        return {
          categoryId: cat.id,
          categoryCode: cat.code,
          categoryName: cat.name_th,
          avgPercentage: Math.round(avgPercentage * 10) / 10,
          totalResponses: scores.length,
          itemCount,
        }
      })

      return categoryStats
    },
  })
}
