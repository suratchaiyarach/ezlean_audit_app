import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePhotoUpload } from '@/hooks/usePhotoUpload'
import { toast } from 'sonner'

interface PhotoUploadProps {
  value?: string
  onChange: (url: string) => void
  itemId: string
}

export function PhotoUpload({ value, onChange, itemId }: PhotoUploadProps) {
  const uploadMutation = usePhotoUpload()
  const [preview, setPreview] = useState<string | null>(value || null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('กรุณาเลือกไฟล์รูปภาพเท่านั้น')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('ขนาดไฟล์ต้องไม่เกิน 5MB')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    // Upload file
    try {
      const url = await uploadMutation.mutateAsync(file)
      onChange(url)
      toast.success('อัปโหลดรูปภาพสำเร็จ')
    } catch (error) {
      setPreview(null)
      console.error('Upload failed:', error)
    }
  }

  const handleRemove = () => {
    setPreview(null)
    onChange('')
    toast.info('ลบรูปภาพแล้ว')
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`photo-${itemId}`} className="text-sm">
        รูปภาพ (ถ้ามี)
      </Label>

      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-w-xs rounded-md border"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={handleRemove}
            disabled={uploadMutation.isPending}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Input
            id={`photo-${itemId}`}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploadMutation.isPending}
            className="cursor-pointer"
          />
          {uploadMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>
      )}

      {uploadMutation.isPending && (
        <p className="text-sm text-muted-foreground">กำลังอัปโหลด...</p>
      )}

      <p className="text-xs text-muted-foreground">
        รองรับไฟล์ .jpg, .png, .gif (ขนาดไม่เกิน 5MB)
      </p>
    </div>
  )
}
