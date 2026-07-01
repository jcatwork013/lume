// LUME word-mark, treated as a luxury brand mark (used in the footer).
export default function Logo({ className = '', href = '#hero' }: { className?: string; href?: string }) {
  return (
    <a href={href} className={`logo ${className}`} aria-label="LUME">
      <span className="logo-mark">
        LUME<span className="dot">.</span>
      </span>
    </a>
  )
}
