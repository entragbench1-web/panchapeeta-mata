import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, Clock, Plus, Search, X, CalendarDays,
  CheckCircle, ChevronRight, Users, PlusCircle, Trash2,
  Upload, Printer, IndianRupee,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import type { Seva, SevaBooking, SevaFamilyMember } from '@/types'
import toast from 'react-hot-toast'
import { subscribeCol, subscribeColWhere, fsAdd, fsUpdate } from '@/services/firestore'
import { useAuthStore } from '@/store/authStore'
import { uploadToCloudinary } from '@/services/cloudinary'

// ── Constants ─────────────────────────────────────────────
const ADMIN_ROLES = ['super_admin', 'admin', 'manager']

const categoryColors: Record<string, string> = {
  archana: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
  abhisheka: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  rudrabhisheka: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  homa: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  annadana: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  festival: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

const BOOKING_STATUS_COLOR: Record<string, 'warning' | 'success' | 'secondary' | 'destructive'> = {
  pending: 'warning', approved: 'success', completed: 'secondary', cancelled: 'destructive',
}

const NAKSHATRAS = [
  'Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya',
  'Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati',
  'Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana',
  'Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati',
]
const RAASHIS = [
  'Mesha (Aries)','Vrishabha (Taurus)','Mithuna (Gemini)','Karka (Cancer)',
  'Simha (Leo)','Kanya (Virgo)','Tula (Libra)','Vrischika (Scorpio)',
  'Dhanu (Sagittarius)','Makara (Capricorn)','Kumbha (Aquarius)','Meena (Pisces)',
]

// ── Helpers ────────────────────────────────────────────────
const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{children}</Label>
)

const emptyMember = (): SevaFamilyMember => ({ name: '', gothra: '', raashi: '', nakshatra: '' })

