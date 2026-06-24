import { motion } from 'framer-motion'
import { GraduationCap, Clock, Users, Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

const courses = [
  { id: '1', title: 'Bhagavad Gita — A Life Guide', instructor: 'Sri Guru Maharaj', duration: '12 weeks', students: 450, rating: 4.9, progress: 0, category: 'Vedanta', level: 'Beginner' },
  { id: '2', title: 'Fundamentals of Meditation', instructor: 'Swami Ananda', duration: '6 weeks', students: 820, rating: 4.8, progress: 35, category: 'Meditation', level: 'Beginner' },
  { id: '3', title: 'Yoga — Mind, Body & Spirit', instructor: 'Yogini Priya', duration: '8 weeks', students: 620, rating: 4.7, progress: 0, category: 'Yoga', level: 'All Levels' },
  { id: '4', title: 'Introduction to the Vedas', instructor: 'Sri Guru Maharaj', duration: '16 weeks', students: 180, rating: 4.9, progress: 60, category: 'Vedas', level: 'Advanced' },
]

const levelColor: Record<string, string> = {
  Beginner: 'success', Advanced: 'warning', 'All Levels': 'secondary',
}

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Spiritual Courses</h1>
        <p className="text-muted-foreground">Enroll in courses on Vedanta, Yoga, and Meditation</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
        {courses.map((course, i) => (
          <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
              <div className="h-2 bg-gradient-to-r from-violet-500 to-purple-600 rounded-t-xl" />
              <CardContent className="p-5 space-y-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant={(levelColor[course.level] as 'success' | 'warning' | 'secondary') || 'secondary'}>{course.level}</Badge>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{course.instructor}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{course.duration}</div>
                  <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.students} enrolled</div>
                  <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500" />{course.rating}</div>
                </div>
                {course.progress > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Progress</span><span>{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-1.5" />
                  </div>
                )}
                <Button className="w-full" variant={course.progress > 0 ? 'outline' : 'default'}>
                  {course.progress > 0 ? 'Continue Learning' : 'Enroll Now'}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
