import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

import { useDeleteProductionLine } from '@/hooks/useProductionLines'
import { useDeleteAuditItem } from '@/hooks/useAuditItems'

interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  deleteTarget: { type: 'line' | 'item'; id: string } | null
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  deleteTarget,
}: DeleteConfirmDialogProps) {
  const deleteLineMutation = useDeleteProductionLine()
  const deleteItemMutation = useDeleteAuditItem()

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      if (deleteTarget.type === 'line') {
        await deleteLineMutation.mutateAsync(deleteTarget.id)
      } else {
        await deleteItemMutation.mutateAsync(deleteTarget.id)
      }
      onOpenChange(false)
    } catch (error) {
      console.error('Error deleting:', error)
    }
  }

  const isDeleting = deleteLineMutation.isPending || deleteItemMutation.isPending

  const title = deleteTarget?.type === 'line'
    ? 'ลบไลน์การผลิต'
    : 'ลบรายการตรวจประเมิน'

  const description = deleteTarget?.type === 'line'
    ? 'คุณแน่ใจหรือไม่ที่จะลบไลน์การผลิตนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้'
    : 'คุณแน่ใจหรือไม่ที่จะลบรายการตรวจประเมินนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            ยกเลิก
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'กำลังลบ...' : 'ลบ'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
