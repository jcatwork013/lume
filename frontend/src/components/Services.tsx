import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import { SERVICE_ICONS, ArrowRight } from './Icons'

export default function Services() {
  const { content, tr } = useStore()
  const s = content.services
  const ref = useReveal<HTMLElement>()

  return (
    <section id="services" className="section" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(s.eyebrow)}</span>
          <h2>{tr(s.headline)}</h2>
          <p className="lead">{tr(s.lead)}</p>
        </div>

        <div className="svc-grid">
          {s.items.map((item, i) => {
            const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length]
            return (
              <article className="svc-card reveal" key={item.num} style={{ ['--rd' as string]: (i % 3) * 90 }}>
                <span className="svc-num">{item.num}</span>
                <span className="svc-icon-wrap">
                  <Icon className="svc-icon" width={24} height={24} />
                </span>
                <h3>{tr(item.name)}</h3>
                <p>{tr(item.desc)}</p>
                <a href="#contact" className="svc-more">
                  {tr(s.more)} <ArrowRight width={15} height={15} />
                </a>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
