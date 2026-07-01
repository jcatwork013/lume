import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import { VALUE_ICONS } from './Icons'

export default function ValueCreation() {
  const { content, tr } = useStore()
  const v = content.value
  const ref = useReveal<HTMLElement>()

  return (
    <section id="value" className="section" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(v.eyebrow)}</span>
          <h2>{tr(v.headline)}</h2>
        </div>

        <div className="value-grid">
          {v.pillars.map((p, i) => {
            const Icon = VALUE_ICONS[i % VALUE_ICONS.length]
            return (
              <article className="value-card reveal" key={p.num} style={{ ['--rd' as string]: i * 90 }}>
                <span className="v-num">{p.num}</span>
                <Icon className="v-icon" width={34} height={34} />
                <h3>{tr(p.title)}</h3>
                <p>{tr(p.desc)}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
