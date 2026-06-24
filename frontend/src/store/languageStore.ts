import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Language } from '@/i18n/translations'
import { translations } from '@/i18n/translations'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type T = Record<string, any>

interface LanguageState {
  language: Language
  t: T
  setLanguage: (lang: Language) => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'en',
      t: translations.en,
      setLanguage: (language) => set({ language, t: translations[language] }),
    }),
    {
      name: 'lang-storage',
      partialize: (s) => ({ language: s.language }),
      onRehydrateStorage: () => (state) => {
        if (state) state.t = translations[state.language]
      },
    }
  )
)
