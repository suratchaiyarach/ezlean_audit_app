import { useState } from 'react'
import { format, subDays } from 'date-fns'
import { th } from 'date-fns/locale'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  ClipboardCheck,
  Eye,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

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

import { useFactories } from '@/hooks/useFactories'
import { useProductionLines } from '@/hooks/useProductionLines'
import { useAuditStats, useAuditTrends } from '@/hooks/useAuditStats'
import { useAuditHistory } from '@/hooks/useAuditHistory'
import { useCategoryStats } from '@/hooks/useCategoryStats'
import { getPerformanceLevel } from '@/utils/scoring'

const PERFORMANCE_COLORS = {
  red: '#ef4444',
  yellow: '#eab308',
  green: '#22c55e',
  blue: '#3b82f6',
}

export function Dashboard() {
  const navigate = useNavigate()
  const [factoryId, setFactoryId] = useState<string>('all')
  const [lineId, setLineId] = useState<string>('all')
  const [startDate, setStartDate] = useState(
    format(subDays(new Date(), 30), 'yyyy-MM-dd')
  )
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))

  const { data: factories } = useFactories()
  const { data: productionLines } = useProductionLines(factoryId === 'all' ? '' : factoryId)

  const filters = {
    factoryId: factoryId === 'all' ? '' : factoryId,
    lineId: lineId === 'all' ? '' : lineId,
    startDate,
    endDate
  }
  const { data: stats, isLoading: statsLoading } = useAuditStats(filters)
  const { data: trendData, isLoading: trendsLoading } = useAuditTrends(filters)
  const { data: recentAudits, isLoading: auditsLoading } = useAuditHistory({
    ...filters,
    limit: 10,
  })
  const { data: categoryStats, isLoading: categoryLoading } = useCategoryStats(filters)

  // Prepare category data from real stats
  const categoryData = categoryStats?.map((cat) => ({
    name: `${cat.categoryCode} - ${cat.categoryName}`,
    score: cat.avgPercentage,
  })) || []

  // Prepare performance distribution data
  const performanceDistribution = [
    {
      name: '< 80% (ไม่ได้ทำตามระบบ)',
      value: recentAudits?.filter((a) => a.percentage < 80).length || 0,
      color: PERFORMANCE_COLORS.red,
    },
    {
      name: '80-99% (ทำตามระบบแต่ยังไม่ได้ตามเป้าหมาย)',
      value:
        recentAudits?.filter((a) => a.percentage >= 80 && a.percentage < 100)
          .length || 0,
      color: PERFORMANCE_COLORS.yellow,
    },
    {
      name: '100% (ได้ผลตามเป้าหมาย)',
      value: recentAudits?.filter((a) => a.percentage === 100).length || 0,
      color: PERFORMANCE_COLORS.green,
    },
    {
      name: '> 100% (Beyond expectation)',
      value: recentAudits?.filter((a) => a.percentage > 100).length || 0,
      color: PERFORMANCE_COLORS.blue,
    },
  ].filter((item) => item.value > 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">แดชบอร์ด</h2>
        <p className="text-muted-foreground">
          ภาพรวมผลการตรวจประเมินไลน์การผลิต
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">ตัวกรอง</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
              <label className="text-sm font-medium">วันที่เริ่มต้น</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">วันที่สิ้นสุด</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              จำนวนการตรวจทั้งหมด
            </CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '-' : stats?.totalAudits || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              ในช่วงเวลาที่เลือก
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">คะแนนเฉลี่ย</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '-' : `${stats?.averagePercentage || 0}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              {statsLoading
                ? '-'
                : `${stats?.averageScore || 0}/50 คะแนน`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              แนวโน้ม (7 วันล่าสุด)
            </CardTitle>
            {stats && stats.trend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                stats && stats.trend >= 0 ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {statsLoading
                ? '-'
                : `${(stats?.trend ?? 0) >= 0 ? '+' : ''}${stats?.trend ?? 0}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              เปรียบเทียบกับ 7 วันก่อนหน้า
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              สัปดาห์นี้
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '-' : stats?.thisWeek || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              จำนวนการตรวจในสัปดาห์นี้
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Trend Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>แนวโน้มคะแนน</CardTitle>
          </CardHeader>
          <CardContent>
            {trendsLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">กำลังโหลด...</p>
              </div>
            ) : trendData && trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) =>
                      format(new Date(value), 'dd/MM', { locale: th })
                    }
                  />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    labelFormatter={(value) =>
                      format(new Date(value), 'dd MMM yyyy', { locale: th })
                    }
                    formatter={(value: number) => [`${value}%`, 'คะแนน']}
                  />
                  <Legend formatter={() => 'คะแนนเฉลี่ย (%)'} />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">ไม่มีข้อมูล</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>คะแนนตามหมวดหมู่</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">กำลังโหลด...</p>
              </div>
            ) : categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 200]} />
                  <Tooltip formatter={(value: number) => [`${value}%`, 'คะแนน']} />
                  <Legend formatter={() => 'คะแนนเฉลี่ย (%)'} />
                  <Bar dataKey="score" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">ไม่มีข้อมูล</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Distribution Pie Chart */}
      {performanceDistribution.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>การกระจายระดับประสิทธิภาพ</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Audits Table */}
      <Card>
        <CardHeader>
          <CardTitle>การตรวจล่าสุด</CardTitle>
        </CardHeader>
        <CardContent>
          {auditsLoading ? (
            <p className="text-center text-muted-foreground py-8">
              กำลังโหลด...
            </p>
          ) : recentAudits && recentAudits.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>วันที่</TableHead>
                  <TableHead>โรงงาน</TableHead>
                  <TableHead>ไลน์</TableHead>
                  <TableHead>ผู้ตรวจ</TableHead>
                  <TableHead>คะแนน</TableHead>
                  <TableHead>การดำเนินการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentAudits.map((audit) => {
                  const performance = getPerformanceLevel(audit.percentage)
                  return (
                    <TableRow key={audit.id}>
                      <TableCell>
                        {format(new Date(audit.audit_date), 'dd MMM yyyy', {
                          locale: th,
                        })}
                      </TableCell>
                      <TableCell>
                        {audit.production_line?.factory?.factory_name ?? '-'}
                      </TableCell>
                      <TableCell>{audit.production_line?.line_name ?? '-'}</TableCell>
                      <TableCell>{audit.auditor_name}</TableCell>
                      <TableCell>
                        <Badge
                          className={`${performance.bgClass} ${performance.textClass}`}
                        >
                          {audit.percentage}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/audit/${audit.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          ดูรายละเอียด
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              ไม่มีข้อมูลการตรวจประเมิน
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
