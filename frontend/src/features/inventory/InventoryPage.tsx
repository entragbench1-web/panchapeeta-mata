import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Plus, Search, Package, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'
import { subscribeCol, fsAdd } from '@/services/firestore'
import { useAuthStore } from '@/store/authStore'
import type { InventoryItem } from '@/types'

const ADMIN_ROLES = ['super_admin', 'admin', 'manager']

export default function InventoryPage() {
  const { user } = useAuthStore()
  const isAdmin = ADMIN_ROLES.includes(user?.role || '')

  const [items, setItems] = useState<InventoryItem[]>([])
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newItem, setNewItem] = useState({
    name: '', category: '', quantity: '', unit: 'kg', minStock: '', pricePerUnit: '', supplier: '',
  })

  useEffect(() => subscribeCol<InventoryItem>('inventory', setItems, 'name'), [])

  const filtered = items.filter(i =>
    !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase())
  )
  const lowStock = items.filter(i => i.quantity <= i.minStock)

  const handleAdd = async () => {
    if (!newItem.name || !newItem.category || !newItem.quantity || !newItem.minStock) {
      toast.error('Name, category, quantity and min stock are required')
      return
    }
    setSaving(true)
    try {
      await fsAdd('inventory', {
        name: newItem.name,
        category: newItem.category,
        quantity: Number(newItem.quantity),
        unit: newItem.unit,
        minStock: Number(newItem.minStock),
        pricePerUnit: newItem.pricePerUnit ? Number(newItem.pricePerUnit) : null,
        supplier: newItem.supplier || null,
        lastPurchaseDate: new Date(),
      })
      toast.success('Item added!')
      setAddOpen(false)
      setNewItem({ name: '', category: '', quantity: '', unit: 'kg', minStock: '', pricePerUnit: '', supplier: '' })
    } catch {
      toast.error('Failed to add item')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-muted-foreground">Track pooja materials and supplies</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Add Item
          </Button>
        )}
      </div>

      {lowStock.length > 0 && (
        <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm text-yellow-800 dark:text-yellow-200">Low Stock Alert</p>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-0.5">
              {lowStock.map(i => i.name).join(', ')} {lowStock.length === 1 ? 'is' : 'are'} running low.
            </p>
          </div>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search items..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {items.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No inventory items yet</p>
          {isAdmin && <p className="text-sm mt-1">Click "Add Item" to start tracking stock</p>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item, i) => {
          const pct = Math.min(100, (item.quantity / (item.minStock * 3)) * 100)
          const isLow = item.quantity <= item.minStock
          return (
            <motion.div key={item.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className={isLow ? 'border-yellow-300 dark:border-yellow-700' : ''}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-sm">{item.name}</h3>
                      <p className="text-xs text-muted-foreground">{item.category}</p>
                    </div>
                    <Badge variant={isLow ? 'warning' : 'success'}>{isLow ? 'Low' : 'OK'}</Badge>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Stock</span>
                      <span className="font-medium">{item.quantity} {item.unit}</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                    <p className="text-xs text-muted-foreground">Min: {item.minStock} {item.unit}</p>
                  </div>
                  {item.pricePerUnit && (
                    <p className="text-xs text-muted-foreground">{formatCurrency(item.pricePerUnit)}/{item.unit}</p>
                  )}
                  {item.supplier && (
                    <p className="text-xs text-muted-foreground">Supplier: {item.supplier}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* ── Add Item Modal ── */}
      <AnimatePresence>
        {addOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setAddOpen(false)} />
            <motion.div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
              <div className="relative bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
                <button onClick={() => setAddOpen(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Admin</p>
                    <h2 className="text-xl font-bold">Add Inventory Item</h2>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Item Name</Label>
                    <Input placeholder="e.g. Flowers" value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</Label>
                    <Input placeholder="e.g. Pooja Materials" value={newItem.category} onChange={e => setNewItem(p => ({ ...p, category: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Quantity</Label>
                    <Input type="number" placeholder="0" value={newItem.quantity} onChange={e => setNewItem(p => ({ ...p, quantity: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Unit</Label>
                    <Input placeholder="kg / L / pcs" value={newItem.unit} onChange={e => setNewItem(p => ({ ...p, unit: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Min Stock</Label>
                    <Input type="number" placeholder="0" value={newItem.minStock} onChange={e => setNewItem(p => ({ ...p, minStock: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Price / Unit (₹)</Label>
                    <Input type="number" placeholder="Optional" value={newItem.pricePerUnit} onChange={e => setNewItem(p => ({ ...p, pricePerUnit: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Supplier</Label>
                    <Input placeholder="Optional" value={newItem.supplier} onChange={e => setNewItem(p => ({ ...p, supplier: e.target.value }))} />
                  </div>
                </div>
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
                  <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                    onClick={handleAdd} disabled={saving}>
                    {saving ? 'Saving...' : 'Add Item'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
