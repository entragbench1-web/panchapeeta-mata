import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Users, Plus, Search, BedDouble, CalendarCheck, Phone, User,
  IndianRupee, X, CheckCircle, Image as ImageIcon, Upload, Wifi, Wind, Tv,
  Droplets, UtensilsCrossed, Car, Accessibility, ShieldCheck, Clock,
  AlertTriangle, ChevronRight, Eye, Building2, Star, Layers,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import type { Room, RoomBooking } from '@/types'
import toast from 'react-hot-toast'
import { subscribeCol, subscribeColWhere, fsAdd, fsUpdate } from '@/services/firestore'
import { useAuthStore } from '@/store/authStore'
import { uploadToCloudinary } from '@/services/cloudinary'

// ── Constants ──────────────────────────────────────────────
const ADMIN_ROLES = ['super_admin', 'admin', 'manager']

const TYPE_LABELS: Record<string, string> = {
  standard: 'Standard Room', ac: 'AC Room', family: 'Family Room',
  dormitory: 'Dormitory', vip: 'VIP Suite', guest_house: 'Guest House',
  marriage_hall: 'Marriage Hall', cottage: 'Cottage',
}

const STATUS_COLOR: Record<string, 'success' | 'destructive' | 'warning' | 'secondary'> = {
  available: 'success', occupied: 'destructive', maintenance: 'warning', cleaning: 'secondary',
}

const BOOKING_STATUS_COLOR: Record<string, 'success' | 'destructive' | 'warning' | 'secondary'> = {
  pending: 'warning', approved: 'success', checked_in: 'success',
  checked_out: 'secondary', cancelled: 'destructive',
}

const AMENITY_LIST = [
  { key: 'AC', label: 'Air Conditioning', icon: Wind },
  { key: 'WiFi', label: 'Wi-Fi', icon: Wifi },
  { key: 'TV', label: 'Television', icon: Tv },
  { key: 'Hot Water', label: 'Hot Water', icon: Droplets },
  { key: 'Dining', label: 'Dining Facility', icon: UtensilsCrossed },
  { key: 'Parking', label: 'Parking', icon: Car },
  { key: 'Wheelchair', label: 'Wheelchair Access', icon: Accessibility },
  { key: 'Attached Bathroom', label: 'Attached Bathroom', icon: ShieldCheck },
  { key: 'Drinking Water', label: 'Drinking Water', icon: Droplets },
]

const AMENITY_ICON: Record<string, React.ElementType> = Object.fromEntries(AMENITY_LIST.map(a => [a.key, a.icon]))

// ── Field label helper ─────────────────────────────────────
const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{children}</Label>
)

// ── Modal Wrapper ──────────────────────────────────────────
const Modal = ({ onClose, children }: { onClose: () => void; children: React.ReactNode }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose} />
    <motion.div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
      {children}
    </motion.div>
  </div>
)

