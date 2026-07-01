import { useEffect, useState } from 'react'
import MagneticLink from './MagneticLink'
import { useStore } from '../store'
import { Spark, ArrowRight } from './Icons'

// Two-column hero: editorial headline + CTAs on the left, a floating glass
// "results" card on the right. Slow background parallax on scroll.
export default function Hero() {
  const { content, tr } = useStore()
  const { hero } = content
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const onScroll = () => setOffset(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const bgStyle = hero.backgroundImage
    ? { backgroundImage: `linear-gradient(to bottom, rgba(10,10,10,.55), rgba(10,31,63,.92)), url(${hero.backgroundImage})` }
    : undefined

  return (
    <section id="hero" className="hero" aria-label={tr(content.seo.title)}>
      <div
        className="hero-bg"
        style={{ ...bgStyle, transform: `scale(1.08) translateY(${offset * 0.12}px)` }}
        aria-hidden="true"
      />

      <div className="container hero-grid">
        <div className="hero-lead">
          <span className="eyebrow hero-eyebrow">{tr(hero.eyebrow)}</span>
          <h1 className="hero-title">
            {tr(hero.headline)}
            <br />
            <em className="gold-text">{tr(hero.headlineEm)}</em>
            <br />
            {tr(hero.headlineEnd)}
          </h1>
          <p className="hero-sub">{tr(hero.sub)}</p>

          <div className="hero-actions">
            <MagneticLink href="#contact" className="btn btn-gold">
              {tr(hero.ctaPrimary)} <Spark width={15} height={15} />
            </MagneticLink>
            <MagneticLink href="#services" className="btn btn-ghost">
              {tr(hero.ctaSecondary)} <ArrowRight width={16} height={16} />
            </MagneticLink>
          </div>
        </div>

        <aside className="hero-card" aria-label={tr(hero.statsCaption)}>
          <span className="hero-card-cap">{tr(hero.statsCaption)}</span>
          <div className="hero-card-stats">
            {hero.stats.map((s, i) => (
              <div className="hero-stat" key={i}>
                <span className="hs-val gold-text">{tr(s.value)}</span>
                <span className="hs-label">{tr(s.label)}</span>
              </div>
            ))}
          </div>
          <div className="hero-card-badge">
            <Spark width={16} height={16} />
            <span>{tr(hero.statsBadge)}</span>
          </div>
        </aside>
      </div>

      <div className="scroll-indicator" aria-hidden="true">
        <span>{tr(hero.scrollLabel)}</span>
        <div className="line" />
      </div>
    </section>
  )
}
