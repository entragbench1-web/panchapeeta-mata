import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useTheme } from '@/hooks/useTheme'
import { Moon, Sun } from 'lucide-react'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage application preferences and configuration</p>
      </div>
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="matha">Matha Details</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Appearance</CardTitle>
              <CardDescription>Customize the look and feel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'light', label: 'Light', Icon: Sun },
                  { value: 'dark', label: 'Dark', Icon: Moon },
                ].map(({ value, label, Icon }) => (
                  <button key={value} onClick={() => setTheme(value as 'light' | 'dark')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${theme === value ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Language & Region</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Language</p><p className="text-xs text-muted-foreground">Display language</p></div>
                <span className="text-sm">English</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Currency</p><p className="text-xs text-muted-foreground">Used for donations</p></div>
                <span className="text-sm">INR (₹)</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="matha" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Matha Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2"><Label>Matha Name</Label><Input defaultValue="Panchapeeta Matha" /></div>
                <div className="space-y-1"><Label>Contact Email</Label><Input defaultValue="admin@panchapeetamatha.org" /></div>
                <div className="space-y-1"><Label>Contact Phone</Label><Input defaultValue="+91 80 2345 6789" /></div>
                <div className="space-y-1 col-span-2"><Label>Address</Label><Input defaultValue="Bengaluru, Karnataka, India" /></div>
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="notifications" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Booking Confirmations', desc: 'Send on seva or room booking' },
                { label: 'Event Reminders', desc: '24 hours before registered events' },
                { label: 'Donation Receipts', desc: 'Auto-generate and send receipts' },
                { label: 'Festival Alerts', desc: 'Notify about upcoming festivals' },
                { label: 'Complaint Updates', desc: 'Status changes on complaints' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div><p className="text-sm font-medium">{item.label}</p><p className="text-xs text-muted-foreground">{item.desc}</p></div>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="payment" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment Gateway</CardTitle>
              <CardDescription>Configure Razorpay for online payments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1"><Label>Razorpay Key ID</Label><Input placeholder="rzp_live_xxxxxxxxxx" type="password" /></div>
              <div className="space-y-1"><Label>Razorpay Key Secret</Label><Input placeholder="••••••••••••••••" type="password" /></div>
              <div className="flex items-center justify-between py-2">
                <div><p className="text-sm font-medium">Test Mode</p><p className="text-xs text-muted-foreground">Use test credentials</p></div>
                <Switch defaultChecked />
              </div>
              <Button>Save Payment Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
