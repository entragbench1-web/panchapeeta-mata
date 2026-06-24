import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, CalendarDays, MapPin, Users, Search, X, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { subscribeCol, fsAdd } from '@/services/firestore'
import { uploadToCloudinary } from '@/services/cloudinary'
import { useAuthStore } from '@/store/authStore'
import type { Event } from '@/types'

const statusColor: Record<string, 'success' | 'warning' | 'secondary' | 'destructive'> = {
  upcoming: 'warning', ongoing: 'success', completed: 'secondary', cancelled: 'destructive',
}

const ADMIN_ROLES = ['super_admin', 'admin', 'manager']

export default function EventsPage() {
  const { user } = useAuthStore()
  const isAdmin = ADMIN_ROLES.includes(user?.role || '')

  const [events, setEvents] = useState<Event[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: '', description: '', date: '', location: '',
    category: 'festival', maxParticipants: '', status: 'upcoming', imageURL: '',
  })
  const [uploading, setUploading] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const result = await uploadToCloudinary(file, 'panchapeeta/events')
      setNewEvent(p => ({ ...p, imageURL: result.secureUrl }))
      toast.success('Image uploaded')
    } catch {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  useEffect(() => subscribeCol<Event>('events', setEvents), [])

  const filtered = events.filter(e => {
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || e.status === filter
    return matchSearch && matchFilter
  })

  const handleAdd = async () => {
    if (!newEvent.title || !newEvent.date || !newEvent.location) {
      toast.error('Title, date and location are required')
      return
    }
    setSaving(true)
    try {
      await fsAdd('events', {
        title: newEvent.title,
        description: newEvent.description,
        date: new Date(newEvent.date),
        location: newEvent.location,
        category: newEvent.category,
        maxParticipants: newEvent.maxParticipants ? Number(newEvent.maxParticipants) : null,
        registeredCount: 0,
        status: newEvent.status,
        imageURL: newEvent.imageURL,
        createdBy: user?.uid || '',
      })
      toast.success('Event created!')
      setAddOpen(false)
      setNewEvent({ title: '', description: '', date: '', location: '', category: 'festival', maxParticipants: '', status: 'upcoming', imageURL: '' })
    } catch {
      toast.error('Failed to create event')
    } finally {
      setSaving(false)
    }
  }

  const eventDate = (e: Event) => {
    if (!e.date) return ''
    const d = (e.date as unknown as { toDate?: () => Date }).toDate?.() ?? new Date(e.date as unknown as string)
    return formatDate(d)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-muted-foreground">Manage festivals, camps, and special programs</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Create Event
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search events..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all', 'upcoming', 'ongoing', 'completed'].map(f => (
          <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)} className="capitalize">{f}</Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((event, i) => (
          <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Card className="hover:shadow-md transition-shadow overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500" />
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-base">{event.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
                  </div>
                  <Badge variant={statusColor[event.status]}>{event.status}</Badge>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" />{eventDate(event)}</div>
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{event.location}</div>
                  <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{event.registeredCount?.toLocaleString() ?? 0} registered</div>
                </div>
                {event.maxParticipants && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Registration</span>
                      <span>{Math.round(((event.registeredCount ?? 0) / event.maxParticipants) * 100)}% full</span>
                    </div>
                    <Progress value={((event.registeredCount ?? 0) / event.maxParticipants) * 100} className="h-1.5" />
                  </div>
                )}
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" className="flex-1">View Details</Button>
                  {event.status === 'upcoming' && <Button size="sm" className="flex-1">Register</Button>}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-16 text-muted-foreground">
            <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No events found</p>
            {isAdmin && events.length === 0 && <p className="text-sm mt-1">Click "Create Event" to add your first event</p>}
          </div>
        )}
      </div>

      {/* ── Add Event Modal ── */}
      <AnimatePresence>
        {addOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setAddOpen(false)} />
            <motion.div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
              <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
                <button onClick={() => setAddOpen(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <CalendarDays className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Admin</p>
                    <h2 className="text-xl font-bold">Create New Event</h2>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Event Title</Label>
                  <Input placeholder="e.g. Guru Jayanti 2025" value={newEvent.title} onChange={e => setNewEvent(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</Label>
                  <Input placeholder="Brief description..." value={newEvent.description} onChange={e => setNewEvent(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</Label>
                    <Input type="date" value={newEvent.date} onChange={e => setNewEvent(p => ({ ...p, date: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Max Participants</Label>
                    <Input type="number" placeholder="Leave empty for unlimited" value={newEvent.maxParticipants} onChange={e => setNewEvent(p => ({ ...p, maxParticipants: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Location</Label>
                  <Input placeholder="e.g. Main Temple Hall" value={newEvent.location} onChange={e => setNewEvent(p => ({ ...p, location: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</Label>
                    <Select value={newEvent.category} onValueChange={v => setNewEvent(p => ({ ...p, category: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['festival', 'camp', 'program', 'pooja', 'discourse', 'other'].map(c => (
                          <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</Label>
                    <Select value={newEvent.status} onValueChange={v => setNewEvent(p => ({ ...p, status: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Event Image</Label>
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-purple-400 transition-colors overflow-hidden">
                    {newEvent.imageURL ? (
                      <img src={newEvent.imageURL} alt="event" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <ImageIcon className="w-6 h-6" />
                        <span className="text-xs">{uploading ? 'Uploading...' : 'Click to upload image'}</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
                  <Button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={handleAdd} disabled={saving}>
                    {saving ? 'Saving...' : 'Create Event'}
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
