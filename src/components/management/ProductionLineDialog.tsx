import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { useFactories } from '@/hooks/useFactories'
import { useCreateProductionLine, useUpdateProductionLine } from '@/hooks/useProductionLines'
import type { ProductionLine } from '@/lib/database.types'

const lineSchema = z.object({
  factory_id: z.string().min(1, 'กรุณาเลือกโรงงาน'),
  line_name: z.string().min(1, 'กรุณาระบุชื่อไลน์'),
  line_type: z.string().min(1, 'กรุณาระบุประเภทไลน์'),
})

type LineFormData = z.infer<typeof lineSchema>

interface ProductionLineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingLine: ProductionLine | null
}

export function ProductionLineDialog({
  open,
  onOpenChange,
  editingLine,
}: ProductionLineDialogProps) {
  const { data: factories } = useFactories()
  const createMutation = useCreateProductionLine()
  const updateMutation = useUpdateProductionLine()

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LineFormData>({
    resolver: zodResolver(lineSchema),
    defaultValues: {
      factory_id: '',
      line_name: '',
      line_type: '',
    },
  })

  // Load data when editing
  useEffect(() => {
    if (editingLine) {
      setValue('factory_id', editingLine.factory_id)
      setValue('line_name', editingLine.line_name)
      setValue('line_type', editingLine.line_type)
    } else {
      reset()
    }
  }, [editingLine, setValue, reset])

  const onSubmit = async (data: LineFormData) => {
    try {
      if (editingLine) {
        await updateMutation.mutateAsync({ id: editingLine.id, ...data })
      } else {
        await createMutation.mutateAsync(data)
      }
      onOpenChange(false)
      reset()
    } catch (error) {
      console.error('Error saving production line:', error)
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingLine ? 'แก้ไขไลน์การผลิต' : 'เพิ่มไลน์การผลิตใหม่'}
          </DialogTitle>
          <DialogDescription>
            กรอกข้อมูลไลน์การผลิต
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Factory Selection */}
          <div className="space-y-2">
            <Label htmlFor="factory_id">
              โรงงาน <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="factory_id"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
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
            {errors.factory_id && (
              <p className="text-sm text-red-500">{errors.factory_id.message}</p>
            )}
          </div>

          {/* Line Name */}
          <div className="space-y-2">
            <Label htmlFor="line_name">
              ชื่อไลน์ <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register('line_name')}
              placeholder="เช่น Line 01, Line 02"
            />
            {errors.line_name && (
              <p className="text-sm text-red-500">{errors.line_name.message}</p>
            )}
          </div>

          {/* Line Type */}
          <div className="space-y-2">
            <Label htmlFor="line_type">
              ประเภทไลน์ <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register('line_type')}
              placeholder="เช่น Sewing, Assembly, Finishing"
            />
            {errors.line_type && (
              <p className="text-sm text-red-500">{errors.line_type.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                reset()
              }}
              disabled={isSaving}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
