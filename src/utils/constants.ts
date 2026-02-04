import type { Shift, FactoryCode } from '@/lib/database.types'

export const SHIFTS: Array<{ value: Shift; label: string }> = [
  { value: 'morning', label: 'เช้า' },
  { value: 'afternoon', label: 'บ่าย' },
  { value: 'night', label: 'กลางคืน' },
]

export const FACTORY_NAMES: Record<FactoryCode, string> = {
  G1: 'โรงงาน G1',
  G2: 'โรงงาน G2',
  G3: 'โรงงาน G3',
  G4: 'โรงงาน G4',
  TRM: 'โรงงาน TRM',
  EA: 'โรงงาน EA',
}

export const SCORE_OPTIONS = [
  { value: 0, label: 'ไม่ได้ใช้' },
  { value: 1, label: 'ใช้' },
  { value: 2, label: 'ทำดีกว่ามาตรฐาน' },
] as const

export const CATEGORY_DESCRIPTIONS = {
  A: {
    name_th: 'Input (การเตรียมความพร้อม)',
    name_en: 'Input (Preparation & Setup)',
  },
  B: {
    name_th: 'Process (การดำเนินการ)',
    name_en: 'Process (Process Standardization)',
  },
  C: {
    name_th: 'Output (ผลลัพธ์)',
    name_en: 'Output (Performance)',
  },
  D: {
    name_th: 'Action (การวิเคราะห์และปรับปรุง)',
    name_en: 'Action (Analysis & Improvement)',
  },
} as const
