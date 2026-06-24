import { motion } from 'framer-motion'
import { Megaphone, Bell, AlertTriangle, CalendarDays, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { mockAnnouncements } from '@/services/mockData'
import { formatDate } from '@/lib/utils'

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  general: { icon: Megaphone, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950' },
  festival: { icon: CalendarDays, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950' },
  emergency: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950' },
}

export default function AnnouncementsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground">Important notices and updates from the Matha</p>
        </div>
        <Button><Plus className="w-4 h-4" />New Announcement</Button>
      </div>
      <div className="max-w-2xl space-y-4">
        {mockAnnouncements.map((ann, i) => {
          const cfg = typeConfig[ann.type]
          const Icon = cfg.icon
          return (
            <motion.div key={ann.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card className={ann.type === 'emergency' ? 'border-red-200 dark:border-red-900' : ''}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 ${cfg.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-sm">{ann.title}</h3>
                        <Badge variant={ann.type === 'emergency' ? 'destructive' : ann.type === 'festival' ? 'default' : 'secondary'}>
                          {ann.type}
                        </Badge>
                        {ann.sendNotification && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Bell className="w-3 h-3" /> Notified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{ann.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">{formatDate(ann.publishAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
