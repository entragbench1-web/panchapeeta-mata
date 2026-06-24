import { useState } from 'react'
import { BookOpen, Search, Download, Headphones, Video } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'

const books = [
  { id: '1', title: 'Bhagavad Gita — Commentary', author: 'Sri Guru Maharaj', type: 'PDF', category: 'Vedanta' },
  { id: '2', title: 'Yoga Sutras of Patanjali', author: 'Swami Vivekananda', type: 'PDF', category: 'Yoga' },
  { id: '3', title: 'Vivekachudamani', author: 'Adi Shankaracharya', type: 'PDF', category: 'Vedanta' },
  { id: '4', title: 'Introduction to Meditation', author: 'Sri Guru Maharaj', type: 'Audio', category: 'Meditation' },
  { id: '5', title: 'Upanishads — Simplified', author: 'Various', type: 'PDF', category: 'Vedas' },
  { id: '6', title: 'Devi Mahatmyam', author: 'Traditional', type: 'Audio', category: 'Devotion' },
]

const typeColor: Record<string, string> = {
  PDF: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  Audio: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  Video: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
}

export default function LibraryPage() {
  const [search, setSearch] = useState('')
  const filtered = books.filter(b => !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.category.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Spiritual Library</h1>
        <p className="text-muted-foreground">Books, audio, and video resources</p>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search books, topics..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <Tabs defaultValue="books">
        <TabsList>
          <TabsTrigger value="books"><BookOpen className="w-4 h-4 mr-1" />Books</TabsTrigger>
          <TabsTrigger value="audio"><Headphones className="w-4 h-4 mr-1" />Audio</TabsTrigger>
          <TabsTrigger value="video"><Video className="w-4 h-4 mr-1" />Video</TabsTrigger>
        </TabsList>
        <TabsContent value="books" className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.filter(b => b.type === 'PDF').map(book => (
              <Card key={book.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5 space-y-3">
                  <div className="h-24 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{book.title}</h3>
                    <p className="text-xs text-muted-foreground">{book.author}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[book.type]}`}>{book.category}</span>
                    <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5" />Download</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="audio" className="mt-4">
          <div className="space-y-3">
            {filtered.filter(b => b.type === 'Audio').map(book => (
              <Card key={book.id}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Headphones className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{book.title}</p>
                    <p className="text-xs text-muted-foreground">{book.author}</p>
                  </div>
                  <Badge variant="info">{book.category}</Badge>
                  <Button variant="outline" size="sm">Play</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="video" className="mt-4">
          <div className="text-center py-12 text-muted-foreground">
            <Video className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Video library coming soon</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
