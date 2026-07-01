import { useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'

// Animates a number from 0 to `end` when it scrolls into view (easeOutExpo).
export default function CountUp({
  end,
  prefix = '',
  suffix = '',
  duration = 1400,
}: {
  end: number
  prefix?: string
  suffix?: string
  duration?: number
}) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.4)
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setValue(end)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setValue(Math.round(end * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, end, duration])

  return (
    <span ref={ref}>
      {prefix}
      {value}
      {suffix}
    </span>
  )
}
