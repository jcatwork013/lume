import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import RichText from './RichText'

export default function Founder() {
  const { content, tr } = useStore()
  const f = content.founder
  const ref = useReveal<HTMLElement>()

  return (
    <section id="founder" className="section founder" ref={ref}>
      <div className="container">
        <figure className="founder-quote reveal">
          <span className="mark" aria-hidden="true">
            “
          </span>
          <blockquote>
            {f.lines.map((line, i) => (
              <p key={i}>
                <RichText text={tr(line)} />
              </p>
            ))}
          </blockquote>
          <figcaption>
            <div className="signature">{f.signature}</div>
            <div className="founder-role">{tr(f.role)}</div>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
