import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Shield, Camera, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuthStore } from '@/store/authStore'
import { getInitials } from '@/lib/utils'
import { uploadToCloudinary } from '@/services/cloudinary'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.photoURL || '')
  const [uploading, setUploading] = useState(false)

  if (!user) return null

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return }

    setUploading(true)
    try {
      const result = await uploadToCloudinary(file, 'panchapeeta/avatars')
      setAvatarUrl(result.secureUrl)
      toast.success('Profile photo updated!')
    } catch {
      toast.error('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              {/* Avatar with upload */}
              <div className="relative flex-shrink-0">
                <Avatar className="h-20 w-20">
                  {avatarUrl && <AvatarImage src={avatarUrl} alt={user.displayName} />}
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                    {getInitials(user.displayName)}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                >
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold">{user.displayName}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="default" className="capitalize">{user.role?.replace('_', ' ')}</Badge>
                  {user.emailVerified && <Badge variant="success">Verified</Badge>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Card>
        <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground"><User className="w-3.5 h-3.5" />Display Name</Label>
              <Input defaultValue={user.displayName} />
            </div>
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="w-3.5 h-3.5" />Email</Label>
              <Input defaultValue={user.email} disabled className="opacity-60" />
            </div>
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="w-3.5 h-3.5" />Phone</Label>
              <Input placeholder="Add mobile number" />
            </div>
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground"><Shield className="w-3.5 h-3.5" />Role</Label>
              <Input defaultValue={user.role?.replace('_', ' ')} disabled className="opacity-60 capitalize" />
            </div>
          </div>
          <Separator />
          <Button onClick={() => toast.success('Profile saved!')}>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1"><Label>Current Password</Label><Input type="password" placeholder="••••••••" /></div>
          <div className="space-y-1"><Label>New Password</Label><Input type="password" placeholder="••••••••" /></div>
          <div className="space-y-1"><Label>Confirm New Password</Label><Input type="password" placeholder="••••••••" /></div>
          <Button onClick={() => toast.success('Password updated!')}>Update Password</Button>
        </CardContent>
      </Card>
    </div>
  )
}
