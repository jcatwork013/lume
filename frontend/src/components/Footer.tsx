import Logo from './Logo'
import { useStore } from '../store'

export default function Footer() {
  const { content, tr } = useStore()
  const f = content.footer

  // Keep the copyright year current automatically: swap any stored 4-digit year
  // (e.g. "© 2025 …") for the live year so it never goes stale.
  const copyright = tr(f.copyright).replace(/\b(?:19|20)\d{2}\b/, String(new Date().getFullYear()))

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <div className="tagline">{tr(f.tagline)}</div>
          </div>

          <div className="footer-col">
            <h4>{tr(f.navTitle)}</h4>
            {content.nav.map((l) => (
              <a key={l.href} href={l.href}>
                {tr(l.label)}
              </a>
            ))}
          </div>

          <div className="footer-col">
            <h4>{tr(f.contactTitle)}</h4>
            {f.addressLines.map((line, i) => (
              <p key={i}>{tr(line)}</p>
            ))}
            <a href={`tel:${f.hotline.replace(/\s/g, '')}`}>{f.hotline}</a>
            <a href={`mailto:${f.email}`}>{f.email}</a>
            <a href={f.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>{copyright}</p>
          <div className="legal">
            <a href="/governance-principles">{tr(content.governancePrinciples.eyebrow)}</a>
            <a href="/private-enquiry">{tr(content.privateEnquiry.eyebrow)}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
