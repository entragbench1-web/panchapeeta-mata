import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Bookmark, Share2, Image, Video, MessageCircle, Radio, Search, Plus, X, Upload, Loader2, FileImage, FileVideo } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { mockMediaPosts } from '@/services/mockData'
import { formatDate, getInitials } from '@/lib/utils'
import { uploadToCloudinary } from '@/services/cloudinary'
import toast from 'react-hot-toast'

const categoryConfig: Record<string, { label: string; color: string }> = {
  activity: { label: 'Activity', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  photo: { label: 'Photo', color: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300' },
  video: { label: 'Video', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
  message: { label: 'Guru Message', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' },
  festival: { label: 'Festival', color: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300' },
  announcement: { label: 'Announcement', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
}

export default function MediaPage() {
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set())
  const [showPost, setShowPost] = useState(false)

  // New post state
  const [postTitle, setPostTitle] = useState('')
  const [postDesc, setPostDesc] = useState('')
  const [postCategory, setPostCategory] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = mockMediaPosts.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase())
    const matchCat = catFilter === 'all' || p.category === catFilter
    return matchSearch && matchCat
  })

  const toggleLike = (id: string) => {
    setLiked(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }
  const toggleBookmark = (id: string) => {
    setBookmarked(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 50 * 1024 * 1024) { toast.error('File must be under 50MB'); return }
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handlePublish = async () => {
    if (!postTitle.trim()) { toast.error('Please enter a title'); return }
    setUploading(true)
    try {
      if (selectedFile) {
        const folder = selectedFile.type.startsWith('video') ? 'panchapeeta/videos' : 'panchapeeta/media'
        await uploadToCloudinary(selectedFile, folder)
      }
      toast.success('Post published successfully!')
      setShowPost(false)
      setPostTitle(''); setPostDesc(''); setPostCategory(''); setSelectedFile(null); setPreviewUrl('')
    } catch {
      toast.error('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const closeModal = () => {
    setShowPost(false)
    setPostTitle(''); setPostDesc(''); setPostCategory(''); setSelectedFile(null); setPreviewUrl('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Media & Updates</h1>
          <p className="text-muted-foreground">Daily activities, guru messages, and festival highlights</p>
        </div>
        <Button onClick={() => setShowPost(true)}><Plus className="w-4 h-4" />New Post</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search posts..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all', 'activity', 'message', 'festival', 'video', 'photo'].map(c => (
          <Button key={c} variant={catFilter === c ? 'default' : 'outline'} size="sm" onClick={() => setCatFilter(c)} className="capitalize">
            {c === 'all' ? 'All' : categoryConfig[c]?.label || c}
          </Button>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-red-600 to-rose-700 p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-sm font-bold">LIVE NOW</span>
              </div>
              <p className="text-white/90 text-sm">Morning Pooja Darshan</p>
            </div>
          </div>
          <Button variant="secondary" size="sm">Watch Live</Button>
        </div>
      </div>

      <div className="max-w-2xl space-y-4">
        {filtered.map((post, i) => (
          <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {getInitials(post.createdBy === 'guru' ? 'Guru Ji' : 'Admin')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{post.createdBy === 'guru' ? 'Guru Ji' : 'Panchapeeta Matha'}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoryConfig[post.category]?.color || 'bg-muted'}`}>
                    {categoryConfig[post.category]?.label || post.category}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{post.title}</h3>
                  <p className="text-sm text-muted-foreground">{post.description}</p>
                </div>
                {(post.category === 'photo' || post.category === 'activity' || post.category === 'festival') && (
                  <div className="h-40 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-950 dark:to-purple-950 rounded-lg flex items-center justify-center">
                    <Image className="w-12 h-12 text-violet-300" />
                  </div>
                )}
                {post.category === 'video' && (
                  <div className="h-40 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-950 dark:to-rose-950 rounded-lg flex items-center justify-center">
                    <Video className="w-12 h-12 text-red-300" />
                  </div>
                )}
                <div className="flex items-center gap-4 pt-1 border-t">
                  <button onClick={() => toggleLike(post.id)} className={`flex items-center gap-1.5 text-sm transition-colors ${liked.has(post.id) ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}>
                    <Heart className={`w-4 h-4 ${liked.has(post.id) ? 'fill-current' : ''}`} />
                    <span>{post.likes + (liked.has(post.id) ? 1 : 0)}</span>
                  </button>
                  <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                    <MessageCircle className="w-4 h-4" /><span>Comment</span>
                  </button>
                  <button onClick={() => toggleBookmark(post.id)} className={`flex items-center gap-1.5 text-sm transition-colors ${bookmarked.has(post.id) ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
                    <Bookmark className={`w-4 h-4 ${bookmarked.has(post.id) ? 'fill-current' : ''}`} />
                  </button>
                  <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground ml-auto">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* New Post Modal */}
      <AnimatePresence>
        {showPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeModal} />

            <motion.div
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* Header */}
              <div className="relative bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 p-6 text-white">
                <button onClick={closeModal}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Media Upload</p>
                    <h2 className="text-2xl font-bold">New Post</h2>
                    <p className="text-white/80 text-sm">Share with devotees · Powered by Cloudinary</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="p-6 space-y-4">
                {/* File drop zone */}
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors min-h-[120px]"
                >
                  {previewUrl ? (
                    selectedFile?.type.startsWith('video') ? (
                      <div className="flex flex-col items-center gap-2">
                        <FileVideo className="w-10 h-10 text-red-500" />
                        <p className="text-sm font-medium">{selectedFile.name}</p>
                        <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                    ) : (
                      <img src={previewUrl} alt="preview" className="max-h-40 rounded-lg object-cover" />
                    )
                  ) : (
                    <>
                      <div className="flex gap-3">
                        <FileImage className="w-8 h-8 text-muted-foreground" />
                        <FileVideo className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium">Click to upload image or video</p>
                      <p className="text-xs text-muted-foreground">JPG, PNG, MP4 · Max 50MB</p>
                    </>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFileSelect} />

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</Label>
                  <Input placeholder="Post title..." className="h-11" value={postTitle} onChange={e => setPostTitle(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</Label>
                  <Input placeholder="What's happening..." className="h-11" value={postDesc} onChange={e => setPostDesc(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</Label>
                  <Select value={postCategory} onValueChange={setPostCategory}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryConfig).map(([val, { label }]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1 h-11" onClick={closeModal}>Cancel</Button>
                  <Button
                    className="flex-1 h-11 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700"
                    onClick={handlePublish}
                    disabled={uploading}
                  >
                    {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4" /> Publish Post</>}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
