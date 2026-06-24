import { motion } from 'framer-motion'
import { Bell, CheckCheck, CalendarDays, IndianRupee, Heart, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

const notifications = [
  { id: '1', icon: Heart, title: 'Seva Booking Confirmed', message: 'Your Abhisheka seva on July 15 has been confirmed.', time: new Date('2026-06-22'), read: false, type: 'seva' },
  { id: '2', icon: CalendarDays, title: 'Event Reminder', message: 'Guru Jayanti Mahotsava starts in 3 days. You are registered.', time: new Date('2026-06-21'), read: false, type: 'event' },
  { id: '3', icon: IndianRupee, title: 'Donation Receipt', message: 'Your donation of ₹10,000 has been received. Receipt: RCP001', time: new Date('2026-06-20'), read: true, type: 'donation' },
  { id: '4', icon: AlertCircle, title: 'Complaint Update', message: 'Your complaint #1 is now under review by the management team.', time: new Date('2026-06-19'), read: true, type: 'complaint' },
  { id: '5', icon: Bell, title: 'Festival Alert', message: 'Navaratri celebrations begin on October 2. Register now!', time: new Date('2026-06-18'), read: true, type: 'festival' },
]

const typeColor: Record<string, string> = {
  seva: 'text-violet-600 bg-violet-50 dark:bg-violet-950',
  event: 'text-blue-600 bg-blue-50 dark:bg-blue-950',
  donation: 'text-green-600 bg-green-50 dark:bg-green-950',
  complaint: 'text-red-600 bg-red-50 dark:bg-red-950',
  festival: 'text-orange-600 bg-orange-50 dark:bg-orange-950',
}

export default function NotificationsPage() {
  const unread = notifications.filter(n => !n.read).length
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Notifications {unread > 0 && <Badge variant="destructive">{unread}</Badge>}
          </h1>
          <p className="text-muted-foreground">Stay updated with all activities</p>
        </div>
        <Button variant="outline" size="sm"><CheckCheck className="w-4 h-4" />Mark all read</Button>
      </div>
      <div className="space-y-2">
        {notifications.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className={n.read ? 'opacity-70' : 'border-primary/20 bg-primary/5'}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColor[n.type]}`}>
                  <n.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(n.time)}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
