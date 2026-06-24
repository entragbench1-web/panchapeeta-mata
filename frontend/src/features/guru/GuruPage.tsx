import { motion } from 'framer-motion'
import { CalendarDays, Image, Video, MessageSquare, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const schedule = [
  { time: '5:00 AM', activity: 'Morning Meditation', type: 'private' },
  { time: '6:30 AM', activity: 'Temple Pooja Darshan', type: 'public' },
  { time: '9:00 AM', activity: 'Pravachana (Discourse)', type: 'public' },
  { time: '11:00 AM', activity: 'Devotee Meetings', type: 'public' },
  { time: '2:00 PM', activity: 'Rest', type: 'private' },
  { time: '4:00 PM', activity: 'Spiritual Study', type: 'private' },
  { time: '6:30 PM', activity: 'Evening Aarti', type: 'public' },
  { time: '8:00 PM', activity: 'Satsang', type: 'public' },
]

const messages = [
  { date: 'June 22', message: 'Peace comes from within. Do not seek it without. True contentment is found in surrendering to the divine will.' },
  { date: 'June 21', message: 'Service to humanity is service to God. When you help others selflessly, you purify your own heart.' },
  { date: 'June 20', message: 'The mind that is calm and steady is like a lamp in a windless place — it does not flicker.' },
]

export default function GuruPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Guru</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-6 text-center space-y-4">
            <Avatar className="h-24 w-24 mx-auto">
              <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white text-3xl">G</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">Sri Guru Maharaj</h2>
              <p className="text-muted-foreground text-sm">Head of Panchapeeta Matha</p>
              <Badge className="mt-2">Spiritual Leader</Badge>
            </div>
            <p className="text-sm text-muted-foreground text-left">
              A revered spiritual master with over 40 years of dedicated practice and teaching. Known for his compassionate guidance and deep knowledge of Vedanta, he has transformed the lives of thousands of devotees across India and abroad.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2 border-t text-center">
              <div><p className="text-xl font-bold text-primary">40+</p><p className="text-xs text-muted-foreground">Years</p></div>
              <div><p className="text-xl font-bold text-primary">50k+</p><p className="text-xs text-muted-foreground">Devotees</p></div>
              <div><p className="text-xl font-bold text-primary">12</p><p className="text-xs text-muted-foreground">Centers</p></div>
            </div>
          </CardContent>
        </Card>
        <div className="lg:col-span-2 space-y-4">
          <Tabs defaultValue="schedule">
            <TabsList>
              <TabsTrigger value="schedule"><CalendarDays className="w-4 h-4 mr-1" />Schedule</TabsTrigger>
              <TabsTrigger value="messages"><MessageSquare className="w-4 h-4 mr-1" />Daily Messages</TabsTrigger>
              <TabsTrigger value="gallery"><Image className="w-4 h-4 mr-1" />Gallery</TabsTrigger>
              <TabsTrigger value="videos"><Video className="w-4 h-4 mr-1" />Videos</TabsTrigger>
            </TabsList>
            <TabsContent value="schedule" className="mt-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Today's Schedule</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {schedule.map((item, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-3 py-2 border-b last:border-0">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground w-20 flex-shrink-0">
                        <Clock className="w-3.5 h-3.5" />{item.time}
                      </div>
                      <p className="text-sm flex-1">{item.activity}</p>
                      <Badge variant={item.type === 'public' ? 'success' : 'secondary'} className="text-xs">{item.type}</Badge>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="messages" className="mt-4 space-y-3">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground mb-2">{m.date}</p>
                      <p className="text-sm italic text-foreground">"{m.message}"</p>
                      <p className="text-xs text-right text-muted-foreground mt-2">— Sri Guru Maharaj</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </TabsContent>
            <TabsContent value="gallery" className="mt-4">
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-950 dark:to-purple-950 flex items-center justify-center">
                    <Image className="w-8 h-8 text-violet-300" />
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="videos" className="mt-4">
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-video rounded-xl bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-950 dark:to-rose-950 flex flex-col items-center justify-center gap-2">
                    <Video className="w-8 h-8 text-red-300" />
                    <p className="text-xs text-muted-foreground">Pravachana {i + 1}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
