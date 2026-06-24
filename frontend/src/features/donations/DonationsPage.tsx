import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Download, Search, IndianRupee, CreditCard, Banknote, X, User, FileText, Smartphone, Building2, Receipt, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { mockDonations } from '@/services/mockData'
import { formatCurrency, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

const typeColors: Record<string, string> = {
  general: 'secondary',
  annadana: 'success',
  construction: 'info',
  goshala: 'warning',
  education: 'default',
  medical: 'info',
  festival: 'default',
}

export default function DonationsPage() {
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const filtered = mockDonations.filter(d =>
    !search || d.devoteeName.toLowerCase().includes(search.toLowerCase()) || d.receiptNumber.includes(search)
  )

  const total = mockDonations.reduce((a, d) => a + d.amount, 0)
  const cash = mockDonations.filter(d => d.paymentMethod === 'cash').reduce((a, d) => a + d.amount, 0)
  const digital = total - cash

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Donations</h1>
          <p className="text-muted-foreground">Track and manage all donations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="w-4 h-4" />Export</Button>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" />Add Donation</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-50 dark:bg-green-950 rounded-xl flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(total)}</p>
              <p className="text-xs text-muted-foreground">Total Donations</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(digital)}</p>
              <p className="text-xs text-muted-foreground">Digital Payments</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-50 dark:bg-yellow-950 rounded-xl flex items-center justify-center">
              <Banknote className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(cash)}</p>
              <p className="text-xs text-muted-foreground">Cash Donations</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search by name or receipt no..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">RECEIPT</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">DEVOTEE</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">TYPE</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">METHOD</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">AMOUNT</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">DATE</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => (
                  <motion.tr key={d.id} className="border-b last:border-0 hover:bg-muted/20"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{d.receiptNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{d.devoteeName}</p>
                      {d.notes && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{d.notes}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={(typeColors[d.type] as 'secondary' | 'success' | 'info' | 'warning' | 'default') || 'secondary'}>
                        {d.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-sm capitalize">{d.paymentMethod}</td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">{formatCurrency(d.amount)}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-sm text-muted-foreground">{formatDate(d.createdAt)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Premium Donation Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAdd(false)} />

            <motion.div
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* Gradient Header */}
              <div className="relative bg-gradient-to-r from-green-600 via-emerald-500 to-teal-500 p-6 text-white">
                <button onClick={() => setShowAdd(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <IndianRupee className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Matha Management</p>
                    <h2 className="text-2xl font-bold">Record Donation</h2>
                    <p className="text-white/80 text-sm">Receipt will be auto-generated</p>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1 text-xs">
                    <Receipt className="w-3.5 h-3.5" /> Auto Receipt
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1 text-xs">
                    <CheckCircle className="w-3.5 h-3.5" /> Instant Record
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    <User className="w-3.5 h-3.5" /> Devotee Name
                  </Label>
                  <Input placeholder="Enter name or search devotee" className="h-11" />
                </div>

                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    <IndianRupee className="w-3.5 h-3.5" /> Amount (₹)
                  </Label>
                  <Input type="number" placeholder="0.00" className="h-11 text-lg font-semibold" />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Payment Method</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: 'cash', label: 'Cash', Icon: Banknote },
                      { value: 'upi', label: 'UPI', Icon: Smartphone },
                      { value: 'bank', label: 'Bank', Icon: Building2 },
                      { value: 'card', label: 'Card', Icon: CreditCard },
                    ].map(({ value, label, Icon }) => (
                      <button key={value} className="h-14 rounded-xl border-2 border-border hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-950 flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors">
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    <FileText className="w-3.5 h-3.5" /> Donation Type
                  </Label>
                  <Select>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select donation category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="annadana">Annadana</SelectItem>
                      <SelectItem value="construction">Temple Construction</SelectItem>
                      <SelectItem value="goshala">Goshala</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="medical">Medical</SelectItem>
                      <SelectItem value="festival">Festival</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes (optional)</Label>
                  <Input placeholder="Any special instructions or dedication" className="h-11" />
                </div>

                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1 h-11" onClick={() => setShowAdd(false)}>Cancel</Button>
                  <Button
                    className="flex-1 h-11 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600"
                    onClick={() => { setShowAdd(false); toast.success('Donation recorded! Receipt generated.') }}
                  >
                    <Receipt className="w-4 h-4" /> Record & Generate Receipt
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
