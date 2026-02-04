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
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { useCategories } from '@/hooks/useCategories'
import { useCreateAuditItem, useUpdateAuditItem } from '@/hooks/useAuditItems'
import type { AuditItem } from '@/lib/database.types'

const itemSchema = z.object({
  category_id: z.string().min(1, 'กรุณาเลือกหมวดหมู่'),
  item_number: z.coerce.number().int().min(1, 'กรุณาระบุลำดับรายการ'),
  description: z.string().min(1, 'กรุณาระบุรายละเอียด'),
  criteria: z.string().min(1, 'กรุณาระบุเกณฑ์'),
  method: z.string().min(1, 'กรุณาระบุวิธีการ'),
  order: z.coerce.number().int().min(1, 'กรุณาระบุลำดับการแสดงผล'),
})

type ItemFormData = z.infer<typeof itemSchema>

interface AuditItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingItem: AuditItem | null
}

export function AuditItemDialog({
  open,
  onOpenChange,
  editingItem,
}: AuditItemDialogProps) {
  const { data: categories } = useCategories()
  const createMutation = useCreateAuditItem()
  const updateMutation = useUpdateAuditItem()

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      category_id: '',
      item_number: 1,
      description: '',
      criteria: '',
      method: '',
      order: 1,
    },
  })

  // Load data when editing
  useEffect(() => {
    if (editingItem) {
      setValue('category_id', editingItem.category_id)
      setValue('item_number', editingItem.item_number)
      setValue('description', editingItem.description)
      setValue('criteria', editingItem.criteria)
      setValue('method', editingItem.method)
      setValue('order', editingItem.order)
    } else {
      reset()
    }
  }, [editingItem, setValue, reset])

  const onSubmit = async (data: ItemFormData) => {
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, ...data })
      } else {
        await createMutation.mutateAsync(data)
      }
      onOpenChange(false)
      reset()
    } catch (error) {
      console.error('Error saving audit item:', error)
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingItem ? 'แก้ไขรายการตรวจประเมิน' : 'เพิ่มรายการตรวจประเมินใหม่'}
          </DialogTitle>
          <DialogDescription>
            กรอกข้อมูลรายการตรวจประเมิน
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Category Selection */}
            <div className="space-y-2">
              <Label htmlFor="category_id">
                หมวดหมู่ <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="เลือกหมวดหมู่" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.code} - {category.name_th}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.category_id && (
                <p className="text-sm text-red-500">{errors.category_id.message}</p>
              )}
            </div>

            {/* Item Number */}
            <div className="space-y-2">
              <Label htmlFor="item_number">
                ลำดับรายการ <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                {...register('item_number')}
                placeholder="1, 2, 3..."
              />
              {errors.item_number && (
                <p className="text-sm text-red-500">{errors.item_number.message}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              รายละเอียด <span className="text-red-500">*</span>
            </Label>
            <Textarea
              {...register('description')}
              placeholder="รายละเอียดรายการตรวจประเมิน"
              rows={2}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          {/* Criteria */}
          <div className="space-y-2">
            <Label htmlFor="criteria">
              เกณฑ์ <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register('criteria')}
              placeholder="เช่น ทำ/ไม่ทำ, มี/ไม่มี"
            />
            {errors.criteria && (
              <p className="text-sm text-red-500">{errors.criteria.message}</p>
            )}
          </div>

          {/* Method */}
          <div className="space-y-2">
            <Label htmlFor="method">
              วิธีการ <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register('method')}
              placeholder="เช่น ตรวจจากVisual, Checklist QCO"
            />
            {errors.method && (
              <p className="text-sm text-red-500">{errors.method.message}</p>
            )}
          </div>

          {/* Order */}
          <div className="space-y-2">
            <Label htmlFor="order">
              ลำดับการแสดงผล <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              {...register('order')}
              placeholder="1, 2, 3..."
            />
            {errors.order && (
              <p className="text-sm text-red-500">{errors.order.message}</p>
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
