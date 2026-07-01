import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'

// Client testimonials — star rating, quote, and an initials avatar.
export default function Testimonials() {
  const { content, tr } = useStore()
  const t = content.testimonials
  const ref = useReveal<HTMLElement>()

  return (
    <section id="testimonials" className="section testimonials" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(t.eyebrow)}</span>
          <h2>
            {tr(t.headline)} <em className="gold-text">{tr(t.headlineEm)}</em> {tr(t.headlineEnd)}
          </h2>
        </div>

        <div className="tst-grid">
          {t.items.map((item, i) => (
            <figure className="tst-card reveal" key={i} style={{ ['--rd' as string]: (i % 3) * 90 }}>
              <div className="tst-stars" aria-label={`${item.rating}/5`}>
                {Array.from({ length: item.rating }).map((_, j) => (
                  <span key={j}>★</span>
                ))}
              </div>
              <span className="tst-mark" aria-hidden="true">
                &rdquo;
              </span>
              <blockquote className="tst-quote">{tr(item.quote)}</blockquote>
              {item.name?.trim() && (
                <figcaption className="tst-author">
                  {item.initials?.trim() && (
                    <span className="tst-avatar" aria-hidden="true">
                      {item.initials}
                    </span>
                  )}
                  <span className="tst-meta">
                    <span className="tst-name">{item.name}</span>
                    {tr(item.role) && <span className="tst-role">{tr(item.role)}</span>}
                  </span>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
