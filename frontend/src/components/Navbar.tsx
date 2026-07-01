import { useEffect, useMemo, useState } from 'react'
import LangToggle from './LangToggle'
import { useStore } from '../store'
import { useScrollSpy } from '../hooks/useScroll'

// Sticky transparent navigation → solid black on scroll, with active-section
// highlighting, a language switch, and a full-screen mobile overlay.
export default function Navbar() {
  const { content, tr } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const ids = useMemo(() => content.nav.map((l) => l.href.replace('#', '')), [content.nav])
  const active = useScrollSpy(ids)

  // On sub-pages (e.g. /private-enquiry) anchor links must jump back to the
  // homepage section, so prefix them with "/".
  const onHome = typeof window === 'undefined' || window.location.pathname.replace(/\/+$/, '') === ''
  const to = (href: string) => (onHome ? href : '/' + href)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">
        <a href={onHome ? '#hero' : '/'} className="nav-brand" aria-label="LUME">
          <img className="nav-emblem" src="/images/lume-emblem.png" alt="" />
          <span className="nav-wordmark">
            <span className="nav-name">LUME</span>
            <span className="nav-tagline">{tr(content.footer.tagline)}</span>
          </span>
        </a>

        <nav aria-label="Primary">
          <ul className="nav-links">
            {content.nav.map((l) => (
              <li key={l.href}>
                <a href={to(l.href)} className={active === l.href.replace('#', '') ? 'active' : ''}>
                  {tr(l.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions desktop">
          <LangToggle />
          <a href={to('#contact')} className="btn btn-gold nav-cta">
            {tr(content.hero.ctaPrimary)}
          </a>
        </div>

        {/* Mobile-only right cluster: language switch lives OUTSIDE the overlay,
            always visible in the bar, next to the hamburger. */}
        <div className="nav-burger">
          <LangToggle className="nav-lang-mobile" />
          <button
            className={`nav-toggle ${open ? 'open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        </div>
      </header>

      {/* Rendered as a sibling of <header> — NOT a child — so the navbar's
          backdrop-filter (which establishes a containing block) can't shrink
          this fixed overlay to the navbar's height. */}
      <div className={`nav-mobile ${open ? 'open' : ''}`}>
        {content.nav.map((l) => (
          <a key={l.href} href={to(l.href)} onClick={() => setOpen(false)}>
            {tr(l.label)}
          </a>
        ))}
        <a href={to('#contact')} className="btn btn-gold" onClick={() => setOpen(false)}>
          {tr(content.hero.ctaPrimary)}
        </a>
      </div>
    </>
  )
}
