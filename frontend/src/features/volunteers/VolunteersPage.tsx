import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { mockVolunteers } from '@/services/mockData'
import { formatDate, getInitials } from '@/lib/utils'

const deptColors: Record<string, string> = {
  temple: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
  kitchen: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  reception: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  parking: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  medical: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  security: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  library: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
}

export default function VolunteersPage() {
  const [search, setSearch] = useState('')
  const filtered = mockVolunteers.filter(v =>
    !search || v.name.toLowerCase().includes(search.toLowerCase()) || v.department.includes(search.toLowerCase())
  )
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Volunteers</h1>
          <p className="text-muted-foreground">Manage volunteer assignments and attendance</p>
        </div>
        <Button><Plus className="w-4 h-4" />Add Volunteer</Button>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search volunteers..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((vol, i) => (
          <motion.div key={vol.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">{getInitials(vol.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{vol.name}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${deptColors[vol.department] || 'bg-muted text-muted-foreground'}`}>
                      {vol.department}
                    </span>
                  </div>
                  <Badge variant={vol.isActive ? 'success' : 'secondary'}>{vol.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Attendance</p>
                    <p className="font-semibold text-lg text-primary">{vol.attendanceCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Joined</p>
                    <p className="font-medium">{formatDate(vol.joinedAt)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Skills</p>
                  <div className="flex flex-wrap gap-1">
                    {vol.skills.map(s => <span key={s} className="text-xs bg-muted px-1.5 py-0.5 rounded">{s}</span>)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Duties</p>
                  <div className="flex flex-wrap gap-1">
                    {vol.duties.map(d => <span key={d} className="text-xs border px-1.5 py-0.5 rounded">{d}</span>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground">
            <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No volunteers found</p>
          </div>
        )}
      </div>
    </div>
  )
}
