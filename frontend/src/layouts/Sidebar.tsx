import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, CalendarDays, Heart, Home, IndianRupee,
  Megaphone, Image, AlertCircle, UserCheck, Package, BookOpen,
  GraduationCap, Bell, Settings, ChevronDown, Flame, Bot,
  ClipboardList, Sun, ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useLanguageStore } from '@/store/languageStore'

interface NavItem {
  label: string
  href?: string
  icon: React.ElementType
  children?: NavItem[]
  roles?: string[]
  badge?: string
}


interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation()
  const { user } = useAuthStore()
  const { t } = useLanguageStore()
  const [expanded, setExpanded] = useState<string[]>([])

  const navItemsTranslated: NavItem[] = [
    { label: t.app.dashboard, href: '/dashboard', icon: LayoutDashboard },
    {
      label: t.app.guru, icon: Flame,
      children: [
        { label: t.app.guru + ' Profile', href: '/guru/profile', icon: Users },
        { label: t.app.announcements, href: '/guru/messages', icon: Megaphone },
        { label: 'Schedule', href: '/guru/schedule', icon: CalendarDays },
        { label: 'Gallery', href: '/guru/gallery', icon: Image },
      ],
    },
    { label: t.app.devotees, href: '/devotees', icon: Users },
    {
      label: t.app.seva, icon: Heart,
      children: [
        { label: t.app.seva, href: '/seva', icon: Heart },
        { label: 'Bookings', href: '/seva/bookings', icon: ClipboardList },
      ],
    },
    {
      label: t.app.accommodation, icon: Home,
      children: [
        { label: t.app.accommodation, href: '/accommodation', icon: Home },
        { label: 'Bookings', href: '/accommodation/bookings', icon: ClipboardList },
      ],
    },
    { label: t.app.donations, href: '/donations', icon: IndianRupee },
    { label: t.app.events, href: '/events', icon: CalendarDays },
    { label: t.app.poojas, href: '/poojas', icon: Sun },
    { label: t.app.media, href: '/media', icon: Image },
    { label: t.app.announcements, href: '/announcements', icon: Megaphone },
    { label: t.app.volunteers, href: '/volunteers', icon: UserCheck },
    { label: t.app.inventory, href: '/inventory', icon: Package },
    { label: t.app.library, href: '/library', icon: BookOpen },
    { label: t.app.courses, href: '/courses', icon: GraduationCap },
    { label: t.app.complaints, href: '/complaints', icon: AlertCircle },
    { label: t.app.reports, href: '/reports', icon: ClipboardList, roles: ['super_admin', 'accountant', 'manager'] },
    { label: t.app.notifications, href: '/notifications', icon: Bell },
    { label: t.app.ai, href: '/ai', icon: Bot },
    { label: t.app.settings, href: '/settings', icon: Settings, roles: ['super_admin', 'manager'] },
  ]

  const toggleExpanded = (label: string) => {
    setExpanded(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label])
  }

  const isActive = (href?: string) => href ? location.pathname === href || location.pathname.startsWith(href + '/') : false
  const isParentActive = (item: NavItem) => item.children?.some(c => isActive(c.href)) ?? false

  const filteredItems = navItemsTranslated.filter(item => {
    if (!item.roles) return true
    return item.roles.includes(user?.role || '')
  })

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-64 bg-white dark:bg-slate-950 border-r flex flex-col',
          'lg:translate-x-0 lg:static lg:z-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Flame className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">Panchapeeta</p>
            <p className="text-xs text-muted-foreground truncate">Matha System</p>
          </div>
        </div>

        <ScrollArea className="flex-1 px-2 py-3">
          <nav className="space-y-0.5">
            {filteredItems.map((item) => (
              <div key={item.label}>
                {item.children ? (
                  <div>
                    <button
                      onClick={() => toggleExpanded(item.label)}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                        isParentActive(item)
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-4 h-4 flex-shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown className={cn('w-3 h-3 transition-transform', (expanded.includes(item.label) || isParentActive(item)) && 'rotate-180')} />
                    </button>
                    <AnimatePresence>
                      {(expanded.includes(item.label) || isParentActive(item)) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="ml-4 pl-3 border-l border-border mt-1 space-y-0.5">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                to={child.href!}
                                onClick={onClose}
                                className={cn(
                                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                                  isActive(child.href)
                                    ? 'bg-primary text-primary-foreground font-medium'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                                )}
                              >
                                <child.icon className="w-4 h-4 flex-shrink-0" />
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to={item.href!}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                      isActive(item.href)
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto bg-destructive text-destructive-foreground text-xs rounded-full px-1.5 py-0.5">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </ScrollArea>

        {/* User info */}
        <div className="border-t p-3">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-primary">
                {user?.displayName?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.displayName || 'User'}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto flex-shrink-0" />
          </div>
        </div>
      </motion.aside>
    </>
  )
}
