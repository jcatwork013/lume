import { useRef } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useInView } from '../hooks/useInView'
import { useStore } from '../store'
import { ArrowLeft, ArrowRight } from './Icons'
import CountUp from './CountUp'
import type { CaseStudy } from '../content/types'

export default function Portfolio() {
  const { content, tr } = useStore()
  const pf = content.portfolio
  const ref = useReveal<HTMLElement>()
  const trackRef = useRef<HTMLDivElement>(null)

  const scrollBy = (dir: number) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>('.case-card')
    const amount = card ? card.offsetWidth + 24 : 360
    track.scrollBy({ left: amount * dir, behavior: 'smooth' })
  }

  return (
    <section id="portfolio" className="section portfolio" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(pf.eyebrow)}</span>
          <h2>{tr(pf.headline)}</h2>
          <p className="lead">{tr(pf.lead)}</p>
        </div>

        <div className="carousel reveal">
          <div className="case-track" ref={trackRef}>
            {pf.cases.map((c, i) => (
              <Card key={i} c={c} pf={pf} tr={tr} />
            ))}
          </div>

          <div className="carousel-controls">
            <button aria-label="Previous" onClick={() => scrollBy(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next" onClick={() => scrollBy(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Card({
  c,
  pf,
  tr,
}: {
  c: CaseStudy
  pf: ReturnType<typeof useStore>['content']['portfolio']
  tr: ReturnType<typeof useStore>['tr']
}) {
  const [barRef, inView] = useInView<HTMLDivElement>(0.4)
  return (
    <article className="case-card">
      {c.image && (
        <div className="case-img" style={{ backgroundImage: `url(${c.image})` }} role="img" aria-label={tr(c.type)} />
      )}
      <div className="case-type">{tr(c.type)}</div>
      <div className="case-loc">{tr(c.location)}</div>

      <div className="case-metrics">
        <div className="metric">
          <div className="m-label">{tr(pf.occBeforeLabel)}</div>
          <div className="m-val">
            <CountUp end={c.occBefore} suffix="%" />
          </div>
        </div>
        <div className="metric highlight">
          <div className="m-label">{tr(pf.occAfterLabel)}</div>
          <div className="m-val">
            <CountUp end={c.occAfter} suffix="%" />
          </div>
        </div>
        <div className="metric highlight" style={{ gridColumn: '1 / -1' }}>
          <div className="m-label">{tr(pf.revenueLabel)}</div>
          <div className="m-val">
            <CountUp end={c.revenueGrowth} prefix="+" suffix="%" />
          </div>
        </div>
      </div>

      <div className="case-bar" ref={barRef} aria-hidden="true">
        <span style={{ width: inView ? `${c.occAfter}%` : '0%' }} />
      </div>
    </article>
  )
}
