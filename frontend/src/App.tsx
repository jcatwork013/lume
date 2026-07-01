import { useEffect } from 'react'
import Seo from './components/Seo'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Philosophy from './components/Philosophy'
import Services from './components/Services'
import Stats from './components/Stats'
import Testimonials from './components/Testimonials'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import ScrollProgress from './components/ScrollProgress'
import BackToTop from './components/BackToTop'
import AdminApp from './admin/AdminApp'
import LegalPage from './components/LegalPage'
import { initSmoothScroll } from './lib/smoothScroll'

function PublicSite() {
  useEffect(() => initSmoothScroll(), [])
  return (
    <>
      <Seo />
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Stats />
        <Philosophy />
        <Testimonials />
        <FinalCTA />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

export default function App() {
  // Lightweight path-based routing (no router dependency).
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : ''
  if (path.startsWith('/admin')) return <AdminApp />
  if (path === '/governance-principles') return <LegalPage pageKey="governancePrinciples" />
  if (path === '/private-enquiry') return <LegalPage pageKey="privateEnquiry" />
  return <PublicSite />
}
