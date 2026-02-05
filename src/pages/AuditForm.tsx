import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { format } from 'date-fns'
import { Loader2, Save, Send } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { PhotoUpload } from '@/components/PhotoUpload'

import { useFactories } from '@/hooks/useFactories'
import { useProductionLines } from '@/hooks/useProductionLines'
import { useAuditItems } from '@/hooks/useAuditItems'
import {
  useAuditSession,
  useCreateAuditSession,
  useUpdateAuditSession,
} from '@/hooks/useAuditSessions'

import {
  calculatePercentage,
  getPerformanceLevel,
} from '@/utils/scoring'
import { SHIFTS, SCORE_OPTIONS } from '@/utils/constants'
import type { Score } from '@/lib/database.types'

const auditFormSchema = z.object({
  factoryId: z.string().min(1, 'กรุณาเลือกโรงงาน'),
  lineId: z.string().min(1, 'กรุณาเลือกไลน์การผลิต'),
  auditorName: z.string().min(1, 'กรุณาระบุชื่อผู้ตรวจ'),
  auditDate: z.string().min(1, 'กรุณาเลือกวันที่ตรวจ'),
  shift: z.enum(['morning', 'afternoon', 'night'], {
    required_error: 'กรุณาเลือกกะการทำงาน',
  }),
  responses: z.record(
    z.object({
      score: z.number().int().min(0).max(2),
      note: z.string().optional(),
      photoUrl: z.string().optional(),
    })
  ),
})

type AuditFormData = z.infer<typeof auditFormSchema>

