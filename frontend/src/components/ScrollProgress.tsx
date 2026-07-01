import { useScrollProgress } from '../hooks/useScroll'

// Slim gold reading-progress bar fixed to the top of the viewport.
export default function ScrollProgress() {
  const progress = useScrollProgress()
  return (
    <div className="scroll-progress" aria-hidden="true">
      <div className="scroll-progress-bar" style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}
