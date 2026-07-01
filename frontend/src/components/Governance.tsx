import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import { GOV_ICONS } from './Icons'

export default function Governance() {
  const { content, tr } = useStore()
  const g = content.governance
  const ref = useReveal<HTMLElement>()

  return (
    <section id="governance" className="section gov" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(g.eyebrow)}</span>
          <h2>{tr(g.headline)}</h2>
        </div>

        <div className="gov-grid">
          {g.principles.map((p, i) => {
            const Icon = GOV_ICONS[i % GOV_ICONS.length]
            return (
              <div className="gov-item reveal" key={p.num} style={{ ['--rd' as string]: i * 80 }}>
                <Icon className="gov-icon" width={28} height={28} />
                <div className="g-num">{p.num}</div>
                <h3>{tr(p.title)}</h3>
                <p>{tr(p.desc)}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
