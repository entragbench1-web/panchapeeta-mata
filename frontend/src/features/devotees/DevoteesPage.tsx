import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Download, Users, UserCheck, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { mockDevotees } from '@/services/mockData'
import { formatCurrency, formatDate, getInitials } from '@/lib/utils'
import { useDebounce } from '@/hooks/useDebounce'
import type { Devotee } from '@/types'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

export default function DevoteesPage() {
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('all')
  const [volunteerFilter, setVolunteerFilter] = useState('all')
  const [selected, setSelected] = useState<Devotee | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  const filtered = mockDevotees.filter(d => {
    const matchSearch = !debouncedSearch ||
      d.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      d.email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      d.mobile.includes(debouncedSearch)
    const matchGender = genderFilter === 'all' || d.gender === genderFilter
    const matchVol = volunteerFilter === 'all' || (volunteerFilter === 'yes' ? d.isVolunteer : !d.isVolunteer)
    return matchSearch && matchGender && matchVol
  })

  const totalDonations = mockDevotees.reduce((a, d) => a + d.donationTotal, 0)
  const volunteers = mockDevotees.filter(d => d.isVolunteer).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Devotees</h1>
          <p className="text-muted-foreground">Manage devotee profiles and records</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" />
          Add Devotee
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-violet-50 dark:bg-violet-950 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockDevotees.length}</p>
              <p className="text-xs text-muted-foreground">Total Devotees</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-teal-50 dark:bg-teal-950 rounded-xl flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{volunteers}</p>
              <p className="text-xs text-muted-foreground">Volunteers</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-50 dark:bg-green-950 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalDonations)}</p>
              <p className="text-xs text-muted-foreground">Total Donations</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, or mobile..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={genderFilter} onValueChange={setGenderFilter}>
          <SelectTrigger className="w-36">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genders</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
        <Select value={volunteerFilter} onValueChange={setVolunteerFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Volunteer" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Devotees</SelectItem>
            <SelectItem value="yes">Volunteers Only</SelectItem>
            <SelectItem value="no">Non-Volunteers</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">DEVOTEE</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">CONTACT</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell">NAKSHATRA</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">DONATIONS</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">STATUS</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell">JOINED</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((devotee, i) => (
                  <motion.tr
                    key={devotee.id}
                    className="border-b last:border-0 hover:bg-muted/20 cursor-pointer"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setSelected(devotee)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {getInitials(devotee.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{devotee.name}</p>
                          <p className="text-xs text-muted-foreground">{devotee.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm">{devotee.mobile}</p>
                      <p className="text-xs text-muted-foreground">{devotee.email}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-sm">
                      {devotee.nakshatra || '—'}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="text-sm font-medium">{formatCurrency(devotee.donationTotal)}</p>
                      <p className="text-xs text-muted-foreground">{devotee.visitCount} visits</p>
                    </td>
                    <td className="px-4 py-3">
                      {devotee.isVolunteer ? (
                        <Badge variant="success">Volunteer</Badge>
                      ) : (
                        <Badge variant="secondary">Devotee</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-sm text-muted-foreground">
                      {formatDate(devotee.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" onClick={e => { e.stopPropagation(); setSelected(devotee) }}>
                        View
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No devotees found matching your search</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Devotee Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Devotee Profile</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {getInitials(selected.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selected.name}</h3>
                  <p className="text-muted-foreground text-sm">{selected.address}</p>
                  {selected.isVolunteer && <Badge variant="success" className="mt-1">Volunteer</Badge>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><Label className="text-xs text-muted-foreground">Mobile</Label><p>{selected.mobile}</p></div>
                <div><Label className="text-xs text-muted-foreground">Gender</Label><p className="capitalize">{selected.gender}</p></div>
                <div><Label className="text-xs text-muted-foreground">Date of Birth</Label><p>{selected.dob}</p></div>
                <div><Label className="text-xs text-muted-foreground">Gothra</Label><p>{selected.gothra || '—'}</p></div>
                <div><Label className="text-xs text-muted-foreground">Nakshatra</Label><p>{selected.nakshatra || '—'}</p></div>
                <div><Label className="text-xs text-muted-foreground">Visits</Label><p>{selected.visitCount}</p></div>
                <div><Label className="text-xs text-muted-foreground">Total Donations</Label><p className="font-medium text-green-600">{formatCurrency(selected.donationTotal)}</p></div>
                <div><Label className="text-xs text-muted-foreground">Member Since</Label><p>{formatDate(selected.createdAt)}</p></div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
            <Button>Edit Profile</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Devotee Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Devotee</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <Label>Full Name</Label>
                <Input placeholder="Enter full name" />
              </div>
              <div className="space-y-1">
                <Label>Mobile</Label>
                <Input placeholder="10-digit mobile" />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input type="email" placeholder="email@example.com" />
              </div>
              <div className="space-y-1 col-span-2">
                <Label>Address</Label>
                <Input placeholder="City / Town" />
              </div>
              <div className="space-y-1">
                <Label>Gothra</Label>
                <Input placeholder="Gothra name" />
              </div>
              <div className="space-y-1">
                <Label>Nakshatra</Label>
                <Input placeholder="Birth star" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={() => setShowAdd(false)}>Add Devotee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
