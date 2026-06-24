import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, Moon, Sun, ChevronDown, MapPin, Globe, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/hooks/useTheme'
import { useLanguageStore } from '@/store/languageStore'

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string
function cImg(publicId: string, transforms = 'c_fill,q_auto,f_auto') {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${transforms}/${publicId}`
}

const peethaIds = ['rambhapuri', 'ujjaini', 'kedara', 'srisaila', 'kashi'] as const

const peethaConfig = {
  rambhapuri: { color: 'from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950', border: 'border-emerald-300 dark:border-emerald-700', badge: 'text-emerald-600', ring: 'ring-emerald-400', imgId: 'panchapeeta/peeta-rambhapuri', gradient: 'from-emerald-400 to-teal-500' },
  ujjaini:    { color: 'from-rose-50 to-pink-50 dark:from-rose-950 dark:to-pink-950',       border: 'border-rose-300 dark:border-rose-700',     badge: 'text-rose-600',    ring: 'ring-rose-400',    imgId: 'panchapeeta/peeta-ujjaini',    gradient: 'from-rose-400 to-pink-500' },
  kedara:     { color: 'from-sky-50 to-blue-50 dark:from-sky-950 dark:to-blue-950',         border: 'border-sky-300 dark:border-sky-700',       badge: 'text-sky-600',     ring: 'ring-sky-400',     imgId: 'panchapeeta/peeta-kedara',     gradient: 'from-sky-400 to-blue-500' },
  srisaila:   { color: 'from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950',     border: 'border-slate-300 dark:border-slate-600',   badge: 'text-slate-600 dark:text-slate-400', ring: 'ring-slate-400', imgId: 'panchapeeta/peeta-srisaila', gradient: 'from-slate-400 to-gray-500' },
  kashi:      { color: 'from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950', border: 'border-amber-300 dark:border-amber-700',   badge: 'text-amber-600',   ring: 'ring-amber-400',   imgId: 'panchapeeta/peeta-kashi',      gradient: 'from-amber-400 to-yellow-500' },
}

export default function HomePage() {
  const { isAuthenticated } = useAuthStore()
  const { theme, setTheme } = useTheme()
  const { language, t, setLanguage } = useLanguageStore()
  const navigate = useNavigate()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#faf7f2] dark:bg-[#1a1510] text-foreground font-sans">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-[#faf7f2]/90 dark:bg-[#1a1510]/90 backdrop-blur border-b border-amber-200/50 dark:border-amber-900/30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 mr-4">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm hidden sm:block text-amber-900 dark:text-amber-100">Panchapeeta Matha</span>
          </Link>

          <div className="hidden md:flex items-center gap-1 flex-1">
            <NavLink href="/" active>{t.nav.home}</NavLink>
            <NavLink href="/panchapeetas">{t.nav.panchapeetas}</NavLink>
            <NavLink href="/veerashaiva">{t.nav.veerashaiva}</NavLink>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-900 transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-amber-700" />}
            </button>

            {/* Language switcher */}
            <div className="relative">
              <button onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900 transition-colors">
                <Globe className="w-3.5 h-3.5" />
                {language === 'en' ? 'English' : 'ಕನ್ನಡ'}
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-slate-900 border rounded-xl shadow-lg overflow-hidden z-50">
                  <button onClick={() => { setLanguage('en'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${language === 'en' ? 'font-bold text-amber-700' : ''}`}>
                    English
                  </button>
                  <button onClick={() => { setLanguage('kn'); setLangOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${language === 'kn' ? 'font-bold text-amber-700' : ''}`}>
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
            {[
              { label: t.nav.home, href: '/' },
              { label: t.nav.panchapeetas, href: '/panchapeetas' },
              { label: t.nav.veerashaiva, href: '/veerashaiva' },
            ].map(item => (
              <Link key={item.href} to={item.href}
                className="block px-3 py-2 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900 text-sm font-medium">
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-8">
          <motion.div className="justify-self-end" initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-52 h-64 rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-200 dark:border-amber-800">
              <CloudImage publicId="panchapeeta/hero-left" alt="Sacred Deities" gradient="from-amber-300 to-orange-400" className="w-full h-full object-cover" />
            </div>
          </motion.div>

          <motion.div className="text-center max-w-xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
            <div className="text-5xl mb-4 text-amber-700 dark:text-amber-400 font-serif">ॐ</div>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 leading-tight mb-4">
              {t.home.heroTitle}{' '}
              <span className="text-amber-700 dark:text-amber-400">{t.home.heroTitleHighlight}</span>
            </h1>
            <p className="text-stone-600 dark:text-stone-400 text-base leading-relaxed">
              {t.home.heroDesc1}{' '}
              <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.heroDesc2}</span>{' '}
              {t.home.heroDesc3}{' '}
              <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.heroDesc4}</span>{' '}
              {t.home.heroDesc5}{' '}
              <span className="font-semibold">{t.home.heroDesc6}</span>{' '}
              {t.home.heroDesc7}{' '}
              <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.heroDesc8}</span>{' '}
              {t.home.heroDesc9}
            </p>
          </motion.div>

          <motion.div className="justify-self-start" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-52 h-64 rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-200 dark:border-amber-800">
              <CloudImage publicId="panchapeeta/hero-right" alt="Sacred Deity" gradient="from-orange-400 to-red-500" className="w-full h-full object-cover" />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="border-t border-amber-200 dark:border-amber-900 max-w-7xl mx-auto" />

      {/* ── Five Peethas Cards ── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.h2 className="text-center text-2xl font-bold text-stone-800 dark:text-stone-200 mb-12"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          {t.home.fivePeethas}
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {peethaIds.map((id, i) => {
            const cfg = peethaConfig[id]
            const info = t.peethas[id]
            return (
              <motion.div key={id}
                className={`rounded-2xl border-2 ${cfg.border} ${cfg.color} p-4 flex flex-col items-center text-center gap-3 hover:shadow-xl transition-shadow cursor-pointer`}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}>
                <div className={`w-full aspect-[3/4] rounded-xl overflow-hidden ring-4 ${cfg.ring} ring-offset-2 shadow-lg`}>
                  <CloudImage publicId={cfg.imgId} alt={info.simhasana} gradient={cfg.gradient} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-800 dark:text-stone-200 text-sm leading-tight">{info.simhasana}</h3>
                  <p className={`text-xs font-bold tracking-widest mt-1 ${cfg.badge}`}>{info.place}</p>
                </div>
                <div className="w-full rounded-xl bg-white/60 dark:bg-black/20 p-3 flex items-center justify-center gap-1.5">
                  <MapPin className={`w-3.5 h-3.5 ${cfg.badge}`} />
                  <p className="text-xs text-stone-600 dark:text-stone-400">{info.location}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ── About Veerashaivism ── */}
      <section className="max-w-3xl mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mb-8">
            {t.home.aboutTitle}{' '}
            <span className="text-amber-700 dark:text-amber-400">{t.home.aboutHighlight}</span>
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-base leading-relaxed mb-6">
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutHighlight}</span>{' '}
            {t.home.aboutPara1}{' '}
            <span className="font-semibold text-stone-800 dark:text-stone-200">{t.home.aboutLordShiva}</span>
            {t.home.aboutPara1b}{' '}
            <em>{t.home.aboutLingadharana}</em>{' '}
            {t.home.aboutPara1c}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutIshtalinga}</span>{' '}
            {t.home.aboutPara1d}{' '}
            <em>{t.home.aboutPanchachara}</em>{' '}
            {t.home.aboutPara1e}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutCodes}</span>{' '}
            {t.home.aboutAnd}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutGanachara}</span>.
          </p>
          <p className="text-stone-600 dark:text-stone-400 text-base leading-relaxed">
            {t.home.aboutPara2a}{' '}
            <span className="font-semibold text-stone-800 dark:text-stone-200">{t.home.aboutSiddhanta}</span>{' '}
            {t.home.aboutPara2b}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutPanchacharyas}</span>{' '}
            {t.home.aboutPara2c}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutDharma}</span>
            {t.home.aboutPara2d}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutAcharyas}</span>{' '}
            {t.home.aboutPara2e}{' '}
            <span className="font-semibold text-stone-800 dark:text-stone-200">{t.home.aboutLordShiva2}</span>{' '}—{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutFaces}</span>{' '}
            {t.home.aboutAnd}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutIshana}</span>{' '}
            {t.home.aboutPara2f}{' '}
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.home.aboutPeethas}</span>{' '}
            {t.home.aboutPara2g}
          </p>
        </motion.div>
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
        ? 'bg-amber-100 dark:bg-amber-900 text-amber-900 dark:text-amber-100 border border-amber-300 dark:border-amber-700'
        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-amber-50 dark:hover:bg-amber-900/40'
    }`}>{children}</Link>
  )
}

function CloudImage({ publicId, alt, gradient, className }: { publicId: string; alt: string; gradient: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`bg-gradient-to-br ${gradient} flex flex-col items-center justify-center gap-2 ${className}`}>
        <Flame className="w-10 h-10 text-white/60" />
        <span className="text-xs text-white/60 text-center px-2">{alt}</span>
      </div>
    )
  }
  return <img src={cImg(publicId)} alt={alt} className={className} onError={() => setFailed(true)} />
}
