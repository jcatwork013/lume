import { useStore } from '../store'

// Infinite horizontal marquee of service keywords, separated by a gold spark.
// The list is duplicated so the CSS translateX(-50%) loop is seamless.
export default function Marquee() {
  const { content } = useStore()
  const items = content.marquee

  const Row = () => (
    <div className="marquee-row" aria-hidden="true">
      {items.map((word, i) => (
        <span className="marquee-item" key={i}>
          {word}
          <span className="marquee-spark">✦</span>
        </span>
      ))}
    </div>
  )

  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">
        <Row />
        <Row />
      </div>
    </div>
  )
}
