import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Clock, User, CheckCircle, XCircle, Circle, Plus, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import toast from 'react-hot-toast'
import { subscribeCol, fsAdd } from '@/services/firestore'
import { useAuthStore } from '@/store/authStore'
import type { Pooja } from '@/types'

const timeConfig: Record<string, { label: string; color: string; bg: string }> = {
  morning:   { label: 'Morning',   color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-950' },
  afternoon: { label: 'Afternoon', color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950' },
  evening:   { label: 'Evening',   color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950' },
}

const StatusIcon = ({ status }: { status: string }) => {
  if (status === 'completed') return <CheckCircle className="w-5 h-5 text-green-500" />
  if (status === 'cancelled') return <XCircle className="w-5 h-5 text-red-500" />
  return <Circle className="w-5 h-5 text-yellow-500" />
}

const ADMIN_ROLES = ['super_admin', 'admin', 'manager', 'priest']

export default function PoojasPage() {
  const { user } = useAuthStore()
  const isAdmin = ADMIN_ROLES.includes(user?.role || '')

  const [poojas, setPoojas] = useState<Pooja[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newPooja, setNewPooja] = useState({
    name: '', time: 'morning', scheduledTime: '', priests: '', status: 'pending',
  })

  useEffect(() => subscribeCol<Pooja>('poojas', setPoojas, 'scheduledTime'), [])

  const today = new Date().toISOString().split('T')[0]

  const grouped = poojas.reduce((acc, p) => {
    if (!acc[p.time]) acc[p.time] = []
    acc[p.time].push(p)
    return acc
  }, {} as Record<string, Pooja[]>)

  const handleAdd = async () => {
    if (!newPooja.name || !newPooja.scheduledTime) {
      toast.error('Pooja name and time are required')
      return
    }
    setSaving(true)
    try {
      await fsAdd('poojas', {
        name: newPooja.name,
        time: newPooja.time,
        scheduledTime: newPooja.scheduledTime,
        assignedPriests: newPooja.priests.split(',').map(s => s.trim()).filter(Boolean),
        status: newPooja.status,
        date: today,
      })
      toast.success('Pooja added!')
      setAddOpen(false)
      setNewPooja({ name: '', time: 'morning', scheduledTime: '', priests: '', status: 'pending' })
    } catch {
      toast.error('Failed to add pooja')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Daily Poojas</h1>
          <p className="text-muted-foreground">Today's pooja schedule and priest assignments</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Add Pooja
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(['morning', 'afternoon', 'evening'] as const).map(time => {
          const list = grouped[time] || []
          const completed = list.filter(p => p.status === 'completed').length
          const cfg = timeConfig[time]
          return (
            <Card key={time}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-9 h-9 ${cfg.bg} rounded-lg flex items-center justify-center`}>
                  <Sun className={`w-4 h-4 ${cfg.color}`} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{cfg.label}</p>
                  <p className="text-xs text-muted-foreground">{completed}/{list.length} completed</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {poojas.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Sun className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No poojas scheduled for today</p>
          {isAdmin && <p className="text-sm mt-1">Click "Add Pooja" to schedule one</p>}
        </div>
      )}

      {(['morning', 'afternoon', 'evening'] as const).map(time => {
        const list = grouped[time] || []
        if (!list.length) return null
        const cfg = timeConfig[time]
        return (
          <Card key={time}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${time === 'morning' ? 'bg-yellow-500' : time === 'afternoon' ? 'bg-orange-500' : 'bg-violet-500'}`} />
                {cfg.label} Poojas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {list.map((pooja, i) => (
                <motion.div key={pooja.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border">
                  <StatusIcon status={pooja.status} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{pooja.name}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{pooja.scheduledTime}</span>
                      {pooja.assignedPriests?.length > 0 && (
                        <span className="flex items-center gap-1"><User className="w-3 h-3" />{pooja.assignedPriests.join(', ')}</span>
                      )}
                    </div>
                  </div>
                  <Badge variant={pooja.status === 'completed' ? 'success' : pooja.status === 'cancelled' ? 'destructive' : 'warning'}>
                    {pooja.status}
                  </Badge>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        )
      })}

      {/* ── Add Pooja Modal ── */}
      <AnimatePresence>
        {addOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setAddOpen(false)} />
            <motion.div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
              <div className="relative bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
                <button onClick={() => setAddOpen(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Sun className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Admin</p>
                    <h2 className="text-xl font-bold">Schedule Pooja</h2>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pooja Name</Label>
                  <Input placeholder="e.g. Mangala Aarti" value={newPooja.name} onChange={e => setNewPooja(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Time of Day</Label>
                    <Select value={newPooja.time} onValueChange={v => setNewPooja(p => ({ ...p, time: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning</SelectItem>
                        <SelectItem value="afternoon">Afternoon</SelectItem>
                        <SelectItem value="evening">Evening</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scheduled Time</Label>
                    <Input type="time" value={newPooja.scheduledTime} onChange={e => setNewPooja(p => ({ ...p, scheduledTime: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Assigned Priests (comma separated)</Label>
                  <Input placeholder="Priest 1, Priest 2" value={newPooja.priests} onChange={e => setNewPooja(p => ({ ...p, priests: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</Label>
                  <Select value={newPooja.status} onValueChange={v => setNewPooja(p => ({ ...p, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
                  <Button className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                    onClick={handleAdd} disabled={saving}>
                    {saving ? 'Saving...' : 'Schedule Pooja'}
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
