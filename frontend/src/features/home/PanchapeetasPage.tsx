import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Flame, Moon, Sun, ChevronDown, Globe, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/hooks/useTheme'
import { useLanguageStore } from '@/store/languageStore'

const TABS = ['rambhapuri', 'ujjaini', 'kedara', 'srisaila', 'kashi'] as const
type TabKey = typeof TABS[number]

const TAB_LABELS: Record<TabKey, string> = {
  rambhapuri: 'RAMBHAPURI',
  ujjaini: 'UJJAINI',
  kedara: 'KEDARA',
  srisaila: 'SRISAILA',
  kashi: 'KASHI',
}

const TAB_COLORS: Record<TabKey, { border: string; bg: string; badge: string; badgeText: string }> = {
  rambhapuri: { border: 'border-emerald-300 dark:border-emerald-700', bg: 'bg-emerald-50 dark:bg-emerald-950/30', badge: 'bg-emerald-100 dark:bg-emerald-900/40', badgeText: 'text-emerald-800 dark:text-emerald-300' },
  ujjaini:    { border: 'border-red-300 dark:border-red-700',         bg: 'bg-red-50 dark:bg-red-950/30',         badge: 'bg-red-100 dark:bg-red-900/40',         badgeText: 'text-red-800 dark:text-red-300' },
  kedara:     { border: 'border-indigo-300 dark:border-indigo-700',   bg: 'bg-indigo-50 dark:bg-indigo-950/30',   badge: 'bg-indigo-100 dark:bg-indigo-900/40',   badgeText: 'text-indigo-800 dark:text-indigo-300' },
  srisaila:   { border: 'border-amber-300 dark:border-amber-700',     bg: 'bg-amber-50 dark:bg-amber-950/30',     badge: 'bg-amber-100 dark:bg-amber-900/40',     badgeText: 'text-amber-800 dark:text-amber-300' },
  kashi:      { border: 'border-yellow-300 dark:border-yellow-700',   bg: 'bg-yellow-50 dark:bg-yellow-950/30',   badge: 'bg-yellow-100 dark:bg-yellow-900/40',   badgeText: 'text-yellow-800 dark:text-yellow-300' },
}

