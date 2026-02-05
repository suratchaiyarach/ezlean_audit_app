import { useState } from 'react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { th } from 'date-fns/locale'
import { FileText, Download, TrendingUp, TrendingDown } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

import { useFactories } from '@/hooks/useFactories'
import { useAuditHistory } from '@/hooks/useAuditHistory'
import { getPerformanceLevel } from '@/utils/scoring'

export function Reports() {
  const currentDate = new Date()
  const [month, setMonth] = useState(currentDate.getMonth() + 1)
  const [year, setYear] = useState(currentDate.getFullYear())
  const [factoryId, setFactoryId] = useState<string>('all')

  const { data: factories } = useFactories()

  // Calculate date range for selected month/year
  const startDate = format(
    startOfMonth(new Date(year, month - 1)),
    'yyyy-MM-dd'
  )
  const endDate = format(endOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')

  const { data: monthlyAudits, isLoading } = useAuditHistory({
    factoryId: factoryId === 'all' ? undefined : factoryId,
    startDate,
    endDate,
  })

  // Group audits by factory and line
  const groupedData = monthlyAudits?.filter(audit => audit.production_line?.factory).reduce((acc, audit) => {
    const factoryKey = audit.production_line!.factory!.factory_name
    const lineKey = audit.production_line!.line_name

    if (!acc[factoryKey]) {
      acc[factoryKey] = {}
    }

    if (!acc[factoryKey][lineKey]) {
      acc[factoryKey][lineKey] = []
    }

    acc[factoryKey][lineKey].push(audit)
    return acc
  }, {} as Record<string, Record<string, typeof monthlyAudits>>)

  // Calculate summary stats
  const summaryData = Object.entries(groupedData || {}).map(
    ([factoryName, lines]) => {
      const lineStats = Object.entries(lines).map(([lineName, audits]) => {
        const avgPercentage =
          audits.reduce((sum, a) => sum + a.percentage, 0) / audits.length

        // Calculate average item count for display
        const avgItemCount = Math.round(
          audits.reduce((sum, a) => sum + (a.item_count || 25), 0) / audits.length
        )

        return {
          lineName,
          totalAudits: audits.length,
          avgPercentage: Math.round(avgPercentage * 10) / 10,
          avgScore:
            Math.round(
              (audits.reduce((sum, a) => sum + a.total_score, 0) /
                audits.length) *
                10
            ) / 10,
          avgItemCount,
        }
      })

      const factoryAvg =
        lineStats.reduce((sum, l) => sum + l.avgPercentage, 0) /
        lineStats.length

      return {
        factoryName,
        lines: lineStats,
        factoryAvg: Math.round(factoryAvg * 10) / 10,
        totalAudits: lineStats.reduce((sum, l) => sum + l.totalAudits, 0),
      }
    }
  )

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">รายงาน</h2>
          <p className="text-muted-foreground">
            รายงานสรุปผลการตรวจประเมิน
          </p>
        </div>
        <Button onClick={handlePrint} className="no-print">
          <Download className="h-4 w-4 mr-2" />
          พิมพ์รายงาน
        </Button>
      </div>

      {/* Filters */}
      <Card className="no-print">
        <CardHeader>
          <CardTitle>เลือกช่วงเวลา</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">เดือน</label>
              <Select
                value={month.toString()}
                onValueChange={(value) => setMonth(Number(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {format(new Date(2024, i, 1), 'MMMM', { locale: th })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">ปี</label>
              <Select
                value={year.toString()}
                onValueChange={(value) => setYear(Number(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2025, 2026].map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y + 543}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">โรงงาน</label>
              <Select value={factoryId} onValueChange={setFactoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="ทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทั้งหมด</SelectItem>
                  {factories?.map((factory) => (
                    <SelectItem key={factory.id} value={factory.id}>
                      {factory.factory_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              จำนวนการตรวจทั้งหมด
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? '-' : monthlyAudits?.length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              คะแนนเฉลี่ยรวม
            </CardTitle>
            {summaryData.length > 0 && summaryData[0].factoryAvg >= 80 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading
                ? '-'
                : summaryData.length > 0
                ? `${summaryData[0].factoryAvg}%`
                : '-'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              จำนวนโรงงาน/ไลน์
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading
                ? '-'
                : `${summaryData.length} / ${summaryData.reduce(
                    (sum, f) => sum + f.lines.length,
                    0
                  )}`}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            สรุปรายเดือน -{' '}
            {format(new Date(year, month - 1), 'MMMM yyyy', { locale: th })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">
              กำลังโหลด...
            </p>
          ) : summaryData.length > 0 ? (
            <div className="space-y-6">
              {summaryData.map((factory) => (
                <div key={factory.factoryName} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      {factory.factoryName}
                    </h3>
                    <Badge
                      className={
                        getPerformanceLevel(factory.factoryAvg).bgClass +
                        ' ' +
                        getPerformanceLevel(factory.factoryAvg).textClass
                      }
                    >
                      เฉลี่ย {factory.factoryAvg}%
                    </Badge>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ไลน์การผลิต</TableHead>
                        <TableHead>จำนวนการตรวจ</TableHead>
                        <TableHead>คะแนนเฉลี่ย</TableHead>
                        <TableHead>เปอร์เซ็นต์</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {factory.lines.map((line) => {
                        const performance = getPerformanceLevel(
                          line.avgPercentage
                        )
                        return (
                          <TableRow key={line.lineName}>
                            <TableCell className="font-medium">
                              {line.lineName}
                            </TableCell>
                            <TableCell>{line.totalAudits}</TableCell>
                            <TableCell>{line.avgScore}/{line.avgItemCount}</TableCell>
                            <TableCell>
                              <Badge
                                className={`${performance.bgClass} ${performance.textClass}`}
                              >
                                {line.avgPercentage}%
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              ไม่มีข้อมูลในเดือนที่เลือก
            </p>
          )}
        </CardContent>
      </Card>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  )
}
