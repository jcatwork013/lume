import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'

// Editorial monogram frame on the left, philosophy + three principles on the
// right. If a real photo is set in the CMS it replaces the monogram frame.
export default function Philosophy() {
  const { content, tr } = useStore()
  const p = content.philosophy
  const ref = useReveal<HTMLElement>()

  const imgStyle = p.image ? { backgroundImage: `url(${p.image})`, backgroundSize: 'cover' } : undefined

  return (
    <section id="philosophy" className="section philosophy" ref={ref}>
      <div className="container two-col philosophy-grid">
        <div className={`phi-editorial reveal ${p.image ? 'has-img' : ''}`} style={imgStyle} aria-hidden="true">
          {!p.image && <img className="phi-emblem" src="/images/lume-emblem.png" alt="LUME" />}
          <div className="phi-badge">
            <span className="phi-badge-num">{tr(p.badgeNum)}</span>
            <span className="phi-badge-label">{tr(p.badgeLabel)}</span>
          </div>
        </div>

        <div className="phi-content reveal">
          <span className="eyebrow">{tr(p.eyebrow)}</span>
          <h2 className="phi-title">
            {tr(p.headline)} <em className="gold-text">{tr(p.headlineEm)}</em> {tr(p.headlineEnd)}
          </h2>
          <p className="lead phi-intro">{tr(p.intro)}</p>

          <ol className="phi-principles">
            {p.principles.map((pr) => (
              <li className="phi-principle" key={pr.num}>
                <span className="pp-num">{pr.num}</span>
                <div className="pp-body">
                  <h3>{tr(pr.title)}</h3>
                  <p>{tr(pr.desc)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
