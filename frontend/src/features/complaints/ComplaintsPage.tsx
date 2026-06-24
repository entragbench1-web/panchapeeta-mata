import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, AlertCircle, MessageSquare, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { mockComplaints } from '@/services/mockData'
import { formatDate } from '@/lib/utils'

const statusColor: Record<string, 'secondary' | 'warning' | 'info' | 'success' | 'destructive'> = {
  submitted: 'secondary', under_review: 'warning', assigned: 'info', resolved: 'success', closed: 'secondary',
}
const priorityColor: Record<string, string> = {
  low: 'text-muted-foreground', medium: 'text-yellow-600', high: 'text-red-600',
}
const typeIcon = { complaint: AlertCircle, suggestion: Lightbulb, feedback: MessageSquare }

export default function ComplaintsPage() {
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')

  const filtered = mockComplaints.filter(c => {
    const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || c.type === typeFilter
    return matchSearch && matchType
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Complaints & Feedback</h1>
          <p className="text-muted-foreground">Submit and track complaints, suggestions, and feedback</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" />Submit</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Complaints', count: mockComplaints.filter(c => c.type === 'complaint').length, Icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950' },
          { label: 'Suggestions', count: mockComplaints.filter(c => c.type === 'suggestion').length, Icon: Lightbulb, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-950' },
          { label: 'Feedback', count: mockComplaints.filter(c => c.type === 'feedback').length, Icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950' },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-9 h-9 ${stat.bg} rounded-lg flex items-center justify-center`}>
                <stat.Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold">{stat.count}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all', 'complaint', 'suggestion', 'feedback'].map(t => (
          <Button key={t} variant={typeFilter === t ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter(t)} className="capitalize">
            {t === 'all' ? 'All' : t}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item, i) => {
          const Icon = typeIcon[item.type]
          return (
            <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <h3 className="font-medium text-sm">{item.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium capitalize ${priorityColor[item.priority]}`}>{item.priority}</span>
                          <Badge variant={statusColor[item.status] || 'secondary'} className="text-xs">
                            {item.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="capitalize">{item.category}</span>
                        <span>·</span>
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No items found</p>
          </div>
        )}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Submit Complaint / Suggestion</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Type</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="complaint">Complaint</SelectItem>
                  <SelectItem value="suggestion">Suggestion</SelectItem>
                  <SelectItem value="feedback">Feedback</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="accommodation">Accommodation</SelectItem>
                  <SelectItem value="seva">Seva</SelectItem>
                  <SelectItem value="donation">Donation</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                  <SelectItem value="cleanliness">Cleanliness</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Title</Label><Input placeholder="Brief title" /></div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea placeholder="Describe your issue or suggestion..." rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={() => setShowAdd(false)}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