export default function PanchapeetasPage() {
  const { isAuthenticated } = useAuthStore()
  const { theme, setTheme } = useTheme()
  const { language, t, setLanguage } = useLanguageStore()
  const navigate = useNavigate()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('rambhapuri')

  const pp = t.panchapeetasPage

  const peetha = {
    rambhapuri: { title: pp.rambhapuriTitle, face: pp.rambhapuriFace, location: pp.rambhapuriLocation, content: pp.rambhapuriContent },
    ujjaini:    { title: pp.ujjainiTitle,    face: pp.ujjainiFace,    location: pp.ujjainiLocation,    content: pp.ujjainiContent },
    kedara:     { title: pp.kedaraTitle,     face: pp.kedaraFace,     location: pp.kedaraLocation,     content: pp.kedaraContent },
    srisaila:   { title: pp.srisailaTitle,   face: pp.srisailaFace,   location: pp.srisailaLocation,   content: pp.srisailaContent },
    kashi:      { title: pp.kashiTitle,      face: pp.kashiFace,      location: pp.kashiLocation,      content: pp.kashiContent },
  }

  const active = peetha[activeTab]
  const colors = TAB_COLORS[activeTab]

  return (
    <div className="min-h-screen bg-[#faf7f2] dark:bg-stone-950 text-stone-800 dark:text-stone-200 font-sans">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-[#faf7f2]/90 dark:bg-stone-950/90 backdrop-blur border-b border-amber-200/50 dark:border-amber-900/30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 mr-4">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm hidden sm:block text-amber-900 dark:text-amber-100">Panchapeeta Matha</span>
          </Link>

          <div className="hidden md:flex items-center gap-1 flex-1">
            <NavLink href="/">{t.nav.home}</NavLink>
            <NavLink href="/panchapeetas" active>{t.nav.panchapeetas}</NavLink>
            <NavLink href="/veerashaiva">{t.nav.veerashaiva}</NavLink>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-amber-700" />}
            </button>

            <div className="relative">
              <button onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors">
                <Globe className="w-3.5 h-3.5" />
                {language === 'en' ? 'English' : 'ಕನ್ನಡ'}
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg overflow-hidden z-50">
                  <button onClick={() => { setLanguage('en'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors ${language === 'en' ? 'font-bold text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    English
                  </button>
                  <button onClick={() => { setLanguage('kn'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors ${language === 'kn' ? 'font-bold text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    ಕನ್ನಡ
                  </button>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <Button onClick={() => navigate('/dashboard')}
                className="bg-amber-800 hover:bg-amber-900 text-white rounded-full px-5 text-sm">
                {t.nav.dashboard}
              </Button>
            ) : (
              <Button onClick={() => navigate('/login')}
                className="bg-amber-900 hover:bg-amber-950 text-white rounded-full px-5 text-sm">
                {t.nav.signIn}
              </Button>
            )}

            <button className="md:hidden w-9 h-9 flex items-center justify-center" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden border-t border-amber-200/50 dark:border-amber-900/30 px-4 py-3 space-y-1">
            <Link to="/" className="block px-3 py-2 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 text-sm font-medium">{t.nav.home}</Link>
            <Link to="/panchapeetas" className="block px-3 py-2 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 text-sm font-medium">{t.nav.panchapeetas}</Link>
            <Link to="/veerashaiva" className="block px-3 py-2 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 text-sm font-medium">{t.nav.veerashaiva}</Link>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-8 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-amber-400 dark:bg-amber-600" />
            <span className="text-amber-600 dark:text-amber-400 text-2xl">𑁍</span>
            <div className="h-px w-16 bg-amber-400 dark:bg-amber-600" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100 mb-10">{pp.heading}</h1>
        </motion.div>
      </section>

      {/* ── Main content ── */}
      <section className="max-w-4xl mx-auto px-6 pb-16 space-y-6">
        {[pp.para1, pp.para2, pp.para3, pp.para4, pp.para5, pp.para6].map((para, i) => (
          <motion.p key={i} className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify"
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            {para}
          </motion.p>
        ))}

        {/* ── Shloka ── */}
        <motion.div className="my-10 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-8 text-center space-y-4"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="text-3xl text-amber-600 dark:text-amber-400">🪷</div>
          <p className="text-amber-900 dark:text-amber-200 font-semibold text-base italic leading-relaxed">
            {pp.shlokaLine1}<br />{pp.shlokaLine2}
          </p>
          <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">{pp.shlokaTranslation}</p>
          <p className="text-amber-700 dark:text-amber-400 font-medium text-sm">{pp.shlokaSource}</p>
        </motion.div>

        {/* ── Peetha Tabs ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          {/* Tab buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all ${
                  activeTab === tab
                    ? 'bg-amber-800 dark:bg-amber-700 text-white shadow-md'
                    : 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50'
                }`}
              >
                {TAB_LABELS[tab]}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`rounded-2xl border-2 ${colors.border} ${colors.bg} p-6 space-y-4`}
          >
            <div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">{active.title}</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${colors.badge} ${colors.badgeText}`}>
                  {language === 'en' ? 'Face' : 'ಮುಖ'}: {active.face}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${colors.badge} ${colors.badgeText}`}>
                  📍 {active.location}
                </span>
              </div>
            </div>
            {(active.content as string).split('\n\n').map((para: string, j: number) => (
              <p key={j} className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify">{para}</p>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Closing ── */}
        <motion.p className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          {pp.closing}
        </motion.p>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-stone-900 text-stone-400 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>{t.footer.text}</span>
          </div>
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
        </div>
      </footer>
    </div>
  )
}

function NavLink({ children, href, active }: { children: string; href: string; active?: boolean }) {
  return (
    <Link to={href} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
      active
        ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100 border border-amber-300 dark:border-amber-700'
        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-amber-50 dark:hover:bg-amber-900/20'
    }`}>{children}</Link>
  )
}
