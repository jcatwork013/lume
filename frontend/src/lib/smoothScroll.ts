import Lenis from 'lenis'

// Singleton smooth-scroll engine for that buttery, premium feel.
// Disabled when the user prefers reduced motion. Anchor clicks are intercepted
// so in-page navigation eases smoothly to the target.
let lenis: Lenis | null = null

export function getLenis(): Lenis | null {
  return lenis
}

export function initSmoothScroll(): () => void {
  const reduce =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return () => {}

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.6,
  })

  let raf = 0
  const loop = (time: number) => {
    lenis?.raf(time)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    const link = target.closest('a[href^="#"]') as HTMLAnchorElement | null
    if (!link) return
    const id = link.getAttribute('href')
    if (!id || id === '#') return
    const el = document.querySelector(id)
    if (!el) return
    e.preventDefault()
    lenis?.scrollTo(el as HTMLElement, { offset: -10 })
  }
  document.addEventListener('click', onClick)

  return () => {
    cancelAnimationFrame(raf)
    document.removeEventListener('click', onClick)
    lenis?.destroy()
    lenis = null
  }
}

export function stopScroll() {
  lenis?.stop()
}
export function startScroll() {
  lenis?.start()
}
