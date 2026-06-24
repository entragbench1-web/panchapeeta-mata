import { motion } from 'framer-motion'
import {
  Users, Eye, IndianRupee, CalendarDays, Sun, Home,
  UserCheck, AlertCircle, Star, TrendingUp, TrendingDown,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { mockStats, mockMonthlyDonations, mockVisitorTrends, mockSevaStats, mockPoojas, mockEvents, mockAnnouncements } from '@/services/mockData'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const COLORS = ['#7c3aed', '#a855f7', '#c084fc', '#e879f9', '#f0abfc', '#fae8ff']

const statCards = [
  { label: 'Total Devotees', value: mockStats.totalDevotees.toLocaleString(), icon: Users, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950', trend: '+12%' },
  { label: "Today's Visitors", value: mockStats.todayVisitors.toString(), icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950', trend: '+5%' },
  { label: 'Total Donations', value: formatCurrency(mockStats.totalDonations), icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950', trend: '+18%' },
  { label: 'Upcoming Events', value: mockStats.upcomingEvents.toString(), icon: CalendarDays, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950', trend: '2 this week' },
  { label: "Today's Poojas", value: mockStats.todayPoojas.toString(), icon: Sun, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-950', trend: '4 completed' },
  { label: 'Rooms Occupied', value: `${mockStats.roomsOccupied}/45`, icon: Home, color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-950', trend: '40% occupancy' },
  { label: 'Volunteers Present', value: mockStats.volunteersPresent.toString(), icon: UserCheck, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950', trend: 'out of 60' },
  { label: 'Pending Complaints', value: mockStats.pendingComplaints.toString(), icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950', trend: '-3 from yesterday' },
  { label: 'Upcoming Festivals', value: mockStats.upcomingFestivals.toString(), icon: Star, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-950', trend: 'Next: July 15' },
]

export default function DashboardPage() {
  const { user } = useAuthStore()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user?.displayName?.split(' ')[0]}. Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.trend}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donations Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Monthly Donations</CardTitle>
                <CardDescription>Revenue trend over last 6 months</CardDescription>
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="w-4 h-4" />
                +18%
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={mockMonthlyDonations}>
                <defs>
                  <linearGradient id="donationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => [formatCurrency(v as number), "Donations"]} />
                <Area type="monotone" dataKey="amount" stroke="#7c3aed" strokeWidth={2} fill="url(#donationGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Seva Stats Pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Seva Distribution</CardTitle>
            <CardDescription>Bookings by seva type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={mockSevaStats} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {mockSevaStats.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Visitor Trends */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Visitor Trends</CardTitle>
              <CardDescription>Monthly footfall statistics</CardDescription>
            </div>
            <div className="flex items-center gap-1 text-red-500 text-sm font-medium">
              <TrendingDown className="w-4 h-4" />
              -11% vs last month
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={mockVisitorTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="visitors" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Poojas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Pooja Schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockPoojas.map((pooja) => (
              <div key={pooja.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{pooja.name}</p>
                  <p className="text-xs text-muted-foreground">{pooja.scheduledTime} · {pooja.assignedPriests.join(', ')}</p>
                </div>
                <Badge variant={pooja.status === 'completed' ? 'success' : pooja.status === 'cancelled' ? 'destructive' : 'warning'}>
                  {pooja.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockEvents.filter(e => e.status === 'upcoming').map((event) => (
              <div key={event.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CalendarDays className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{event.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(event.date)} · {event.location}</p>
                  <div className="mt-1">
                    <Progress value={(event.registeredCount / (event.maxParticipants || 1)) * 100} className="h-1.5" />
                    <p className="text-xs text-muted-foreground mt-0.5">{event.registeredCount}/{event.maxParticipants} registered</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Latest Announcements */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Announcements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {mockAnnouncements.map((ann) => (
            <div key={ann.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
              <Badge variant={ann.type === 'emergency' ? 'destructive' : ann.type === 'festival' ? 'default' : 'secondary'} className="mt-0.5 flex-shrink-0">
                {ann.type}
              </Badge>
              <div>
                <p className="font-medium text-sm">{ann.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{ann.content}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatDate(ann.publishAt)}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
