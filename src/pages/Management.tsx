import { useState } from 'react'
import { Plus, Pencil, Trash2, Factory, ClipboardList } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import { useFactories } from '@/hooks/useFactories'
import { useProductionLines } from '@/hooks/useProductionLines'
import { useAuditItems } from '@/hooks/useAuditItems'

import { ProductionLineDialog } from '@/components/management/ProductionLineDialog'
import { AuditItemDialog } from '@/components/management/AuditItemDialog'
import { DeleteConfirmDialog } from '@/components/management/DeleteConfirmDialog'

import type { ProductionLine, AuditItem } from '@/lib/database.types'

export function Management() {
  // State for dialogs
  const [lineDialogOpen, setLineDialogOpen] = useState(false)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingLine, setEditingLine] = useState<ProductionLine | null>(null)
  const [editingItem, setEditingItem] = useState<AuditItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'line' | 'item'
    id: string
  } | null>(null)

  // Data queries
  const { data: factories } = useFactories()
  const { data: productionLines } = useProductionLines('')
  const { data: categories } = useAuditItems()

  // Production Lines Section
  const handleAddLine = () => {
    setEditingLine(null)
    setLineDialogOpen(true)
  }

  const handleEditLine = (line: ProductionLine) => {
    setEditingLine(line)
    setLineDialogOpen(true)
  }

  const handleDeleteLine = (id: string) => {
    setDeleteTarget({ type: 'line', id })
    setDeleteDialogOpen(true)
  }

  // Audit Items Section
  const handleAddItem = () => {
    setEditingItem(null)
    setItemDialogOpen(true)
  }

  const handleEditItem = (item: AuditItem) => {
    setEditingItem(item)
    setItemDialogOpen(true)
  }

  const handleDeleteItem = (id: string) => {
    setDeleteTarget({ type: 'item', id })
    setDeleteDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">จัดการระบบ</h2>
        <p className="text-muted-foreground">
          จัดการไลน์การผลิตและรายการตรวจประเมิน
        </p>
      </div>

      <Tabs defaultValue="lines" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="lines" className="flex items-center gap-2">
            <Factory className="h-4 w-4" />
            ไลน์การผลิต
          </TabsTrigger>
          <TabsTrigger value="items" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            รายการตรวจประเมิน
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Production Lines */}
        <TabsContent value="lines">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>ไลน์การผลิต</CardTitle>
              <Button onClick={handleAddLine}>
                <Plus className="h-4 w-4 mr-2" />
                เพิ่มไลน์ใหม่
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>โรงงาน</TableHead>
                    <TableHead>ชื่อไลน์</TableHead>
                    <TableHead>ประเภท</TableHead>
                    <TableHead className="text-right">จัดการ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productionLines?.map((line) => {
                    const factory = factories?.find(
                      (f) => f.id === line.factory_id
                    )
                    return (
                      <TableRow key={line.id}>
                        <TableCell>
                          <Badge variant="outline">
                            {factory?.factory_name || line.factory_id}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {line.line_name}
                        </TableCell>
                        <TableCell>{line.line_type}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditLine(line)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteLine(line.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: Audit Items */}
        <TabsContent value="items">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>รายการตรวจประเมิน</CardTitle>
              <Button onClick={handleAddItem}>
                <Plus className="h-4 w-4 mr-2" />
                เพิ่มรายการใหม่
              </Button>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full">
                {categories?.map((category) => (
                  <AccordionItem key={category.id} value={category.id}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{category.code}</Badge>
                        <span className="font-semibold">
                          {category.name_th}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ({category.items.length} รายการ)
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>รายละเอียด</TableHead>
                            <TableHead>เกณฑ์</TableHead>
                            <TableHead>วิธีการ</TableHead>
                            <TableHead className="text-right">
                              จัดการ
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {category.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>{item.item_number}</TableCell>
                              <TableCell className="max-w-md">
                                {item.description}
                              </TableCell>
                              <TableCell>{item.criteria}</TableCell>
                              <TableCell>{item.method}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditItem(item)}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDeleteItem(item.id)}
                                  >
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ProductionLineDialog
        open={lineDialogOpen}
        onOpenChange={setLineDialogOpen}
        editingLine={editingLine}
      />

      <AuditItemDialog
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        editingItem={editingItem}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        deleteTarget={deleteTarget}
      />
    </div>
  )
}
