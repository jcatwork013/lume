import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import Navbar from './Navbar'
import Footer from './Footer'
import BackToTop from './BackToTop'
import ScrollProgress from './ScrollProgress'
import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import type { LegalPage as LegalPageData } from '../content/types'

// A long-form, routed legal/policy page (Governance Principles, Private Enquiry).
// Reads its content from the store so everything stays editable in the CMS.
export default function LegalPage({ pageKey }: { pageKey: 'governancePrinciples' | 'privateEnquiry' }) {
  const { content, tr } = useStore()
  const page = content[pageKey] as LegalPageData
  const ref = useReveal<HTMLDivElement>()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const title = `${tr(page.title)} · ${content.seo.brand}`

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={tr(page.intro?.[0])} />
        <meta name="robots" content="index, follow" />
      </Helmet>
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <Navbar />

      <main className="legal-page">
        <header className="legal-hero">
          <div className="container">
            <span className="eyebrow">{tr(page.eyebrow)}</span>
            <h1>{tr(page.title)}</h1>
            <p className="legal-updated">{tr(page.updated)}</p>
          </div>
        </header>

        <div className="container legal-body" ref={ref}>
          <div className="legal-intro reveal">
            {page.intro?.map((p, i) => (
              <p key={i}>{tr(p)}</p>
            ))}
          </div>

          <ol className="legal-sections">
            {page.sections?.map((s, i) => (
              <li className="legal-section reveal" key={s.num} style={{ ['--rd' as string]: i * 60 }}>
                <div className="legal-section-num">{s.num}</div>
                <div className="legal-section-content">
                  <h2>{tr(s.heading)}</h2>
                  {s.body?.map((b, j) => (
                    <p key={j}>{tr(b)}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          {page.closing && <p className="legal-closing reveal">{tr(page.closing)}</p>}

          <div className="legal-back reveal">
            <a href="/" className="btn btn-ghost">
              {content.seo.brand} — {tr({ vi: 'Về trang chủ', en: 'Back to home' })}
            </a>
          </div>
        </div>
      </main>

      <Footer />
      <BackToTop />
    </>
  )
}
