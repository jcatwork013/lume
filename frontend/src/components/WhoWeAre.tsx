import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'

export default function WhoWeAre() {
  const { content, tr } = useStore()
  const w = content.whoWeAre
  const ref = useReveal<HTMLElement>()

  return (
    <section id="about" className="section who" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(w.eyebrow)}</span>
          <h2>{tr(w.headline)}</h2>
          <p className="lead">{tr(w.lead)}</p>
        </div>

        <div className="cat-grid">
          {w.categories.map((c, i) => (
            <article className="cat-card reveal" key={i} style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
              {c.image && (
                <div
                  className="cat-img"
                  style={{ backgroundImage: `url(${c.image})` }}
                  role="img"
                  aria-label={tr(c.name)}
                />
              )}
              <div className="cat-body">
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{tr(c.name)}</h3>
                <p>{tr(c.desc)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
