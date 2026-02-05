import type { Score } from '@/lib/database.types'

export const DEFAULT_ITEM_COUNT = 25 // Default number of audit items

export function calculateTotalScore(responses: Array<{ score: Score }>): number {
  return responses.reduce((total, response) => total + response.score, 0)
}

/**
 * Calculate percentage based on dynamic item count.
 * Score 1 = follow standard = 100% (if all items)
 * Score 2 = beyond standard = 200% (if all items)
 * Formula: (totalScore / itemCount) × 100
 */
export function calculatePercentage(totalScore: number, itemCount: number = DEFAULT_ITEM_COUNT): number {
  if (itemCount === 0) return 0
  return Math.round((totalScore / itemCount) * 100 * 100) / 100 // Round to 2 decimal places
}

export type PerformanceLevel = {
  level: string
  color: 'red' | 'yellow' | 'green' | 'blue'
  bgClass: string
  textClass: string
  borderClass: string
}

export function getPerformanceLevel(percentage: number): PerformanceLevel {
  if (percentage < 80) {
    return {
      level: 'ไม่ได้ทำตามระบบ',
      color: 'red',
      bgClass: 'bg-red-100',
      textClass: 'text-red-800',
      borderClass: 'border-red-300',
    }
  } else if (percentage < 100) {
    return {
      level: 'ทำตามระบบแต่ยังไม่ได้ตามเป้าหมาย',
      color: 'yellow',
      bgClass: 'bg-yellow-100',
      textClass: 'text-yellow-800',
      borderClass: 'border-yellow-300',
    }
  } else if (percentage === 100) {
    return {
      level: 'Follow ตามระบบและได้ผลตามเป้าหมาย',
      color: 'green',
      bgClass: 'bg-green-100',
      textClass: 'text-green-800',
      borderClass: 'border-green-300',
    }
  } else {
    return {
      level: 'Beyond expectation',
      color: 'blue',
      bgClass: 'bg-blue-100',
      textClass: 'text-blue-800',
      borderClass: 'border-blue-300',
    }
  }
}

export function getCategoryScore(
  responses: Array<{ item_id: string; score: Score }>,
  categoryItemIds: string[]
): number {
  const categoryResponses = responses.filter((r) =>
    categoryItemIds.includes(r.item_id)
  )
  return calculateTotalScore(categoryResponses)
}

export function getCategoryMaxScore(itemCount: number): number {
  return itemCount * 2
}

export function getCategoryPercentage(score: number, itemCount: number): number {
  const maxScore = getCategoryMaxScore(itemCount)
  return Math.round((score / maxScore) * 100 * 100) / 100
}
