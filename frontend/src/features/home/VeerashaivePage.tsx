import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Flame, Moon, Sun, ChevronDown, Globe, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/hooks/useTheme'
import { useLanguageStore } from '@/store/languageStore'

export default function VeerashaivePage() {
  const { isAuthenticated } = useAuthStore()
  const { theme, setTheme } = useTheme()
  const { language, t, setLanguage } = useLanguageStore()
  const navigate = useNavigate()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  const vs = t.veerashaiva

  return (
    <div className="min-h-screen bg-[#f5f3ff] dark:bg-[#0f0f1a] text-stone-800 dark:text-stone-100 font-sans transition-colors">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-[#f5f3ff]/90 dark:bg-[#0f0f1a]/90 backdrop-blur border-b border-violet-200/60 dark:border-violet-900/40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 mr-4">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm hidden sm:block text-amber-700 dark:text-amber-400">Panchapeeta Matha</span>
          </Link>

          <div className="hidden md:flex items-center gap-1 flex-1">
            <NavLink href="/">{t.nav.home}</NavLink>
            <NavLink href="/panchapeetas">{t.nav.panchapeetas}</NavLink>
            <NavLink href="/veerashaiva" active>{t.nav.veerashaiva}</NavLink>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-violet-100 dark:hover:bg-violet-900/30 transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
            </button>

            <div className="relative">
              <button onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-violet-300 dark:border-violet-700/50 text-sm text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/30 transition-colors">
                <Globe className="w-3.5 h-3.5" />
                {language === 'en' ? 'English' : 'ಕನ್ನಡ'}
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-[#1a1a2e] border border-violet-200 dark:border-violet-800/50 rounded-xl shadow-lg overflow-hidden z-50">
                  <button onClick={() => { setLanguage('en'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-violet-50 dark:hover:bg-violet-900/30 transition-colors ${language === 'en' ? 'font-bold text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    English
                  </button>
                  <button onClick={() => { setLanguage('kn'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-violet-50 dark:hover:bg-violet-900/30 transition-colors ${language === 'kn' ? 'font-bold text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    ಕನ್ನಡ
                  </button>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <Button onClick={() => navigate('/dashboard')}
                className="bg-amber-700 hover:bg-amber-600 text-white rounded-full px-5 text-sm">
                {t.nav.dashboard}
              </Button>
            ) : (
              <Button onClick={() => navigate('/login')}
                className="bg-violet-700 hover:bg-violet-600 dark:bg-violet-800 dark:hover:bg-violet-700 text-white rounded-full px-5 text-sm">
                {t.nav.signIn}
              </Button>
            )}

            <button className="md:hidden w-9 h-9 flex items-center justify-center" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden border-t border-violet-200/60 dark:border-violet-900/40 px-4 py-3 space-y-1">
            <Link to="/" className="block px-3 py-2 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/20 text-sm font-medium">{t.nav.home}</Link>
            <Link to="/panchapeetas" className="block px-3 py-2 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/20 text-sm font-medium">{t.nav.panchapeetas}</Link>
            <Link to="/veerashaiva" className="block px-3 py-2 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/20 text-sm font-medium">{t.nav.veerashaiva}</Link>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-8 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-violet-400 dark:bg-violet-600" />
            <span className="text-violet-600 dark:text-violet-400 text-2xl">🔱</span>
            <div className="h-px w-16 bg-violet-400 dark:bg-violet-600" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-stone-900 dark:text-white mb-10">{vs.heading}</h1>
        </motion.div>
      </section>

      {/* ── Main content ── */}
      <section className="max-w-4xl mx-auto px-6 pb-16 space-y-8">

        {/* ── Opening Shloka ── */}
        <motion.div className="rounded-2xl border border-violet-300 dark:border-violet-700/40 bg-violet-50 dark:bg-violet-950/30 p-8 text-center space-y-4"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="text-3xl">🪷</div>
          <p className="text-amber-700 dark:text-amber-300 font-semibold text-base italic leading-relaxed">
            {vs.shlokaLine1}<br />{vs.shlokaLine2}
          </p>
          <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed italic">{vs.shlokaTranslation}</p>
          <p className="text-violet-600 dark:text-violet-400 font-medium text-sm tracking-widest uppercase">{vs.shlokaSource}</p>
        </motion.div>

        {/* ── Para 1 & 2 ── */}
        {[vs.para1, vs.para2].map((para, i) => (
          <motion.p key={i} className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify"
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            {para}
          </motion.p>
        ))}

        {/* ── Siddhanta Shikhamani quote ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p className="text-stone-500 dark:text-stone-400 text-sm italic mb-4">{vs.siddhantaIntro}</p>
          <div className="rounded-2xl border border-violet-300 dark:border-violet-700/40 bg-white/80 dark:bg-[#1a1228]/60 p-8 text-center space-y-3">
            <p className="text-amber-700 dark:text-amber-300 font-semibold text-base italic leading-relaxed">
              {vs.siddhantaLine1}<br />{vs.siddhantaLine2}
            </p>
            <p className="text-violet-600 dark:text-violet-400 font-semibold text-sm">{vs.siddhantaTranslationLabel}</p>
            <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed italic">{vs.siddhantaTranslation}</p>
          </div>
        </motion.div>

        {/* ── Para 3, 4, 5 ── */}
        {[vs.para3, vs.para4, vs.para5].map((para, i) => (
          <motion.p key={i} className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify"
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            {para}
          </motion.p>
        ))}

        {/* ── Teachings ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-4">
          <p className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify">{vs.teachingsIntro}</p>
          <ul className="space-y-2 pl-2">
            {(vs.teachings as string[]).map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-stone-700 dark:text-stone-300 text-base">
                <span className="text-violet-500 dark:text-violet-400 mt-1 flex-shrink-0">✦</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="text-stone-500 dark:text-stone-400 text-sm italic">{vs.teachingsNote}</p>
        </motion.div>

        {/* ── Divider ── */}
        <div className="border-t border-violet-200 dark:border-violet-900/40" />

        {/* ── Para 6 ── */}
        <motion.p className="text-stone-700 dark:text-stone-300 text-base leading-relaxed text-justify"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          {vs.para6}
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
        ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-900 dark:text-violet-200 border border-violet-300 dark:border-violet-700/50'
        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-violet-100 dark:hover:bg-violet-900/20'
    }`}>{children}</Link>
  )
}
