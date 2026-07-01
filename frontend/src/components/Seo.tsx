import { Helmet } from 'react-helmet-async'
import { useStore } from '../store'

// Drives per-language document metadata, Open Graph / Twitter cards and JSON-LD.
export default function Seo() {
  const { content, lang, tr } = useStore()
  const { seo } = content
  const url = seo.siteUrl.replace(/\/$/, '')
  const ogImage = seo.ogImage.startsWith('http') ? seo.ogImage : url + seo.ogImage
  const logoUrl = seo.logo?.startsWith('http') ? seo.logo : url + (seo.logo || '/images/lume-logo.jpeg')
  const title = tr(seo.title)
  const description = tr(seo.description)

  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: seo.brand,
    alternateName: 'LUME Asset Stewardship Platform',
    url: url + '/',
    logo: logoUrl,
    slogan: 'Where Assets Become Legacy',
    description,
    sameAs: [content.footer.linkedin].filter(Boolean),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'private consultation',
      email: content.contact.email,
      telephone: content.contact.phone,
      availableLanguage: ['Vietnamese', 'English'],
    },
  }

  return (
    <Helmet>
      <html lang={lang} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={tr(seo.keywords)} />
      <link rel="canonical" href={url + '/'} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={seo.brand} />
      <meta property="og:locale" content={lang === 'vi' ? 'vi_VN' : 'en_US'} />
      <meta property="og:locale:alternate" content={lang === 'vi' ? 'en_US' : 'vi_VN'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url + '/'} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      <script type="application/ld+json">{JSON.stringify(orgLd)}</script>
    </Helmet>
  )
}
