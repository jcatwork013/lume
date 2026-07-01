import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import defaults from './content/default.json'
import type { L, Lang, SiteContent } from './content/types'

const DEFAULTS = defaults as unknown as SiteContent

// ---- deep merge (defaults <- server overrides) ----------------------------
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base
  if (Array.isArray(base)) {
    // Arrays are replaced wholesale when the override provides one.
    return (Array.isArray(override) ? override : base) as T
  }
  if (isObject(base) && isObject(override)) {
    const out: Record<string, unknown> = { ...base }
    for (const key of Object.keys(override)) {
      out[key] = key in base ? deepMerge((base as Record<string, unknown>)[key], override[key]) : override[key]
    }
    return out as T
  }
  return (override as T) ?? base
}

interface Store {
  lang: Lang
  setLang: (l: Lang) => void
  content: SiteContent
  tr: (l: L | undefined) => string
  loaded: boolean
}

const StoreContext = createContext<Store | null>(null)

function initialLang(): Lang {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem('lume.lang')
    if (saved === 'vi' || saved === 'en') return saved
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en')) {
    return 'en'
  }
  return 'vi'
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [content, setContent] = useState<SiteContent>(DEFAULTS)
  const [loaded, setLoaded] = useState(false)

  // Fetch admin-managed overrides and merge them over the bundled defaults.
  useEffect(() => {
    let active = true
    fetch('/api/content')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && Object.keys(data).length > 0) {
          setContent(deepMerge(DEFAULTS, data))
        }
      })
      .catch(() => {})
      .finally(() => active && setLoaded(true))
    return () => {
      active = false
    }
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem('lume.lang', l)
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const tr = useCallback((l: L | undefined) => (l ? l[lang] ?? l.vi ?? '' : ''), [lang])

  const value = useMemo<Store>(
    () => ({ lang, setLang, content, tr, loaded }),
    [lang, setLang, content, tr, loaded],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

export { DEFAULTS }
