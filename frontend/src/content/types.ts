// Bilingual content model. Every editable string is an `L` (Vietnamese + English).
// This shape is the single source of truth shared by the public site and the admin CMS.

export type Lang = 'vi' | 'en'

/** A localized string. */
export interface L {
  vi: string
  en: string
}

export interface NavLink {
  label: L
  href: string
}

export interface Category {
  name: L
  desc: L
  image: string
}

export interface Service {
  num: string
  name: L
  tagline: L
  desc: L
}

export interface Step {
  num: string
  title: L
  desc: L
}

export interface Pillar {
  num: string
  title: L
  desc: L
}

export interface CaseStudy {
  type: L
  location: L
  occBefore: number
  occAfter: number
  revenueGrowth: number
  image: string
}

export interface Principle {
  num: string
  title: L
  desc: L
}

/** A headline statistic — big value + caption (hero card & stats strip). */
export interface Stat {
  value: L
  label: L
}

/** A client testimonial card. */
export interface Testimonial {
  rating: number
  quote: L
  initials: string
  name: string
  role: L
}

/** A heading + paragraphs block used by the long-form legal pages. */
export interface LegalSection {
  num: string
  heading: L
  body: L[]
}

/** A full-length, routed legal/policy page (Governance, Private Enquiry). */
export interface LegalPage {
  eyebrow: L
  title: L
  updated: L
  intro: L[]
  sections: LegalSection[]
  closing: L
}

export interface SiteContent {
  seo: {
    siteUrl: string
    brand: string
    /** Brand logo shown in the navbar, footer, hero and admin. Editable in the CMS. */
    logo: string
    title: L
    description: L
    keywords: L
    ogImage: string
  }
  nav: NavLink[]
  hero: {
    eyebrow: L
    /** Headline rendered on three lines: headline · headlineEm (gold italic) · headlineEnd. */
    headline: L
    headlineEm: L
    headlineEnd: L
    sub: L
    ctaPrimary: L
    ctaSecondary: L
    scrollLabel: L
    /** Floating glass results card. */
    statsCaption: L
    statsBadge: L
    stats: Stat[]
    backgroundImage: string
  }
  /** Scrolling brand marquee between hero and services (English service terms). */
  marquee: string[]
  philosophy: {
    eyebrow: L
    /** Headline on three lines: headline · headlineEm (gold italic) · headlineEnd. */
    headline: L
    headlineEm: L
    headlineEnd: L
    intro: L
    /** Large monogram letter in the editorial frame. */
    monogram: string
    badgeNum: L
    badgeLabel: L
    principles: Principle[]
    image: string
  }
  stats: {
    eyebrow: L
    headline: L
    headlineEm: L
    headlineEnd: L
    items: Stat[]
  }
  testimonials: {
    eyebrow: L
    headline: L
    headlineEm: L
    headlineEnd: L
    items: Testimonial[]
  }
  whoWeAre: {
    eyebrow: L
    headline: L
    lead: L
    categories: Category[]
  }
  services: {
    eyebrow: L
    headline: L
    lead: L
    more: L
    items: Service[]
  }
  method: {
    eyebrow: L
    headline: L
    steps: Step[]
  }
  value: {
    eyebrow: L
    headline: L
    pillars: Pillar[]
  }
  portfolio: {
    eyebrow: L
    headline: L
    lead: L
    occBeforeLabel: L
    occAfterLabel: L
    revenueLabel: L
    cases: CaseStudy[]
  }
  governance: {
    eyebrow: L
    headline: L
    principles: Principle[]
  }
  governancePrinciples: LegalPage
  privateEnquiry: LegalPage
  founder: {
    eyebrow: L
    lines: L[]
    signature: string
    role: L
  }
  contact: {
    eyebrow: L
    headline: L
    body: L[]
    quote: L
    phone: string
    email: string
    address: L
    assetTypes: L[]
    labels: {
      name: L
      namePlaceholder: L
      phone: L
      phonePlaceholder: L
      email: L
      emailPlaceholder: L
      assetType: L
      assetTypePlaceholder: L
      message: L
      messagePlaceholder: L
      submit: L
      sending: L
      note: L
    }
    success: {
      title: L
      body: L
    }
  }
  footer: {
    tagline: L
    navTitle: L
    contactTitle: L
    addressLines: L[]
    hotline: string
    email: string
    linkedin: string
    copyright: L
  }
}