// ── Main ───────────────────────────────────────────────────
export default function SevaPage() {
  const { user } = useAuthStore()
  const isAdmin = ADMIN_ROLES.includes(user?.role || '')

  const [sevas, setSevas] = useState<Seva[]>([])
  const [bookings, setBookings] = useState<SevaBooking[]>([])
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'sevas' | 'bookings' | 'my bookings'>('sevas')
  const [myBookings, setMyBookings] = useState<SevaBooking[]>([])

  // booking flow
  const [bookingSeva, setBookingSeva] = useState<Seva | null>(null)
  const [step, setStep] = useState(1)

  // step 1
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')

  // step 2 — main devotee + family
  const [devoteeName, setDevoteeName] = useState('')
  const [gothra, setGothra] = useState('')
  const [raashi, setRaashi] = useState('')
  const [nakshatra, setNakshatra] = useState('')
  const [purpose, setPurpose] = useState('')
  const [purposeCustom, setPurposeCustom] = useState('')
  const [familyMembers, setFamilyMembers] = useState<SevaFamilyMember[]>([])

  // admin seva form
  const [addOpen, setAddOpen] = useState(false)
  const [editSeva, setEditSeva] = useState<Seva | null>(null)
  const [toggleConfirm, setToggleConfirm] = useState<Seva | null>(null)
  const [saving, setSaving] = useState(false)

  const emptySevaForm = {
    name: '', category: 'archana', description: '', price: '', duration: '30 Mins',
    availableDays: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
    timeSlots: '6:00 AM,9:00 AM,5:00 PM',
    maxBookings: '10', imageURL: '',
  }
  const [newSeva, setNewSeva] = useState({ ...emptySevaForm })
  const [uploading, setUploading] = useState(false)
  const [receiptBooking, setReceiptBooking] = useState<SevaBooking | null>(null)

  useEffect(() => subscribeCol<Seva>('sevas', setSevas, 'name'), [])
  useEffect(() => {
    if (isAdmin) return subscribeCol<SevaBooking>('sevaBookings', setBookings)
  }, [isAdmin])
  useEffect(() => {
    if (!isAdmin && user?.uid) {
      const uid = user.uid
      return subscribeColWhere<SevaBooking>('sevaBookings', 'devotee_id', uid, (all) => {
        // sort client-side by createdAt desc
        const sorted = [...all].sort((a, b) => {
          const ta = (a.createdAt as unknown as { toDate?: () => Date })?.toDate?.()?.getTime() ?? 0
          const tb = (b.createdAt as unknown as { toDate?: () => Date })?.toDate?.()?.getTime() ?? 0
          return tb - ta
        })
        setMyBookings(sorted)
      })
    }
  }, [isAdmin, user?.uid])

  const filtered = sevas.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.includes(search.toLowerCase())
  )

  // ── Booking handlers ──────────────────────────────────────
  const handleBook = (seva: Seva) => {
    setBookingSeva(seva)
    setStep(1)
    setSelectedDate('')
    setSelectedSlot('')
    setDevoteeName('')
    setGothra('')
    setRaashi('')
    setNakshatra('')
    setPurpose('')
    setPurposeCustom('')
    setFamilyMembers([])
  }

  const addFamilyMember = () => setFamilyMembers(p => [...p, emptyMember()])
  const removeFamilyMember = (i: number) => setFamilyMembers(p => p.filter((_, idx) => idx !== i))
  const updateMember = (i: number, field: keyof SevaFamilyMember, val: string) =>
    setFamilyMembers(p => p.map((m, idx) => idx === i ? { ...m, [field]: val } : m))

  const canProceedStep1 = selectedDate && selectedSlot
  const canProceedStep2 = devoteeName.trim()

  const handleConfirmBooking = async () => {
    if (!bookingSeva) return
    const finalPurpose = purpose === 'custom' ? purposeCustom : purpose
    setSaving(true)
    try {
      await fsAdd('sevaBookings', {
        sevaId: bookingSeva.id,
        sevaName: bookingSeva.name,
        devoteeId: user?.uid || '',
        devoteeName,
        gothra, raashi, nakshatra,
        familyMembers,
        date: selectedDate,
        slot: selectedSlot,
        purpose: finalPurpose,
        amount: bookingSeva.price,
        status: 'pending',
        paymentStatus: 'pending',
      })
      toast.success('✅ Booking submitted! Check "My Bookings" for status updates.')
      setBookingSeva(null)
      setActiveTab('my bookings')
    } catch {
      toast.error('Booking failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Admin booking actions ─────────────────────────────────
  const updateBookingStatus = async (id: string, status: string) => {
    try {
      await fsUpdate('sevaBookings', id, { status })
      if (status === 'approved') toast.success('Booking approved! Devotee will see the confirmation.')
      else if (status === 'cancelled') toast.error('Booking rejected.')
      else if (status === 'completed') toast.success('Seva marked as completed 🙏')
      else toast.success(`Booking ${status}`)
    } catch {
      toast.error('Update failed')
    }
  }

  const markPaymentDone = async (booking: SevaBooking) => {
    try {
      await fsUpdate('sevaBookings', booking.id, { paymentStatus: 'paid' })
      toast.success('Payment confirmed! 🙏 Your seva is booked.')
      setReceiptBooking({ ...booking, paymentStatus: 'paid' })
    } catch {
      toast.error('Update failed')
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const result = await uploadToCloudinary(file, 'panchapeeta/sevas')
      setNewSeva(p => ({ ...p, imageURL: result.secureUrl }))
      toast.success('Image uploaded')
    } catch {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  // ── Seva CRUD ─────────────────────────────────────────────
  const openEditSeva = (seva: Seva) => {
    setNewSeva({
      name: seva.name, category: seva.category, description: seva.description || '',
      price: String(seva.price), duration: seva.duration,
      availableDays: (seva.availableDays || []).join(', '),
      timeSlots: (seva.timeSlots || ['6:00 AM', '9:00 AM', '5:00 PM']).join(', '),
      maxBookings: String(seva.maxBookings),
      imageURL: seva.imageURL || '',
    })
    setEditSeva(seva)
  }

  const buildSevaPayload = () => ({
    name: newSeva.name, category: newSeva.category, description: newSeva.description,
    price: Number(newSeva.price), duration: newSeva.duration,
    availableDays: newSeva.availableDays.split(',').map(s => s.trim()).filter(Boolean),
    timeSlots: newSeva.timeSlots.split(',').map(s => s.trim()).filter(Boolean),
    maxBookings: Number(newSeva.maxBookings),
    imageURL: newSeva.imageURL,
  })

  const handleAddSeva = async () => {
    if (!newSeva.name || !newSeva.price) { toast.error('Name and price are required'); return }
    setSaving(true)
    try {
      await fsAdd('sevas', { ...buildSevaPayload(), isActive: true })
      toast.success('Seva added!')
      setAddOpen(false)
      setNewSeva({ ...emptySevaForm })
    } catch { toast.error('Failed to add seva') } finally { setSaving(false) }
  }

  const handleSaveEditSeva = async () => {
    if (!editSeva || !newSeva.name || !newSeva.price) { toast.error('Name and price are required'); return }
    setSaving(true)
    try {
      await fsUpdate('sevas', editSeva.id, buildSevaPayload())
      toast.success('Seva updated!')
      setEditSeva(null)
      setNewSeva({ ...emptySevaForm })
    } catch { toast.error('Failed to update seva') } finally { setSaving(false) }
  }

  const handleToggleActive = async () => {
    if (!toggleConfirm) return
    try {
      await fsUpdate('sevas', toggleConfirm.id, { isActive: !toggleConfirm.isActive })
      toast.success(`Seva ${toggleConfirm.isActive ? 'deactivated' : 'activated'}`)
      setToggleConfirm(null)
    } catch { toast.error('Update failed') }
  }

  const slots = bookingSeva?.timeSlots?.length ? bookingSeva.timeSlots : ['6:00 AM', '9:00 AM', '5:00 PM']
  const finalPurpose = purpose === 'custom' ? purposeCustom : purpose

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Seva Booking</h1>
          <p className="text-muted-foreground">Book spiritual services for you and your family</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Add Seva
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {(isAdmin
          ? (['sevas', 'bookings'] as const)
          : (['sevas', 'my bookings'] as const)
        ).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as typeof activeTab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-800 shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {tab}
            {tab === 'bookings' && isAdmin && bookings.filter(b => b.status === 'pending').length > 0 && (
              <span className="ml-1 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {bookings.filter(b => b.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── SEVAS TAB ─────────────────────────────────────── */}
      {activeTab === 'sevas' && (
        <>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search sevas..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {sevas.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Heart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No seva services added yet</p>
              {isAdmin && <p className="text-sm mt-1">Click "Add Seva" to create seva offerings</p>}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((seva, i) => (
              <motion.div key={seva.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="hover:shadow-md transition-shadow h-full flex flex-col overflow-hidden">
                  {(seva.imageURL || (seva as any).image_url) ? (
                    <div className="h-36 w-full overflow-hidden">
                      <img src={seva.imageURL || (seva as any).image_url} alt={seva.name} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-2 bg-gradient-to-r from-orange-500 to-rose-500" />
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{seva.name}</CardTitle>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[seva.category] || categoryColors.other}`}>
                          {seva.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">{formatCurrency(seva.price)}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-3">
                    <CardDescription className="text-sm">{seva.description}</CardDescription>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{seva.duration}</div>
                      <div className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />Max {seva.maxBookings}/day</div>
                    </div>
                    {(seva.timeSlots || []).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {(seva.timeSlots || []).map(t => (
                          <span key={t} className="text-xs bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full border border-orange-200 dark:border-orange-800">{t}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {(seva.availableDays || []).slice(0, 4).map(d => (
                        <span key={d} className="text-xs bg-muted px-1.5 py-0.5 rounded">{d}</span>
                      ))}
                      {(seva.availableDays?.length || 0) > 4 && <span className="text-xs text-muted-foreground">+{seva.availableDays.length - 4} more</span>}
                    </div>

                    {isAdmin ? (
                      <div className="mt-auto space-y-2">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50 border">
                          <span className="text-xs font-medium text-muted-foreground">Status</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${seva.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'}`}>
                            {seva.isActive ? '🟢 Active' : '🔴 Inactive'}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditSeva(seva)}>✏️ Edit</Button>
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => setToggleConfirm(seva)}>
                            {seva.isActive ? '⏸ Deactivate' : '▶ Activate'}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button className="w-full mt-auto bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white" onClick={() => handleBook(seva)} disabled={!seva.isActive}>
                        {seva.isActive ? 'Book This Seva' : 'Unavailable'}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ── BOOKINGS TAB (admin) ───────────────────────────── */}
      {activeTab === 'bookings' && isAdmin && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <CalendarDays className="w-14 h-14 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No bookings yet</p>
            </div>
          ) : bookings.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="overflow-hidden">
                {/* Colored top stripe by status */}
                <div className={`h-1 w-full ${b.status === 'pending' ? 'bg-amber-400' : b.status === 'approved' ? 'bg-green-500' : b.status === 'completed' ? 'bg-blue-500' : 'bg-red-400'}`} />
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    {/* Left: details */}
                    <div className="flex-1 min-w-0 space-y-3">
                      {/* Top row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base">{b.devoteeName}</span>
                        <Badge variant={BOOKING_STATUS_COLOR[b.status]} className="capitalize">{b.status}</Badge>
                        <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'warning'} className="capitalize">{b.paymentStatus}</Badge>
                      </div>

                      {/* Seva + time */}
                      <div className="flex flex-wrap gap-3 text-sm">
                        <span className="flex items-center gap-1.5 bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-2.5 py-1 rounded-full text-xs font-medium">
                          <Heart className="w-3 h-3" />{b.sevaName}
                        </span>
                        <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
                          <CalendarDays className="w-3.5 h-3.5" />{b.date}
                        </span>
                        <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
                          <Clock className="w-3.5 h-3.5" />{b.slot}
                        </span>
                        <span className="text-xs font-semibold text-foreground">{formatCurrency(b.amount)}</span>
                      </div>

                      {/* Main devotee sankalpa */}
                      <div className="bg-muted/40 rounded-xl p-3 space-y-1.5">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Sankalpa — {b.devoteeName}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          {b.gothra && <span className="text-muted-foreground">Gothra: <span className="font-medium text-foreground">{b.gothra}</span></span>}
                          {b.raashi && <span className="text-muted-foreground">Raashi: <span className="font-medium text-foreground">{b.raashi}</span></span>}
                          {b.nakshatra && <span className="text-muted-foreground">Nakshatra: <span className="font-medium text-foreground">{b.nakshatra}</span></span>}
                          {b.purpose && <span className="text-muted-foreground">Purpose: <span className="font-medium text-foreground capitalize">{b.purpose}</span></span>}
                          {!b.gothra && !b.raashi && !b.nakshatra && !b.purpose && <span className="text-muted-foreground italic">No sankalpa details provided</span>}
                        </div>
                      </div>

                      {/* Family members */}
                      {(b.familyMembers || []).length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Family Members ({b.familyMembers.length})</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {b.familyMembers.map((m, idx) => (
                              <div key={idx} className="bg-white dark:bg-slate-800 border rounded-lg px-3 py-2 space-y-0.5">
                                <p className="text-sm font-semibold">{m.name || `Member ${idx + 1}`}</p>
                                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                                  {m.gothra && <span>Gothra: <span className="text-foreground font-medium">{m.gothra}</span></span>}
                                  {m.raashi && <span>Raashi: <span className="text-foreground font-medium">{m.raashi}</span></span>}
                                  {m.nakshatra && <span>Nakshatra: <span className="text-foreground font-medium">{m.nakshatra}</span></span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right: action buttons */}
                    <div className="flex flex-col gap-2 shrink-0">
                      {b.status === 'pending' && (
                        <>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1.5 min-w-28"
                            onClick={() => updateBookingStatus(b.id, 'approved')}>
                            <CheckCircle className="w-3.5 h-3.5" />Approve
                          </Button>
                          <Button size="sm" variant="destructive" className="gap-1.5 min-w-28"
                            onClick={() => updateBookingStatus(b.id, 'cancelled')}>
                            <X className="w-3.5 h-3.5" />Reject
                          </Button>
                        </>
                      )}
                      {b.status === 'approved' && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
                          onClick={() => updateBookingStatus(b.id, 'completed')}>
                          <CheckCircle className="w-3.5 h-3.5" />Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── MY BOOKINGS TAB (devotee) ─────────────────────── */}
      {activeTab === 'my bookings' && !isAdmin && (
        <div className="space-y-4">
          {myBookings.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Heart className="w-14 h-14 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No bookings yet</p>
              <p className="text-sm mt-1">Book a seva from the Sevas tab</p>
            </div>
          ) : myBookings.map((b, i) => {
            const isPaid = b.paymentStatus === 'paid'
            const stripeColor =
              b.status === 'pending' ? 'bg-amber-400' :
              b.status === 'approved' && !isPaid ? 'bg-green-500' :
              b.status === 'approved' && isPaid ? 'bg-emerald-600' :
              b.status === 'completed' ? 'bg-blue-500' : 'bg-red-400'

            return (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className="overflow-hidden">
                  <div className={`h-1.5 w-full ${stripeColor}`} />
                  <CardContent className="p-5 space-y-4">

                    {/* Header row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-base">{b.sevaName}</span>
                          <Badge variant={BOOKING_STATUS_COLOR[b.status]} className="capitalize">{b.status}</Badge>
                          <Badge variant={isPaid ? 'success' : 'warning'} className="capitalize text-xs">
                            {isPaid ? '✓ Paid' : 'Payment Pending'}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" />{b.date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{b.slot}</span>
                          <span className="font-bold text-foreground text-sm">{formatCurrency(b.amount)}</span>
                        </div>
                      </div>
                    </div>

                    {/* ── Status banners ── */}
                    {b.status === 'pending' && (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-amber-800 dark:text-amber-200 text-sm">Booking Submitted — Awaiting Approval</p>
                            <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                              Your seva booking for <strong>{b.sevaName}</strong> on <strong>{b.date}</strong> at <strong>{b.slot}</strong> has been received.
                              The admin will review and approve it shortly.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {b.status === 'approved' && !isPaid && (
                      <div className="rounded-xl border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-950/40 p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-green-800 dark:text-green-200 text-sm">🎉 Booking Approved!</p>
                            <p className="text-xs text-green-700 dark:text-green-300 mt-0.5">
                              Your booking for <strong>{b.sevaName}</strong> has been approved by the admin.
                              Please complete the payment of <strong>{formatCurrency(b.amount)}</strong> to confirm your seva.
                            </p>
                          </div>
                        </div>
                        <Button
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold"
                          onClick={() => markPaymentDone(b)}>
                          Pay {formatCurrency(b.amount)} — Confirm Seva
                        </Button>
                      </div>
                    )}

                    {b.status === 'approved' && isPaid && (
                      <div className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-emerald-800 dark:text-emerald-200 text-sm">✅ Payment Received — Seva Confirmed!</p>
                            <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                              Your payment is confirmed. Please be present on <strong>{b.date}</strong> at <strong>{b.slot}</strong>.
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="w-full border-emerald-400 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
                          onClick={() => setReceiptBooking(b)}>
                          <Printer className="w-3.5 h-3.5 mr-1.5" />View / Print Receipt
                        </Button>
                      </div>
                    )}

                    {b.status === 'cancelled' && (
                      <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center shrink-0 mt-0.5">
                            <X className="w-4 h-4 text-red-600 dark:text-red-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-red-800 dark:text-red-200 text-sm">Booking Cancelled</p>
                            <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                              This booking was not approved. Please contact the matha for more details or try booking again.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {b.status === 'completed' && (
                      <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-blue-800 dark:text-blue-200 text-sm">Seva Completed 🙏</p>
                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                              Thank you for participating in <strong>{b.sevaName}</strong>. May the blessings be with you.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sankalpa */}
                    <div className="bg-muted/40 rounded-xl p-3 text-xs space-y-1">
                      <p className="font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Sankalpa Details</p>
                      <div className="flex flex-wrap gap-x-5 gap-y-1">
                        <span className="text-muted-foreground">Name: <span className="font-medium text-foreground">{b.devoteeName}</span></span>
                        {b.gothra && <span className="text-muted-foreground">Gothra: <span className="font-medium text-foreground">{b.gothra}</span></span>}
                        {b.raashi && <span className="text-muted-foreground">Raashi: <span className="font-medium text-foreground">{b.raashi}</span></span>}
                        {b.nakshatra && <span className="text-muted-foreground">Nakshatra: <span className="font-medium text-foreground">{b.nakshatra}</span></span>}
                        {b.purpose && <span className="text-muted-foreground">Purpose: <span className="font-medium text-foreground capitalize">{b.purpose}</span></span>}
                      </div>
                      {(b.familyMembers || []).length > 0 && (
                        <p className="text-muted-foreground pt-1">{b.familyMembers.length} family member(s) included</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          BOOKING MODAL
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {bookingSeva && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setBookingSeva(null)} />
            <motion.div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>

              {/* Gradient header */}
              <div className="shrink-0 bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 p-5 text-white">
                <button onClick={() => setBookingSeva(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/70 text-xs">Seva Booking</p>
                    <h2 className="text-xl font-bold leading-tight capitalize">{bookingSeva.name}</h2>
                    <p className="text-white/80 text-xs capitalize">{bookingSeva.category} · {bookingSeva.duration}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-white/70 text-xs">Amount</p>
                    <p className="text-2xl font-bold">{formatCurrency(bookingSeva.price)}</p>
                  </div>
                </div>
                {/* Step indicator */}
                <div className="flex items-center">
                  {['Date & Slot', 'Sankalpa', 'Confirm'].map((s, idx) => (
                    <div key={s} className="flex items-center flex-1 last:flex-none">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all shrink-0 ${step > idx + 1 ? 'bg-white text-orange-600' : step === idx + 1 ? 'bg-white text-orange-600 ring-2 ring-white/50' : 'bg-white/30 text-white'}`}>
                          {step > idx + 1 ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span className={`text-xs font-medium ${step === idx + 1 ? 'text-white' : 'text-white/50'}`}>{s}</span>
                      </div>
                      {idx < 2 && <ChevronRight className="w-3 h-3 text-white/40 mx-1 flex-1" />}
                    </div>
                  ))}
                </div>
              </div>

              {/* Scrollable body */}
              <div className="overflow-y-auto flex-1 p-5">
                <AnimatePresence mode="wait">

                  {/* STEP 1: Date & Slot */}
                  {step === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <div className="space-y-1.5">
                        <FieldLabel>Select Date *</FieldLabel>
                        <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]} />
                      </div>
                      <div className="space-y-2">
                        <FieldLabel>Select Time Slot *</FieldLabel>
                        <div className="grid grid-cols-3 gap-2">
                          {slots.map(t => (
                            <button key={t} type="button" onClick={() => setSelectedSlot(t)}
                              className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${selectedSlot === t ? 'border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400' : 'border-border hover:border-orange-400 bg-background text-foreground'}`}>
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 text-xs text-orange-700 dark:text-orange-300">
                        Available: {(bookingSeva.availableDays || []).join(', ')} · Max {bookingSeva.maxBookings} bookings/day
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: Sankalpa — main devotee + family */}
                  {step === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                      {/* Main devotee */}
                      <div>
                        <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-3">Main Devotee</p>
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <FieldLabel>Full Name *</FieldLabel>
                            <Input placeholder="Name as in Sankalpa" value={devoteeName} onChange={e => setDevoteeName(e.target.value)} />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1.5">
                              <FieldLabel>Gothra</FieldLabel>
                              <Input placeholder="e.g. Kashyapa" value={gothra} onChange={e => setGothra(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                              <FieldLabel>Raashi</FieldLabel>
                              <Select value={raashi} onValueChange={setRaashi}>
                                <SelectTrigger className="bg-background"><SelectValue placeholder="Select" /></SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                                  {RAASHIS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <FieldLabel>Nakshatra</FieldLabel>
                              <Select value={nakshatra} onValueChange={setNakshatra}>
                                <SelectTrigger className="bg-background"><SelectValue placeholder="Select" /></SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                                  {NAKSHATRAS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          {/* Purpose */}
                          <div className="space-y-1.5">
                            <FieldLabel>Purpose / Prayer</FieldLabel>
                            <Select value={purpose} onValueChange={setPurpose}>
                              <SelectTrigger className="bg-background"><SelectValue placeholder="Select intention" /></SelectTrigger>
                              <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                                <SelectItem value="health">Health & Wellness</SelectItem>
                                <SelectItem value="prosperity">Prosperity & Success</SelectItem>
                                <SelectItem value="family">Family Wellbeing</SelectItem>
                                <SelectItem value="education">Education</SelectItem>
                                <SelectItem value="marriage">Marriage & Relationships</SelectItem>
                                <SelectItem value="general">General Blessings</SelectItem>
                                <SelectItem value="custom">✏️ Type my own...</SelectItem>
                              </SelectContent>
                            </Select>
                            {purpose === 'custom' && (
                              <Input placeholder="Describe your prayer/intention..." value={purposeCustom} onChange={e => setPurposeCustom(e.target.value)} className="mt-2" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Family members */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">Family Members</p>
                          <button type="button" onClick={addFamilyMember}
                            className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 font-medium">
                            <PlusCircle className="w-4 h-4" />Add Member
                          </button>
                        </div>
                        {familyMembers.length === 0 && (
                          <div className="text-center py-4 border-2 border-dashed rounded-xl text-muted-foreground text-xs">
                            <Users className="w-6 h-6 mx-auto mb-1 opacity-40" />
                            Click "Add Member" to include family members in this seva
                          </div>
                        )}
                        {familyMembers.map((member, idx) => (
                          <div key={idx} className="border rounded-xl p-3 space-y-2 mb-2 bg-muted/20">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-muted-foreground">Member {idx + 1}</span>
                              <button type="button" onClick={() => removeFamilyMember(idx)} className="text-red-500 hover:text-red-700">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <Input placeholder="Full Name *" value={member.name} onChange={e => updateMember(idx, 'name', e.target.value)} />
                            <div className="grid grid-cols-3 gap-2">
                              <Input placeholder="Gothra" value={member.gothra} onChange={e => updateMember(idx, 'gothra', e.target.value)} className="text-xs" />
                              <Select value={member.raashi} onValueChange={v => updateMember(idx, 'raashi', v)}>
                                <SelectTrigger className="text-xs bg-background"><SelectValue placeholder="Raashi" /></SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                                  {RAASHIS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                </SelectContent>
                              </Select>
                              <Select value={member.nakshatra} onValueChange={v => updateMember(idx, 'nakshatra', v)}>
                                <SelectTrigger className="text-xs bg-background"><SelectValue placeholder="Nakshatra" /></SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                                  {NAKSHATRAS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: Confirm */}
                  {step === 3 && (
                    <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <div className="rounded-xl bg-muted/40 border p-4 space-y-2.5">
                        <h4 className="font-semibold text-sm">Booking Summary</h4>
                        <div className="text-sm divide-y divide-border">
                          {/* Fixed rows */}
                          {[
                            { label: 'Seva', value: bookingSeva.name },
                            { label: 'Date', value: selectedDate },
                            { label: 'Time Slot', value: selectedSlot },
                          ].map(row => (
                            <div key={row.label} className="flex justify-between py-1.5">
                              <span className="text-muted-foreground">{row.label}</span>
                              <span className="font-medium">{row.value}</span>
                            </div>
                          ))}

                          {/* Main devotee block */}
                          <div className="py-2 space-y-1">
                            <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-1">Main Devotee</p>
                            <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{devoteeName}</span></div>
                            {gothra && <div className="flex justify-between"><span className="text-muted-foreground">Gothra</span><span className="font-medium">{gothra}</span></div>}
                            {raashi && <div className="flex justify-between"><span className="text-muted-foreground">Raashi</span><span className="font-medium">{raashi}</span></div>}
                            {nakshatra && <div className="flex justify-between"><span className="text-muted-foreground">Nakshatra</span><span className="font-medium">{nakshatra}</span></div>}
                            {finalPurpose && <div className="flex justify-between"><span className="text-muted-foreground">Purpose</span><span className="font-medium capitalize text-right max-w-[55%]">{finalPurpose}</span></div>}
                          </div>

                          {/* Family members */}
                          {familyMembers.length > 0 && (
                            <div className="py-2 space-y-3">
                              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">Family Members ({familyMembers.length})</p>
                              {familyMembers.map((m, idx) => (
                                <div key={idx} className="bg-white dark:bg-slate-800 rounded-lg p-2.5 space-y-1 border border-border">
                                  <p className="font-semibold text-sm">{m.name || `Member ${idx + 1}`}</p>
                                  <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                                    {m.gothra && <span className="text-xs text-muted-foreground">Gothra: <span className="text-foreground font-medium">{m.gothra}</span></span>}
                                    {m.raashi && <span className="text-xs text-muted-foreground">Raashi: <span className="text-foreground font-medium">{m.raashi}</span></span>}
                                    {m.nakshatra && <span className="text-xs text-muted-foreground">Nakshatra: <span className="text-foreground font-medium">{m.nakshatra}</span></span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex justify-between font-bold text-base pt-2 border-t">
                          <span>Total Amount</span>
                          <span className="text-orange-600">{formatCurrency(bookingSeva.price)}</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 text-xs text-green-700 dark:text-green-300 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        Booking will be confirmed after admin approval. You will be notified.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer buttons */}
              <div className="shrink-0 p-4 border-t bg-white dark:bg-slate-900 flex gap-3">
                {step > 1 ? (
                  <Button variant="outline" className="flex-1" onClick={() => setStep(s => s - 1)}>Back</Button>
                ) : (
                  <Button variant="outline" className="flex-1" onClick={() => setBookingSeva(null)}>Cancel</Button>
                )}
                {step < 3 ? (
                  <Button className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                    disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}
                    onClick={() => setStep(s => s + 1)}>
                    Continue <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                    onClick={handleConfirmBooking} disabled={saving}>
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {saving ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════
          ADD / EDIT SEVA MODAL (Admin)
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {(addOpen || editSeva) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setAddOpen(false); setEditSeva(null) }} />
            <motion.div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
              <div className="bg-gradient-to-r from-orange-500 to-rose-500 p-5 text-white shrink-0">
                <button onClick={() => { setAddOpen(false); setEditSeva(null) }}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white/70 text-xs">Admin</p>
                    <h2 className="text-lg font-bold">{editSeva ? `Edit: ${editSeva.name}` : 'Add New Seva'}</h2>
                  </div>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 p-5 space-y-4">
                <div className="space-y-1.5">
                  <FieldLabel>Seva Name *</FieldLabel>
                  <Input placeholder="e.g. Rudrabhisheka" value={newSeva.name} onChange={e => setNewSeva(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Category</FieldLabel>
                    <Select value={newSeva.category} onValueChange={v => setNewSeva(p => ({ ...p, category: v }))}>
                      <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-white dark:bg-slate-900 border shadow-lg">
                        {['archana','abhisheka','rudrabhisheka','homa','annadana','festival','other'].map(c => (
                          <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Price (₹) *</FieldLabel>
                    <Input type="number" placeholder="500" value={newSeva.price} onChange={e => setNewSeva(p => ({ ...p, price: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Description</FieldLabel>
                  <Input placeholder="Brief description..." value={newSeva.description} onChange={e => setNewSeva(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>Duration</FieldLabel>
                    <Input placeholder="e.g. 30 Mins" value={newSeva.duration} onChange={e => setNewSeva(p => ({ ...p, duration: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Max Bookings/day</FieldLabel>
                    <Input type="number" value={newSeva.maxBookings} onChange={e => setNewSeva(p => ({ ...p, maxBookings: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Time Slots (comma separated)</FieldLabel>
                  <Input placeholder="6:00 AM, 9:00 AM, 5:00 PM" value={newSeva.timeSlots} onChange={e => setNewSeva(p => ({ ...p, timeSlots: e.target.value }))} />
                  <p className="text-xs text-muted-foreground">These will be shown as selectable slots to devotees</p>
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Available Days (comma separated)</FieldLabel>
                  <Input placeholder="Mon, Tue, Wed..." value={newSeva.availableDays} onChange={e => setNewSeva(p => ({ ...p, availableDays: e.target.value }))} />
                </div>

                {/* Image upload */}
                <div className="space-y-2">
                  <FieldLabel>Seva Image</FieldLabel>
                  {newSeva.imageURL ? (
                    <div className="relative rounded-xl overflow-hidden h-36 bg-muted">
                      <img src={newSeva.imageURL} alt="seva" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setNewSeva(p => ({ ...p, imageURL: '' }))}
                        className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/20 transition-colors">
                      {uploading ? (
                        <p className="text-xs text-muted-foreground">Uploading...</p>
                      ) : (
                        <>
                          <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                          <p className="text-xs text-muted-foreground">Click to upload image</p>
                        </>
                      )}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                  )}
                </div>
              </div>

              <div className="shrink-0 p-5 border-t bg-white dark:bg-slate-900 flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => { setAddOpen(false); setEditSeva(null) }}>Cancel</Button>
                <Button className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                  onClick={editSeva ? handleSaveEditSeva : handleAddSeva} disabled={saving}>
                  {saving ? 'Saving...' : editSeva ? 'Save Changes' : 'Add Seva'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════
          RECEIPT MODAL
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {receiptBooking && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setReceiptBooking(null)} />
            <motion.div id="seva-receipt-print" className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>

              {/* Receipt header */}
              <div className="bg-gradient-to-r from-orange-500 to-rose-500 p-5 text-white text-center">
                <button onClick={() => setReceiptBooking(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <p className="text-xs text-white/70 uppercase tracking-widest">Payment Receipt</p>
                <h2 className="text-lg font-bold mt-0.5">Panchapeeta Matha</h2>
              </div>

              {/* Dashed separator */}
              <div className="border-t-2 border-dashed border-border mx-4" />

              {/* Receipt body */}
              <div className="p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-mono text-xs font-semibold">{String(receiptBooking.id).slice(0, 10).toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seva</span>
                  <span className="font-semibold text-right max-w-[55%]">{receiptBooking.sevaName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{receiptBooking.date}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Time Slot</span>
                  <span className="font-medium">{receiptBooking.slot}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Devotee</span>
                  <span className="font-medium">{receiptBooking.devoteeName}</span>
                </div>
                {receiptBooking.gothra && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Gothra</span>
                    <span className="font-medium">{receiptBooking.gothra}</span>
                  </div>
                )}
                {receiptBooking.nakshatra && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Nakshatra</span>
                    <span className="font-medium">{receiptBooking.nakshatra}</span>
                  </div>
                )}
                {receiptBooking.purpose && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Purpose</span>
                    <span className="font-medium capitalize text-right max-w-[55%]">{receiptBooking.purpose}</span>
                  </div>
                )}
                {(receiptBooking.familyMembers || []).length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Family Members</span>
                    <span className="font-medium">{receiptBooking.familyMembers.length}</span>
                  </div>
                )}

                <div className="border-t-2 border-dashed border-border pt-3 flex justify-between items-center">
                  <span className="text-sm font-bold">Amount Paid</span>
                  <div className="flex items-center gap-1 text-xl font-bold text-orange-600">
                    <IndianRupee className="w-5 h-5" />
                    {receiptBooking.amount.toLocaleString()}
                  </div>
                </div>

                <div className="bg-emerald-50 dark:bg-emerald-950 rounded-xl p-3 text-center">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">✅ Payment Confirmed</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Please be present at the temple on the booked date & time.</p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <Button className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                  onClick={async () => {
                    const el = document.getElementById('seva-receipt-print')
                    if (!el) return
                    const { toPng } = await import('html-to-image')
                    const { jsPDF } = await import('jspdf')
                    const imgData = await toPng(el, { cacheBust: true, pixelRatio: 2 })
                    const img = new Image()
                    img.src = imgData
                    await new Promise(r => { img.onload = r })
                    const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [img.width / 2, img.height / 2] })
                    pdf.addImage(imgData, 'PNG', 0, 0, img.width / 2, img.height / 2)
                    pdf.save(`seva-receipt-${String(receiptBooking.id)}.pdf`)
                  }}>
                  <Printer className="w-4 h-4 mr-2" />Print Receipt
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toggle confirm */}
      <AnimatePresence>
        {toggleConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setToggleConfirm(null)} />
            <motion.div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', damping: 25, stiffness: 350 }}>
              <h3 className="text-lg font-bold mb-1">{toggleConfirm.isActive ? 'Deactivate Seva?' : 'Activate Seva?'}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Are you sure you want to <strong>{toggleConfirm.isActive ? 'deactivate' : 'activate'}</strong> "{toggleConfirm.name}"?
                {toggleConfirm.isActive && ' Devotees will no longer be able to book this seva.'}
              </p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setToggleConfirm(null)}>Cancel</Button>
                <Button className={`flex-1 text-white ${toggleConfirm.isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                  onClick={handleToggleActive}>
                  {toggleConfirm.isActive ? 'Yes, Deactivate' : 'Yes, Activate'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