// ── Main Component ─────────────────────────────────────────
export default function AccommodationPage() {
  const { user } = useAuthStore()
  const isAdmin = ADMIN_ROLES.includes(user?.role || '')

  const [rooms, setRooms] = useState<Room[]>([])
  const [bookings, setBookings] = useState<RoomBooking[]>([])
  const [myBookings, setMyBookings] = useState<RoomBooking[]>([])
  const [activeTab, setActiveTab] = useState<'rooms' | 'bookings' | 'my bookings'>('rooms')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // modals
  const [addOpen, setAddOpen] = useState(false)
  const [editRoom, setEditRoom] = useState<Room | null>(null)
  const [viewRoom, setViewRoom] = useState<Room | null>(null)
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null)
  const [statusConfirm, setStatusConfirm] = useState<{ room: Room; newStatus: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Add Room form
  const emptyRoom = {
    roomNumber: '', name: '', type: 'standard', description: '',
    capacity: '2', beds: '1', roomSize: '', pricePerNight: '',
    securityDeposit: '0', extraPersonCharge: '0', floor: '1', block: '',
    status: 'available', amenities: [] as string[],
    imageURLs: [] as string[], checkInTime: '10:00', checkOutTime: '09:00',
    maxStayDays: '7', cancellationPolicy: '', requiredDocs: 'Aadhaar Card',
  }
  const [newRoom, setNewRoom] = useState({ ...emptyRoom })

  // Booking form
  const emptyBooking = {
    guestName: '', guestMobile: '', guestEmail: '',
    idProofType: 'aadhaar', idProofNumber: '', numGuests: '1',
    checkIn: '', checkOut: '', purpose: 'pilgrimage',
  }
  const [newBooking, setNewBooking] = useState({ ...emptyBooking })

  useEffect(() => subscribeCol<Room>('rooms', setRooms, 'roomNumber'), [])
  useEffect(() => {
    if (isAdmin) return subscribeCol<RoomBooking>('roomBookings', setBookings)
  }, [isAdmin])
  useEffect(() => {
    if (!isAdmin && user?.uid) {
      const uid = user.uid
      return subscribeColWhere<RoomBooking>('roomBookings', 'devoteeId', uid, (all) => {
        const sorted = [...all].sort((a, b) => {
          const ta = (a.createdAt as unknown as { toDate?: () => Date })?.toDate?.()?.getTime() ?? 0
          const tb = (b.createdAt as unknown as { toDate?: () => Date })?.toDate?.()?.getTime() ?? 0
          return tb - ta
        })
        setMyBookings(sorted)
      })
    }
  }, [isAdmin, user?.uid])

  const filtered = rooms.filter(r => {
    const matchSearch = !search || r.roomNumber?.includes(search) || r.name?.toLowerCase().includes(search.toLowerCase()) || r.type?.includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || r.type === typeFilter
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    return matchSearch && matchType && matchStatus
  })

  const available = rooms.filter(r => r.status === 'available').length
  const occupied = rooms.filter(r => r.status === 'occupied').length
  const maintenance = rooms.filter(r => r.status === 'maintenance').length

  // ── Image Upload ──────────────────────────────────────────
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    try {
      const results = await Promise.all(files.map(f => uploadToCloudinary(f, 'panchapeeta/rooms')))
      const urls: string[] = results.map(r => r.secureUrl)
      setNewRoom(p => ({ ...p, imageURLs: [...p.imageURLs, ...urls] }))
      toast.success(`${urls.length} image(s) uploaded`)
    } catch {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const toggleAmenity = (key: string) => {
    setNewRoom(p => ({
      ...p,
      amenities: p.amenities.includes(key) ? p.amenities.filter(a => a !== key) : [...p.amenities, key],
    }))
  }

  // ── Add Room ──────────────────────────────────────────────
  const handleAddRoom = async () => {
    if (!newRoom.roomNumber || !newRoom.name || !newRoom.pricePerNight) {
      toast.error('Room number, name and price are required')
      return
    }
    setSaving(true)
    try {
      await fsAdd('rooms', {
        roomNumber: newRoom.roomNumber,
        name: newRoom.name,
        type: newRoom.type,
        description: newRoom.description,
        capacity: Number(newRoom.capacity),
        beds: Number(newRoom.beds),
        roomSize: newRoom.roomSize,
        pricePerNight: Number(newRoom.pricePerNight),
        securityDeposit: Number(newRoom.securityDeposit),
        extraPersonCharge: Number(newRoom.extraPersonCharge),
        floor: Number(newRoom.floor),
        block: newRoom.block,
        status: newRoom.status,
        amenities: newRoom.amenities,
        imageURLs: newRoom.imageURLs,
        checkInTime: newRoom.checkInTime,
        checkOutTime: newRoom.checkOutTime,
        maxStayDays: Number(newRoom.maxStayDays),
        cancellationPolicy: newRoom.cancellationPolicy,
        requiredDocs: newRoom.requiredDocs.split(',').map(s => s.trim()).filter(Boolean),
      })
      toast.success('Room added successfully!')
      setAddOpen(false)
      setNewRoom({ ...emptyRoom })
    } catch {
      toast.error('Failed to add room')
    } finally {
      setSaving(false)
    }
  }

  // ── Open Edit (pre-fill form with existing room) ─────────
  const openEdit = (room: Room) => {
    setNewRoom({
      roomNumber: room.roomNumber,
      name: room.name || '',
      type: room.type,
      description: room.description || '',
      capacity: String(room.capacity),
      beds: String(room.beds || 1),
      roomSize: room.roomSize || '',
      pricePerNight: String(room.pricePerNight),
      securityDeposit: String(room.securityDeposit || 0),
      extraPersonCharge: String(room.extraPersonCharge || 0),
      floor: String(room.floor),
      block: room.block || '',
      status: room.status,
      amenities: [...(room.amenities || [])],
      imageURLs: [...(room.imageURLs || [])],
      checkInTime: room.checkInTime || '10:00',
      checkOutTime: room.checkOutTime || '09:00',
      maxStayDays: String(room.maxStayDays || 7),
      cancellationPolicy: room.cancellationPolicy || '',
      requiredDocs: (room.requiredDocs || []).join(', '),
    })
    setEditRoom(room)
  }

  // ── Save Edit ─────────────────────────────────────────────
  const handleEditRoom = async () => {
    if (!editRoom) return
    if (!newRoom.roomNumber || !newRoom.name || !newRoom.pricePerNight) {
      toast.error('Room number, name and price are required')
      return
    }
    setSaving(true)
    try {
      await fsUpdate('rooms', editRoom.id, {
        roomNumber: newRoom.roomNumber,
        name: newRoom.name,
        type: newRoom.type,
        description: newRoom.description,
        capacity: Number(newRoom.capacity),
        beds: Number(newRoom.beds),
        roomSize: newRoom.roomSize,
        pricePerNight: Number(newRoom.pricePerNight),
        securityDeposit: Number(newRoom.securityDeposit),
        extraPersonCharge: Number(newRoom.extraPersonCharge),
        floor: Number(newRoom.floor),
        block: newRoom.block,
        status: newRoom.status,
        amenities: newRoom.amenities,
        imageURLs: newRoom.imageURLs,
        checkInTime: newRoom.checkInTime,
        checkOutTime: newRoom.checkOutTime,
        maxStayDays: Number(newRoom.maxStayDays),
        cancellationPolicy: newRoom.cancellationPolicy,
        requiredDocs: newRoom.requiredDocs.split(',').map(s => s.trim()).filter(Boolean),
      })
      toast.success('Room updated!')
      setEditRoom(null)
      setNewRoom({ ...emptyRoom })
    } catch {
      toast.error('Failed to update room')
    } finally {
      setSaving(false)
    }
  }

  // ── Confirm Status Change ─────────────────────────────────
  const handleStatusChange = async () => {
    if (!statusConfirm) return
    try {
      await fsUpdate('rooms', statusConfirm.room.id, { status: statusConfirm.newStatus })
      toast.success(`Status changed to "${statusConfirm.newStatus}"`)
      setStatusConfirm(null)
    } catch {
      toast.error('Status update failed')
    }
  }

  // ── Booking Submit ────────────────────────────────────────
  const handleBooking = async () => {
    const b = newBooking
    if (!b.guestName || !b.guestMobile || !b.checkIn || !b.checkOut || !b.idProofNumber) {
      toast.error('Please fill all required fields')
      return
    }
    if (!bookingRoom) return
    const nights = Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / 86400000)
    if (nights <= 0) { toast.error('Check-out must be after check-in'); return }
    const total = nights * bookingRoom.pricePerNight + (Number(b.numGuests) - 1) * (bookingRoom.extraPersonCharge || 0)
    setSaving(true)
    try {
      await fsAdd('roomBookings', {
        roomId: bookingRoom.id,
        roomNumber: bookingRoom.roomNumber,
        roomName: bookingRoom.name,
        guestName: b.guestName,
        guestMobile: b.guestMobile,
        guestEmail: b.guestEmail,
        idProofType: b.idProofType,
        idProofNumber: b.idProofNumber,
        numGuests: Number(b.numGuests),
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        purpose: b.purpose,
        totalAmount: total,
        securityDeposit: bookingRoom.securityDeposit || 0,
        devoteeId: user?.uid || '',
        status: 'pending',
        paymentStatus: 'pending',
        transactionId: '',
      })
      toast.success('Booking submitted! Awaiting admin approval.')
      setBookingRoom(null)
      setNewBooking({ ...emptyBooking })
      setActiveTab('my bookings')
    } catch {
      toast.error('Booking failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Mark Payment Done (devotee) ───────────────────────────
  const markPaymentDone = async (id: string) => {
    try {
      await fsUpdate('roomBookings', id, { paymentStatus: 'paid' })
      toast.success('Payment marked as done!')
    } catch {
      toast.error('Update failed')
    }
  }

  // ── Update Booking Status ─────────────────────────────────
  const updateBookingStatus = async (id: string, status: string) => {
    try {
      await fsUpdate('roomBookings', id, { status })
      toast.success(`Booking ${status.replace('_', ' ')}`)
    } catch {
      toast.error('Update failed')
    }
  }

  // ── Booking nights & amount ───────────────────────────────
  const calcNights = () => {
    if (!newBooking.checkIn || !newBooking.checkOut) return 0
    return Math.max(0, Math.ceil((new Date(newBooking.checkOut).getTime() - new Date(newBooking.checkIn).getTime()) / 86400000))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Accommodation</h1>
          <p className="text-muted-foreground">Manage rooms, guest houses & bookings</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Add Accommodation
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Rooms', value: rooms.length, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950', icon: Home },
          { label: 'Available', value: available, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950', icon: CheckCircle },
          { label: 'Occupied', value: occupied, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950', icon: Users },
          { label: 'Maintenance', value: maintenance, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-950', icon: AlertTriangle },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {(isAdmin ? (['rooms', 'bookings'] as const) : (['rooms', 'my bookings'] as const)).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-800 shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {tab}
            {tab === 'bookings' && bookings.filter(b => b.status === 'pending').length > 0 && (
              <span className="ml-1 bg-violet-600 text-white text-xs px-1.5 py-0.5 rounded-full">{bookings.filter(b => b.status === 'pending').length}</span>
            )}
            {tab === 'my bookings' && myBookings.length > 0 && (
              <span className="ml-1 bg-violet-600 text-white text-xs px-1.5 py-0.5 rounded-full">{myBookings.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── ROOMS TAB ─────────────────────────────────────── */}
      {activeTab === 'rooms' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-40">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search rooms..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-44"><SelectValue placeholder="All Types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="cleaning">Cleaning</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {rooms.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <BedDouble className="w-14 h-14 mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-base">No accommodations added yet</p>
              {isAdmin && <p className="text-sm mt-1">Click "Add Accommodation" to get started</p>}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((room, i) => (
                <motion.div key={room.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
                    {/* Image */}
                    <div className="relative h-44 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-950 dark:to-purple-950">
                      {room.imageURLs?.length > 0 ? (
                        <img src={room.imageURLs[0]} alt={room.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-2 text-violet-400">
                          <BedDouble className="w-10 h-10" />
                          <span className="text-xs">No image</span>
                        </div>
                      )}
                      <div className="absolute top-2 left-2">
                        <Badge variant={STATUS_COLOR[room.status]} className="capitalize text-xs">{room.status}</Badge>
                      </div>
                      {room.imageURLs?.length > 1 && (
                        <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />{room.imageURLs.length}
                        </div>
                      )}
                    </div>

                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-base leading-tight">{room.name || `Room #${room.roomNumber}`}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            #{room.roomNumber} · {TYPE_LABELS[room.type] || room.type}
                            {room.floor ? ` · Floor ${room.floor}` : ''}
                            {room.block ? ` · ${room.block}` : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-violet-600">{formatCurrency(room.pricePerNight)}</p>
                          <p className="text-xs text-muted-foreground">/night</p>
                        </div>
                      </div>

                      {room.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{room.description}</p>
                      )}

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{room.capacity} guests</div>
                        <div className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" />{room.beds} bed{room.beds > 1 ? 's' : ''}</div>
                        {room.roomSize && <div className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" />{room.roomSize}</div>}
                      </div>

                      {(room.amenities || []).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {(room.amenities || []).slice(0, 4).map(a => {
                            const Icon = AMENITY_ICON[a]
                            return (
                              <span key={a} className="flex items-center gap-1 text-xs bg-muted px-1.5 py-0.5 rounded">
                                {Icon && <Icon className="w-3 h-3" />}{a}
                              </span>
                            )
                          })}
                          {(room.amenities || []).length > 4 && (
                            <span className="text-xs bg-muted px-1.5 py-0.5 rounded">+{room.amenities.length - 4}</span>
                          )}
                        </div>
                      )}

                      {isAdmin ? (
                        /* Admin controls */
                        <div className="space-y-2 pt-1">
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => setViewRoom(room)}>
                              <Eye className="w-3.5 h-3.5" />Details
                            </Button>
                            <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => openEdit(room)}>
                              ✏️ Edit
                            </Button>
                          </div>
                          <Select
                            value={room.status}
                            onValueChange={v => setStatusConfirm({ room, newStatus: v })}>
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[
                                { v: 'available',   label: '🟢 Available' },
                                { v: 'occupied',    label: '🔴 Occupied' },
                                { v: 'booked',      label: '🔵 Booked' },
                                { v: 'requested',   label: '🟡 Requested' },
                                { v: 'cancelled',   label: '⛔ Cancelled' },
                                { v: 'checkout',    label: '🚪 Checked Out' },
                                { v: 'cleaning',    label: '🧹 Cleaning' },
                                { v: 'maintenance', label: '🔧 Maintenance' },
                              ].map(s => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        /* Devotee controls */
                        <div className="flex gap-2 pt-1">
                          <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => setViewRoom(room)}>
                            <Eye className="w-3.5 h-3.5" />Details
                          </Button>
                          <Button size="sm" className="flex-1"
                            disabled={room.status !== 'available'}
                            variant={room.status === 'available' ? 'default' : 'outline'}
                            onClick={() => room.status === 'available' && setBookingRoom(room)}>
                            {room.status === 'available' ? 'Book Now' : room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── BOOKINGS TAB (admin) ───────────────────────────── */}
      {activeTab === 'bookings' && isAdmin && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <CalendarCheck className="w-14 h-14 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No bookings yet</p>
            </div>
          ) : (
            bookings.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex flex-wrap items-start gap-3 justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{b.guestName}</p>
                          <Badge variant={BOOKING_STATUS_COLOR[b.status]} className="capitalize text-xs">{b.status.replace('_', ' ')}</Badge>
                          <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'warning'} className="text-xs">{b.paymentStatus}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Room #{b.roomNumber} {b.roomName ? `· ${b.roomName}` : ''} · {b.numGuests} guest{b.numGuests > 1 ? 's' : ''}
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1"><CalendarCheck className="w-3.5 h-3.5" />{b.checkIn} → {b.checkOut}</span>
                          <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{b.guestMobile}</span>
                          <span className="flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" />{formatCurrency(b.totalAmount)}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {b.status === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => updateBookingStatus(b.id, 'approved')}
                              className="bg-green-600 hover:bg-green-700 text-white text-xs">
                              <CheckCircle className="w-3.5 h-3.5 mr-1" />Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => updateBookingStatus(b.id, 'cancelled')} className="text-xs">
                              <X className="w-3.5 h-3.5 mr-1" />Reject
                            </Button>
                          </>
                        )}
                        {b.status === 'approved' && (
                          <Button size="sm" onClick={() => updateBookingStatus(b.id, 'checked_in')}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                            Check In
                          </Button>
                        )}
                        {b.status === 'checked_in' && (
                          <Button size="sm" onClick={() => updateBookingStatus(b.id, 'checked_out')}
                            className="bg-gray-600 hover:bg-gray-700 text-white text-xs">
                            Check Out
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* ── MY BOOKINGS TAB (devotee) ─────────────────────── */}
      {activeTab === 'my bookings' && !isAdmin && (
        <div className="space-y-4">
          {myBookings.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <CalendarCheck className="w-14 h-14 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No bookings yet</p>
              <p className="text-sm mt-1">Book a room from the Rooms tab</p>
            </div>
          ) : (
            <AnimatePresence>
              {myBookings.map((b, i) => (
                <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-base">{b.roomName || `Room #${b.roomNumber}`}</p>
                          <p className="text-xs text-muted-foreground">Room #{b.roomNumber} · {b.numGuests} guest{b.numGuests > 1 ? 's' : ''}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-violet-600">{formatCurrency(b.totalAmount)}</p>
                          <p className="text-xs text-muted-foreground">{b.checkIn} → {b.checkOut}</p>
                        </div>
                      </div>

                      {/* Status banner */}
                      {b.status === 'pending' && (
                        <div className="rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 px-4 py-3">
                          <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">⏳ Awaiting admin approval</p>
                          <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">You will be notified once your booking is reviewed.</p>
                        </div>
                      )}
                      {b.status === 'approved' && b.paymentStatus !== 'paid' && (
                        <div className="rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 px-4 py-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-green-700 dark:text-green-300">Booking Approved!</p>
                            <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">Please pay {formatCurrency(b.totalAmount)} to confirm your stay.</p>
                          </div>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white shrink-0"
                            onClick={() => markPaymentDone(b.id)}>
                            <IndianRupee className="w-3.5 h-3.5 mr-1" />Pay Now
                          </Button>
                        </div>
                      )}
                      {b.status === 'approved' && b.paymentStatus === 'paid' && (
                        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-4 py-3">
                          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Payment Confirmed</p>
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Check-in from {b.checkIn}. Please carry your ID proof.</p>
                        </div>
                      )}
                      {b.status === 'checked_in' && (
                        <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-4 py-3">
                          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">Currently Checked In</p>
                          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Check-out by {b.checkOut}.</p>
                        </div>
                      )}
                      {b.status === 'checked_out' && (
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3">
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Stay Completed</p>
                          <p className="text-xs text-slate-500 mt-0.5">Thank you for your visit. 🙏</p>
                        </div>
                      )}
                      {b.status === 'cancelled' && (
                        <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 px-4 py-3">
                          <p className="text-sm font-semibold text-red-700 dark:text-red-300">Booking Not Approved</p>
                          <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">Please contact the front desk for more information.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          ADD / EDIT ROOM MODAL
      ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {(addOpen || editRoom) && (
          <Modal onClose={() => { setAddOpen(false); setEditRoom(null); setNewRoom({ ...emptyRoom }) }}>
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-600 to-purple-700 p-5 text-white shrink-0">
              <button onClick={() => { setAddOpen(false); setEditRoom(null); setNewRoom({ ...emptyRoom }) }}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-white/70 text-xs">Admin</p>
                  <h2 className="text-lg font-bold">{editRoom ? `Edit: ${editRoom.name || editRoom.roomNumber}` : 'Add Accommodation'}</h2>
                </div>
              </div>
            </div>

            {/* Scrollable form */}
            <div className="overflow-y-auto p-5 space-y-5 flex-1">

              {/* Section: Basic Info */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Basic Information</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Room Number *</FieldLabel>
                    <Input placeholder="e.g. 101" value={newRoom.roomNumber} onChange={e => setNewRoom(p => ({ ...p, roomNumber: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Room Name *</FieldLabel>
                    <Input placeholder="e.g. Shiva Deluxe" value={newRoom.name} onChange={e => setNewRoom(p => ({ ...p, name: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Type</FieldLabel>
                    <Select value={newRoom.type} onValueChange={v => setNewRoom(p => ({ ...p, type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Status</FieldLabel>
                    <Select value={newRoom.status} onValueChange={v => setNewRoom(p => ({ ...p, status: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <FieldLabel>Description</FieldLabel>
                  <textarea
                    rows={2}
                    placeholder="Brief description of the accommodation..."
                    value={newRoom.description}
                    onChange={e => setNewRoom(p => ({ ...p, description: e.target.value }))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                  />
                </div>
              </div>

              {/* Section: Location */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Location</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Floor</FieldLabel>
                    <Input type="number" min="0" value={newRoom.floor} onChange={e => setNewRoom(p => ({ ...p, floor: e.target.value }))} />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <FieldLabel>Block / Wing</FieldLabel>
                    <Input placeholder="e.g. Block A, East Wing" value={newRoom.block} onChange={e => setNewRoom(p => ({ ...p, block: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Section: Capacity */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Capacity</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Max Guests</FieldLabel>
                    <Input type="number" min="1" value={newRoom.capacity} onChange={e => setNewRoom(p => ({ ...p, capacity: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Beds</FieldLabel>
                    <Input type="number" min="1" value={newRoom.beds} onChange={e => setNewRoom(p => ({ ...p, beds: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Room Size</FieldLabel>
                    <Input placeholder="e.g. 250 sqft" value={newRoom.roomSize} onChange={e => setNewRoom(p => ({ ...p, roomSize: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Section: Pricing */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Pricing</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Price/Night (₹) *</FieldLabel>
                    <Input type="number" placeholder="500" value={newRoom.pricePerNight} onChange={e => setNewRoom(p => ({ ...p, pricePerNight: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Security Deposit (₹)</FieldLabel>
                    <Input type="number" placeholder="0" value={newRoom.securityDeposit} onChange={e => setNewRoom(p => ({ ...p, securityDeposit: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Extra Person (₹)</FieldLabel>
                    <Input type="number" placeholder="0" value={newRoom.extraPersonCharge} onChange={e => setNewRoom(p => ({ ...p, extraPersonCharge: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Section: Amenities */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Amenities</p>
                <div className="grid grid-cols-3 gap-2">
                  {AMENITY_LIST.map(a => (
                    <button key={a.key} type="button" onClick={() => toggleAmenity(a.key)}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs transition-all ${newRoom.amenities.includes(a.key) ? 'bg-violet-50 dark:bg-violet-950 border-violet-400 text-violet-700 dark:text-violet-300 font-medium' : 'border-border text-muted-foreground hover:border-violet-300'}`}>
                      <a.icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section: Booking Rules */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Booking Rules</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Check-in Time</FieldLabel>
                    <Input type="time" value={newRoom.checkInTime} onChange={e => setNewRoom(p => ({ ...p, checkInTime: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Check-out Time</FieldLabel>
                    <Input type="time" value={newRoom.checkOutTime} onChange={e => setNewRoom(p => ({ ...p, checkOutTime: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Max Stay (days)</FieldLabel>
                    <Input type="number" min="1" value={newRoom.maxStayDays} onChange={e => setNewRoom(p => ({ ...p, maxStayDays: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Cancellation Policy</FieldLabel>
                    <Input placeholder="e.g. 24hrs before check-in" value={newRoom.cancellationPolicy} onChange={e => setNewRoom(p => ({ ...p, cancellationPolicy: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Required Docs (comma separated)</FieldLabel>
                    <Input placeholder="Aadhaar Card, Passport" value={newRoom.requiredDocs} onChange={e => setNewRoom(p => ({ ...p, requiredDocs: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Section: Images */}
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3">Images</p>
                <label className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer transition-colors ${uploading ? 'opacity-50 pointer-events-none' : 'hover:border-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-950/30'}`}>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                  <Upload className="w-7 h-7 text-violet-500" />
                  <p className="text-sm font-medium text-violet-600">{uploading ? 'Uploading...' : 'Click to upload images'}</p>
                  <p className="text-xs text-muted-foreground">JPG, PNG up to 10MB each</p>
                </label>
                {newRoom.imageURLs.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {newRoom.imageURLs.map((url, i) => (
                      <div key={i} className="relative group">
                        <img src={url} alt="" className="w-20 h-20 object-cover rounded-lg" />
                        <button onClick={() => setNewRoom(p => ({ ...p, imageURLs: p.imageURLs.filter((_, j) => j !== i) }))}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 p-5 border-t bg-white dark:bg-slate-900 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setAddOpen(false); setEditRoom(null); setNewRoom({ ...emptyRoom }) }}>Cancel</Button>
              <Button className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                onClick={editRoom ? handleEditRoom : handleAddRoom} disabled={saving || uploading}>
                {saving ? 'Saving...' : editRoom ? 'Save Changes' : 'Add Accommodation'}
              </Button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════
          VIEW ROOM DETAILS MODAL
      ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {viewRoom && (
          <Modal onClose={() => setViewRoom(null)}>
            <div className="bg-gradient-to-r from-violet-600 to-purple-700 p-5 text-white shrink-0">
              <button onClick={() => setViewRoom(null)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
              <p className="text-white/70 text-xs">{TYPE_LABELS[viewRoom.type]}</p>
              <h2 className="text-xl font-bold">{viewRoom.name || `Room #${viewRoom.roomNumber}`}</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant={STATUS_COLOR[viewRoom.status]} className="capitalize">{viewRoom.status}</Badge>
                <span className="bg-white/20 text-xs rounded-full px-2 py-0.5">#{viewRoom.roomNumber}</span>
                {viewRoom.block && <span className="bg-white/20 text-xs rounded-full px-2 py-0.5">{viewRoom.block}</span>}
                {viewRoom.floor !== undefined && <span className="bg-white/20 text-xs rounded-full px-2 py-0.5">Floor {viewRoom.floor}</span>}
              </div>
            </div>

            <div className="overflow-y-auto p-5 space-y-5 flex-1">
              {/* Image gallery */}
              {viewRoom.imageURLs?.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {viewRoom.imageURLs.map((url, i) => (
                    <img key={i} src={url} alt="" className="h-36 w-52 object-cover rounded-xl shrink-0" />
                  ))}
                </div>
              )}

              {viewRoom.description && (
                <p className="text-sm text-muted-foreground">{viewRoom.description}</p>
              )}

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Capacity', value: `${viewRoom.capacity} guests`, icon: Users },
                  { label: 'Beds', value: `${viewRoom.beds} bed${viewRoom.beds > 1 ? 's' : ''}`, icon: BedDouble },
                  { label: 'Room Size', value: viewRoom.roomSize || '—', icon: Layers },
                ].map(s => (
                  <div key={s.label} className="bg-muted/40 rounded-xl p-3 text-center space-y-1">
                    <s.icon className="w-5 h-5 mx-auto text-violet-500" />
                    <p className="font-semibold text-sm">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Per Night', value: formatCurrency(viewRoom.pricePerNight), icon: IndianRupee },
                  { label: 'Security Deposit', value: formatCurrency(viewRoom.securityDeposit || 0), icon: Star },
                  { label: 'Extra Person', value: formatCurrency(viewRoom.extraPersonCharge || 0), icon: User },
                ].map(s => (
                  <div key={s.label} className="bg-muted/40 rounded-xl p-3 text-center space-y-1">
                    <s.icon className="w-5 h-5 mx-auto text-green-500" />
                    <p className="font-semibold text-sm">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>

              {(viewRoom.amenities || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {viewRoom.amenities.map(a => {
                      const Icon = AMENITY_ICON[a]
                      return (
                        <span key={a} className="flex items-center gap-1.5 text-xs bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-2.5 py-1 rounded-full border border-violet-200 dark:border-violet-800">
                          {Icon && <Icon className="w-3.5 h-3.5" />}{a}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /><span>Check-in: <strong>{viewRoom.checkInTime || '—'}</strong></span></div>
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /><span>Check-out: <strong>{viewRoom.checkOutTime || '—'}</strong></span></div>
                <div className="flex items-center gap-2"><CalendarCheck className="w-4 h-4 text-muted-foreground" /><span>Max: <strong>{viewRoom.maxStayDays || '—'} days</strong></span></div>
              </div>

              {viewRoom.cancellationPolicy && (
                <p className="text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl">
                  <strong>Cancellation:</strong> {viewRoom.cancellationPolicy}
                </p>
              )}

              {(viewRoom.requiredDocs || []).length > 0 && (
                <p className="text-xs text-muted-foreground">
                  <strong>Required docs:</strong> {viewRoom.requiredDocs.join(', ')}
                </p>
              )}
            </div>

            <div className="shrink-0 p-5 border-t bg-white dark:bg-slate-900 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setViewRoom(null)}>Close</Button>
              <Button className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600"
                disabled={viewRoom.status !== 'available'}
                onClick={() => { setViewRoom(null); setBookingRoom(viewRoom) }}>
                <ChevronRight className="w-4 h-4 mr-1" />
                {viewRoom.status === 'available' ? 'Book This Room' : 'Not Available'}
              </Button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════
          BOOKING MODAL
      ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {bookingRoom && (
          <Modal onClose={() => setBookingRoom(null)}>
            <div className="bg-gradient-to-r from-violet-600 to-purple-700 p-5 text-white shrink-0">
              <button onClick={() => setBookingRoom(null)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
              <p className="text-white/70 text-xs">Room Booking</p>
              <h2 className="text-xl font-bold">{bookingRoom.name || `Room #${bookingRoom.roomNumber}`}</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="bg-white/20 text-xs rounded-full px-2 py-0.5 flex items-center gap-1">
                  <Users className="w-3 h-3" /> {bookingRoom.capacity} guests max
                </span>
                <span className="bg-white/20 text-xs rounded-full px-2 py-0.5 flex items-center gap-1">
                  <IndianRupee className="w-3 h-3" /> {formatCurrency(bookingRoom.pricePerNight)}/night
                </span>
                {bookingRoom.checkInTime && (
                  <span className="bg-white/20 text-xs rounded-full px-2 py-0.5">
                    Check-in: {bookingRoom.checkInTime}
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-y-auto p-5 space-y-4 flex-1">
              <p className="text-xs font-bold text-violet-600 uppercase tracking-widest">Guest Details</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <FieldLabel>Full Name *</FieldLabel>
                  <Input placeholder="Enter full name" value={newBooking.guestName} onChange={e => setNewBooking(p => ({ ...p, guestName: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Mobile Number *</FieldLabel>
                  <div className="flex gap-2">
                    <span className="flex items-center px-3 rounded-md border bg-muted text-sm text-muted-foreground">+91</span>
                    <Input placeholder="10-digit number" value={newBooking.guestMobile} onChange={e => setNewBooking(p => ({ ...p, guestMobile: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <FieldLabel>Email</FieldLabel>
                  <Input type="email" placeholder="optional@email.com" value={newBooking.guestEmail} onChange={e => setNewBooking(p => ({ ...p, guestEmail: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>No. of Guests</FieldLabel>
                  <Input type="number" min="1" max={bookingRoom.capacity} value={newBooking.numGuests} onChange={e => setNewBooking(p => ({ ...p, numGuests: e.target.value }))} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <FieldLabel>ID Proof Type *</FieldLabel>
                  <Select value={newBooking.idProofType} onValueChange={v => setNewBooking(p => ({ ...p, idProofType: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aadhaar">Aadhaar Card</SelectItem>
                      <SelectItem value="pan">PAN Card</SelectItem>
                      <SelectItem value="passport">Passport</SelectItem>
                      <SelectItem value="driving">Driving License</SelectItem>
                      <SelectItem value="voter">Voter ID</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>ID Number *</FieldLabel>
                  <Input placeholder="Enter ID number" value={newBooking.idProofNumber} onChange={e => setNewBooking(p => ({ ...p, idProofNumber: e.target.value }))} />
                </div>
              </div>

              <p className="text-xs font-bold text-violet-600 uppercase tracking-widest pt-1">Stay Details</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <FieldLabel>Check-in Date *</FieldLabel>
                  <Input type="date" value={newBooking.checkIn} onChange={e => setNewBooking(p => ({ ...p, checkIn: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Check-out Date *</FieldLabel>
                  <Input type="date" value={newBooking.checkOut} onChange={e => setNewBooking(p => ({ ...p, checkOut: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1.5">
                <FieldLabel>Purpose of Visit</FieldLabel>
                <Select value={newBooking.purpose} onValueChange={v => setNewBooking(p => ({ ...p, purpose: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pilgrimage">Pilgrimage</SelectItem>
                    <SelectItem value="meditation">Meditation Retreat</SelectItem>
                    <SelectItem value="festival">Festival</SelectItem>
                    <SelectItem value="seva">Seva Camp</SelectItem>
                    <SelectItem value="course">Spiritual Course</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Cost summary */}
              {calcNights() > 0 && (
                <div className="bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wide">Cost Summary</p>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formatCurrency(bookingRoom.pricePerNight)} × {calcNights()} night{calcNights() > 1 ? 's' : ''}</span>
                    <span>{formatCurrency(Number(bookingRoom.pricePerNight) * calcNights())}</span>
                  </div>
                  {Math.max(0, Number(newBooking.numGuests) - Number(bookingRoom.capacity)) > 0 && Number(bookingRoom.extraPersonCharge) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Extra {Math.max(0, Number(newBooking.numGuests) - Number(bookingRoom.capacity))} person(s) beyond capacity</span>
                      <span>{formatCurrency(Math.max(0, Number(newBooking.numGuests) - Number(bookingRoom.capacity)) * Number(bookingRoom.extraPersonCharge))}</span>
                    </div>
                  )}
                  {Number(bookingRoom.securityDeposit) > 0 && (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Security Deposit (refundable)</span>
                      <span>{formatCurrency(Number(bookingRoom.securityDeposit))}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold border-t pt-2 text-sm">
                    <span>Total</span>
                    <span className="text-violet-700 dark:text-violet-300">
                      {formatCurrency(
                        Number(bookingRoom.pricePerNight) * calcNights() +
                        Math.max(0, Number(newBooking.numGuests) - Number(bookingRoom.capacity)) * Number(bookingRoom.extraPersonCharge || 0) +
                        Number(bookingRoom.securityDeposit || 0)
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 p-5 border-t bg-white dark:bg-slate-900 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setBookingRoom(null)}>Cancel</Button>
              <Button className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                onClick={handleBooking} disabled={saving}>
                <CheckCircle className="w-4 h-4 mr-1" />
                {saving ? 'Submitting...' : 'Confirm Booking'}
              </Button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════
          STATUS CONFIRM DIALOG
      ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {statusConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setStatusConfirm(null)} />
            <motion.div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', damping: 25, stiffness: 350 }}>
              <h3 className="text-lg font-bold mb-1">Change Room Status</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Are you sure you want to change <strong>{statusConfirm.room.name || `#${statusConfirm.room.roomNumber}`}</strong> status from{' '}
                <span className="font-semibold capitalize text-foreground">{statusConfirm.room.status}</span> to{' '}
                <span className="font-semibold capitalize text-violet-600">{statusConfirm.newStatus}</span>?
              </p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStatusConfirm(null)}>Cancel</Button>
                <Button className="flex-1 bg-violet-600 hover:bg-violet-700 text-white" onClick={handleStatusChange}>
                  Confirm
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