export function AuditForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [selectedFactory, setSelectedFactory] = useState<string>('')

  const { data: factories, isLoading: factoriesLoading } = useFactories()
  const { data: productionLines, isLoading: linesLoading } =
    useProductionLines(selectedFactory)
  const { data: categories, isLoading: itemsLoading } = useAuditItems()
  const { data: existingData } = useAuditSession(id)

  const createMutation = useCreateAuditSession()
  const updateMutation = useUpdateAuditSession()

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AuditFormData>({
    resolver: zodResolver(auditFormSchema),
    defaultValues: {
      factoryId: '',
      lineId: '',
      auditorName: '',
      auditDate: format(new Date(), 'yyyy-MM-dd'),
      shift: 'morning',
      responses: {},
    },
  })

  // Initialize form with existing data when editing
  useEffect(() => {
    if (existingData) {
      const { session, responses } = existingData
      const line = session.production_line

      setValue('factoryId', line.factory_id)
      setSelectedFactory(line.factory_id)
      setValue('lineId', session.line_id)
      setValue('auditorName', session.auditor_name)
      setValue('auditDate', session.audit_date)
      setValue('shift', session.shift)

      const responsesMap: Record<string, any> = {}
      responses.forEach((response) => {
        responsesMap[response.item_id] = {
          score: response.score,
          note: response.note || '',
          photoUrl: response.photo_url || '',
        }
      })
      setValue('responses', responsesMap)
    }
  }, [existingData, setValue])

  // Watch all responses for real-time score calculation
  const watchedResponses = watch('responses')

  // Calculate total item count from categories
  const totalItemCount = categories?.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  ) || 0

  const totalScore = Object.values(watchedResponses || {}).reduce(
    (sum, response) => sum + (response?.score || 0),
    0
  )
  const percentage = calculatePercentage(totalScore, totalItemCount)
  const performanceLevel = getPerformanceLevel(percentage)

  // Handle factory change
  const handleFactoryChange = (factoryId: string) => {
    setSelectedFactory(factoryId)
    setValue('lineId', '') // Reset line selection
  }

  const onSubmit = async (data: AuditFormData, status: 'in_progress' | 'completed') => {
    const responsesArray = Object.entries(data.responses).map(
      ([itemId, response]) => ({
        itemId,
        score: response.score as Score,
        note: response.note,
        photoUrl: response.photoUrl,
      })
    )

    const payload = {
      lineId: data.lineId,
      auditorName: data.auditorName,
      auditDate: data.auditDate,
      shift: data.shift,
      status,
      totalScore,
      percentage,
      itemCount: totalItemCount,
      responses: responsesArray,
    }

    try {
      if (id) {
        await updateMutation.mutateAsync({ id, ...payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      navigate('/history')
    } catch (error) {
      console.error('Error saving audit:', error)
    }
  }

  const isLoading = factoriesLoading || itemsLoading
  const isSaving = createMutation.isPending || updateMutation.isPending

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          {id ? 'แก้ไข' : 'สร้าง'}แบบฟอร์มตรวจประเมิน
        </h2>
        <p className="text-muted-foreground">
          กรอกข้อมูลการตรวจประเมินไลน์การผลิต
        </p>
      </div>

      <form className="space-y-6">
        {/* Basic Information Card */}
        <Card>
          <CardHeader>
            <CardTitle>ข้อมูลพื้นฐาน</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Factory Selection */}
              <div className="space-y-2">
                <Label htmlFor="factoryId">
                  โรงงาน <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="factoryId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value)
                        handleFactoryChange(value)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกโรงงาน" />
                      </SelectTrigger>
                      <SelectContent>
                        {factories?.map((factory) => (
                          <SelectItem key={factory.id} value={factory.id}>
                            {factory.factory_name} ({factory.factory_code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.factoryId && (
                  <p className="text-sm text-red-500">
                    {errors.factoryId.message}
                  </p>
                )}
              </div>

              {/* Production Line Selection */}
              <div className="space-y-2">
                <Label htmlFor="lineId">
                  ไลน์การผลิต <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="lineId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={!selectedFactory || linesLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกไลน์การผลิต" />
                      </SelectTrigger>
                      <SelectContent>
                        {productionLines?.map((line) => (
                          <SelectItem key={line.id} value={line.id}>
                            {line.line_name} ({line.line_type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.lineId && (
                  <p className="text-sm text-red-500">{errors.lineId.message}</p>
                )}
              </div>

              {/* Auditor Name */}
              <div className="space-y-2">
                <Label htmlFor="auditorName">
                  ชื่อผู้ตรวจ <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register('auditorName')}
                  placeholder="กรอกชื่อผู้ตรวจ"
                />
                {errors.auditorName && (
                  <p className="text-sm text-red-500">
                    {errors.auditorName.message}
                  </p>
                )}
              </div>

              {/* Audit Date */}
              <div className="space-y-2">
                <Label htmlFor="auditDate">
                  วันที่ตรวจ <span className="text-red-500">*</span>
                </Label>
                <Input {...register('auditDate')} type="date" />
                {errors.auditDate && (
                  <p className="text-sm text-red-500">
                    {errors.auditDate.message}
                  </p>
                )}
              </div>
            </div>

            {/* Shift Selection */}
            <div className="space-y-2">
              <Label>
                กะการทำงาน <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="shift"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex flex-wrap gap-4"
                  >
                    {SHIFTS.map((shift) => (
                      <div
                        key={shift.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem value={shift.value} id={shift.value} />
                        <Label htmlFor={shift.value} className="cursor-pointer">
                          {shift.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}
              />
              {errors.shift && (
                <p className="text-sm text-red-500">{errors.shift.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Audit Items by Category */}
        <Card>
          <CardHeader>
            <CardTitle>รายการตรวจประเมิน</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {categories?.map((category) => (
                <AccordionItem key={category.id} value={category.id}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-base px-3">
                        {category.code}
                      </Badge>
                      <span className="font-semibold">{category.name_th}</span>
                      <span className="text-sm text-muted-foreground">
                        ({category.items.length} รายการ)
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-6 pt-4">
                      {category.items.map((item, index) => (
                        <div
                          key={item.id}
                          className="p-4 border rounded-lg space-y-3"
                        >
                          <div className="flex gap-3">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                              {index + 1}
                            </div>
                            <div className="flex-1 space-y-2">
                              <h4 className="font-medium">{item.description}</h4>
                              <div className="text-sm text-muted-foreground space-y-1">
                                <p>
                                  <span className="font-medium">เกณฑ์:</span>{' '}
                                  {item.criteria}
                                </p>
                                <p>
                                  <span className="font-medium">วิธีการ:</span>{' '}
                                  {item.method}
                                </p>
                              </div>

                              {/* Score Selection */}
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">
                                  คะแนน <span className="text-red-500">*</span>
                                </Label>
                                <Controller
                                  name={`responses.${item.id}.score`}
                                  control={control}
                                  defaultValue={0}
                                  render={({ field }) => (
                                    <RadioGroup
                                      value={field.value?.toString()}
                                      onValueChange={(value) =>
                                        field.onChange(parseInt(value))
                                      }
                                      className="flex flex-wrap gap-4"
                                    >
                                      {SCORE_OPTIONS.map((option) => (
                                        <div
                                          key={option.value}
                                          className="flex items-center space-x-2"
                                        >
                                          <RadioGroupItem
                                            value={option.value.toString()}
                                            id={`${item.id}-${option.value}`}
                                          />
                                          <Label
                                            htmlFor={`${item.id}-${option.value}`}
                                            className="cursor-pointer"
                                          >
                                            {option.value} - {option.label}
                                          </Label>
                                        </div>
                                      ))}
                                    </RadioGroup>
                                  )}
                                />
                              </div>

                              {/* Note (Optional) */}
                              <div className="space-y-2">
                                <Label
                                  htmlFor={`note-${item.id}`}
                                  className="text-sm"
                                >
                                  หมายเหตุ (ถ้ามี)
                                </Label>
                                <Textarea
                                  {...register(`responses.${item.id}.note`)}
                                  id={`note-${item.id}`}
                                  placeholder="กรอกหมายเหตุเพิ่มเติม"
                                  rows={2}
                                />
                              </div>

                              {/* Photo Upload */}
                              <Controller
                                name={`responses.${item.id}.photoUrl`}
                                control={control}
                                render={({ field }) => (
                                  <PhotoUpload
                                    value={field.value}
                                    onChange={field.onChange}
                                    itemId={item.id}
                                  />
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Score Summary */}
        <Card>
          <CardHeader>
            <CardTitle>สรุปผลการประเมิน</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1">
                <div className="text-3xl font-bold">
                  {totalScore} / {totalItemCount} ({percentage}%)
                </div>
                <Badge
                  className={`${performanceLevel.bgClass} ${performanceLevel.textClass} border-2 ${performanceLevel.borderClass}`}
                >
                  {performanceLevel.level}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSubmit((data) => onSubmit(data, 'in_progress'))}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  บันทึกแบบร่าง
                </Button>

                <Button
                  type="button"
                  onClick={handleSubmit((data) => onSubmit(data, 'completed'))}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  ส่งการประเมิน
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
