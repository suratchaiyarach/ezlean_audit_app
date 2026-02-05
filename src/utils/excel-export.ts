import * as XLSX from 'xlsx'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import type { AuditSessionWithRelations } from '@/lib/database.types'
import { SHIFTS } from './constants'

export function exportToExcel(
  data: AuditSessionWithRelations[],
  filename: string = 'audit-history'
) {
  const worksheet = XLSX.utils.json_to_sheet(
    data.map((session) => ({
      'วันที่': format(new Date(session.audit_date), 'dd/MM/yyyy', { locale: th }),
      'โรงงาน': session.production_line?.factory?.factory_name ?? '-',
      'รหัสโรงงาน': session.production_line?.factory?.factory_code ?? '-',
      'ไลน์การผลิต': session.production_line?.line_name ?? '-',
      'ประเภทไลน์': session.production_line?.line_type ?? '-',
      'ผู้ตรวจ': session.auditor_name,
      'กะ': SHIFTS.find((s) => s.value === session.shift)?.label || session.shift,
      'คะแนนรวม': session.total_score,
      'คะแนนเต็ม': session.item_count || 25,
      'เปอร์เซ็นต์': `${session.percentage}%`,
      'สถานะ': session.status === 'completed' ? 'เสร็จสิ้น' : 'แบบร่าง',
      'ระดับประสิทธิภาพ': getPerformanceLevelText(session.percentage),
      'วันที่สร้าง': format(new Date(session.created_at), 'dd/MM/yyyy HH:mm', {
        locale: th,
      }),
    }))
  )

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ประวัติการตรวจประเมิน')

  // Auto-size columns
  const colWidths = [
    { wch: 12 }, // วันที่
    { wch: 15 }, // โรงงาน
    { wch: 12 }, // รหัสโรงงาน
    { wch: 15 }, // ไลน์การผลิต
    { wch: 12 }, // ประเภทไลน์
    { wch: 20 }, // ผู้ตรวจ
    { wch: 10 }, // กะ
    { wch: 10 }, // คะแนนรวม
    { wch: 10 }, // คะแนนเต็ม
    { wch: 12 }, // เปอร์เซ็นต์
    { wch: 12 }, // สถานะ
    { wch: 30 }, // ระดับประสิทธิภาพ
    { wch: 18 }, // วันที่สร้าง
  ]
  worksheet['!cols'] = colWidths

  XLSX.writeFile(workbook, `${filename}.xlsx`)
}

function getPerformanceLevelText(percentage: number): string {
  if (percentage < 80) {
    return 'ไม่ได้ทำตามระบบ'
  } else if (percentage < 100) {
    return 'ทำตามระบบแต่ยังไม่ได้ตามเป้าหมาย'
  } else if (percentage === 100) {
    return 'Follow ตามระบบและได้ผลตามเป้าหมาย'
  } else {
    return 'Beyond expectation'
  }
}
