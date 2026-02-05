import { useState } from 'react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import {  Download, Eye, Pencil, Trash2, Search, Filter } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useFactories } from '@/hooks/useFactories'
import { useProductionLines } from '@/hooks/useProductionLines'
import { useAuditHistory } from '@/hooks/useAuditHistory'
import { useDeleteAuditSession } from '@/hooks/useAuditSessions'
import { getPerformanceLevel } from '@/utils/scoring'
import { exportToExcel } from '@/utils/excel-export'
import { SHIFTS } from '@/utils/constants'

export function History() {
  const navigate = useNavigate()
  const [factoryId, setFactoryId] = useState<string>('all')
  const [lineId, setLineId] = useState<string>('all')
  const [auditorSearch, setAuditorSearch] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [performanceLevel, setPerformanceLevel] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null)

  const { data: factories } = useFactories()
  const { data: productionLines } = useProductionLines(factoryId === 'all' ? '' : factoryId)

  const filters = {
    factoryId: factoryId === 'all' ? undefined : factoryId,
    lineId: lineId === 'all' ? undefined : lineId,
    auditorName: auditorSearch || undefined,
    status: status === 'all' ? undefined : status,
    performanceLevel: performanceLevel === 'all' ? undefined : performanceLevel,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  }

  const { data: audits, isLoading } = useAuditHistory(filters)
  const deleteMutation = useDeleteAuditSession()

  const handleDelete = async () => {
    if (!selectedAuditId) return

    try {
      await deleteMutation.mutateAsync(selectedAuditId)
      setDeleteDialogOpen(false)
      setSelectedAuditId(null)
    } catch (error) {
      console.error('Error deleting audit:', error)
    }
  }

  const handleExport = () => {
    if (!audits || audits.length === 0) {
      toast.error('ไม่มีข้อมูลที่จะ export')
      return
    }

    exportToExcel(audits, `audit-history-${format(new Date(), 'yyyy-MM-dd')}`)
    toast.success('Export สำเร็จ')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">ประวัติการตรวจ</h2>
          <p className="text-muted-foreground">
            รายการการตรวจประเมินทั้งหมด
          </p>
        </div>
        <Button onClick={handleExport} disabled={!audits || audits.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Export Excel
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            ตัวกรองและค้นหา
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">ค้นหาผู้ตรวจ</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ชื่อผู้ตรวจ..."
                  value={auditorSearch}
                  onChange={(e) => setAuditorSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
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

            <div className="space-y-2">
              <label className="text-sm font-medium">ไลน์การผลิต</label>
              <Select
                value={lineId}
                onValueChange={setLineId}
                disabled={factoryId === 'all'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="ทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทั้งหมด</SelectItem>
                  {productionLines?.map((line) => (
                    <SelectItem key={line.id} value={line.id}>
                      {line.line_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">สถานะ</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทั้งหมด</SelectItem>
                  <SelectItem value="completed">เสร็จสิ้น</SelectItem>
                  <SelectItem value="in_progress">แบบร่าง</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">ระดับประสิทธิภาพ</label>
              <Select value={performanceLevel} onValueChange={setPerformanceLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="ทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทั้งหมด</SelectItem>
                  <SelectItem value="red">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-red-500" />
                      &lt; 80%
                    </span>
                  </SelectItem>
                  <SelectItem value="yellow">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-yellow-500" />
                      80-99%
                    </span>
                  </SelectItem>
                  <SelectItem value="green">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-green-500" />
                      100%
                    </span>
                  </SelectItem>
                  <SelectItem value="blue">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-500" />
                      &gt; 100%
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">แสดงผล</label>
              <Select
                value={pageSize.toString()}
                onValueChange={(value) => {
                  setPageSize(Number(value))
                  setPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 รายการ</SelectItem>
                  <SelectItem value="25">25 รายการ</SelectItem>
                  <SelectItem value="50">50 รายการ</SelectItem>
                  <SelectItem value="100">100 รายการ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>รายการการตรวจประเมิน</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">
              กำลังโหลด...
            </p>
          ) : audits && audits.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>วันที่</TableHead>
                      <TableHead>โรงงาน</TableHead>
                      <TableHead>ไลน์</TableHead>
                      <TableHead>ผู้ตรวจ</TableHead>
                      <TableHead>กะ</TableHead>
                      <TableHead>คะแนน</TableHead>
                      <TableHead>สถานะ</TableHead>
                      <TableHead className="text-right">จัดการ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {audits.map((audit) => {
                      const performance = getPerformanceLevel(audit.percentage)
                      const shiftLabel =
                        SHIFTS.find((s) => s.value === audit.shift)?.label ||
                        audit.shift

                      return (
                        <TableRow key={audit.id}>
                          <TableCell className="whitespace-nowrap">
                            {format(new Date(audit.audit_date), 'dd MMM yyyy', {
                              locale: th,
                            })}
                          </TableCell>
                          <TableCell>
                            {audit.production_line?.factory?.factory_name ?? '-'}
                          </TableCell>
                          <TableCell>{audit.production_line?.line_name ?? '-'}</TableCell>
                          <TableCell>{audit.auditor_name}</TableCell>
                          <TableCell>{shiftLabel}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Badge
                                className={`${performance.bgClass} ${performance.textClass}`}
                              >
                                {audit.percentage}%
                              </Badge>
                              <p className="text-xs text-muted-foreground">
                                {audit.total_score}/{audit.item_count || 25}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                audit.status === 'completed'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {audit.status === 'completed'
                                ? 'เสร็จสิ้น'
                                : 'แบบร่าง'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  จัดการ
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => navigate(`/audit/${audit.id}`)}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  ดูรายละเอียด
                                </DropdownMenuItem>
                                {audit.status === 'in_progress' && (
                                  <DropdownMenuItem
                                    onClick={() => navigate(`/audit/${audit.id}`)}
                                  >
                                    <Pencil className="h-4 w-4 mr-2" />
                                    แก้ไข
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedAuditId(audit.id)
                                    setDeleteDialogOpen(true)
                                  }}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  ลบ
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  แสดง {(page - 1) * pageSize + 1} ถึง{' '}
                  {Math.min(page * pageSize, audits.length)} จาก {audits.length}{' '}
                  รายการ
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    ก่อนหน้า
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={audits.length < pageSize}
                  >
                    ถัดไป
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              ไม่พบข้อมูลการตรวจประเมิน
            </p>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบ</DialogTitle>
            <DialogDescription>
              คุณแน่ใจหรือไม่ที่จะลบการตรวจประเมินนี้?
              การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'กำลังลบ...' : 'ลบ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
