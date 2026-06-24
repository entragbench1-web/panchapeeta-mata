import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, FileText, TrendingUp, Users, IndianRupee, CalendarDays } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { mockMonthlyDonations } from '@/services/mockData'
import { formatCurrency } from '@/lib/utils'

const reportTypes = [
  { icon: IndianRupee, label: 'Donation Report', desc: 'All donations with receipts', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950' },
  { icon: CalendarDays, label: 'Events Report', desc: 'Event registrations and attendance', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950' },
  { icon: Users, label: 'Devotee Report', desc: 'Devotee statistics and activity', color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950' },
  { icon: TrendingUp, label: 'Seva Report', desc: 'Seva bookings and revenue', color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950' },
  { icon: FileText, label: 'Inventory Report', desc: 'Stock levels and purchases', color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-950' },
  { icon: Users, label: 'Volunteer Report', desc: 'Attendance and assignments', color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950' },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Generate and download detailed reports</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Donation Summary</CardTitle>
          <CardDescription>Last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mockMonthlyDonations}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [formatCurrency(Number(v)), 'Donations']} />
              <Bar dataKey="amount" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map(r => (
          <Card key={r.label} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 ${r.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <r.icon className={`w-5 h-5 ${r.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{r.label}</p>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
              <Button variant="outline" size="icon" className="flex-shrink-0">
                <Download className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
