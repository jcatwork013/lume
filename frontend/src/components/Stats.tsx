import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'

// Deep-navy band of headline statistics on a faint grid texture.
export default function Stats() {
  const { content, tr } = useStore()
  const s = content.stats
  const ref = useReveal<HTMLElement>()

  return (
    <section id="stats" className="section stats-band" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(s.eyebrow)}</span>
          <h2>
            {tr(s.headline)} <em className="gold-text">{tr(s.headlineEm)}</em> {tr(s.headlineEnd)}
          </h2>
        </div>

        <div className="stats-grid">
          {s.items.map((item, i) => (
            <div className="stat-card reveal" key={i} style={{ ['--rd' as string]: i * 90 }}>
              <span className="stat-spark" aria-hidden="true">
                ✦
              </span>
              <span className="stat-val gold-text">{tr(item.value)}</span>
              <span className="stat-label">{tr(item.label)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
