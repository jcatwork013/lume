import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'

export default function Method() {
  const { content, tr } = useStore()
  const m = content.method
  const ref = useReveal<HTMLElement>()

  return (
    <section id="method" className="section method" ref={ref}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">{tr(m.eyebrow)}</span>
          <h2>{tr(m.headline)}</h2>
        </div>

        <div className="timeline">
          {m.steps.map((s, i) => (
            <div className="step reveal" key={s.num} style={{ ['--rd' as string]: i * 110 }}>
              <div className="node" />
              <div className="step-num">Step {s.num}</div>
              <h3>{tr(s.title)}</h3>
              <p>{tr(s.desc)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
