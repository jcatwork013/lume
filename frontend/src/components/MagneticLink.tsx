import { useRef, type ReactNode, type MouseEvent } from 'react'

// Anchor with a subtle magnetic pull toward the cursor (pointer devices only).
export default function MagneticLink({
  href,
  className = '',
  children,
  strength = 0.3,
}: {
  href: string
  className?: string
  children: ReactNode
  strength?: number
}) {
  const ref = useRef<HTMLAnchorElement>(null)

  const onMove = (e: MouseEvent) => {
    const el = ref.current
    if (!el || !matchMedia('(pointer: fine)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * strength
    const y = (e.clientY - (r.top + r.height / 2)) * strength
    el.style.transform = `translate(${x}px, ${y}px)`
  }
  const reset = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <a ref={ref} href={href} className={`magnetic ${className}`} onMouseMove={onMove} onMouseLeave={reset}>
      <span>{children}</span>
    </a>
  )
}
