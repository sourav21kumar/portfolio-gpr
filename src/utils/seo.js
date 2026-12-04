/* Per-route <head> tags. The build script (scripts/postbuild.mjs) writes the same
   tags into the pre-rendered HTML; this keeps them in sync during client-side navigation.
   All values live in data/seo.json. */
import seo from '../data/seo.json'

export const ROUTE_PATHS = { dev: '/', creator: '/creator' }

export function modeFromPath(pathname) {
  return pathname.replace(/\/+$/, '') === ROUTE_PATHS.creator ? 'creator' : 'dev'
}

/* Build date is baked in at build time (webpack DefinePlugin) */
const BUILD_DATE = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : new Date().toISOString()

export function buildJsonLd(mode, buildDate = BUILD_DATE) {
  const { origin } = seo.site
  const route = seo.routes[mode]
  const url = `${origin}${route.path}`
  const profile = {
    '@type': 'ProfilePage',
    '@id': `${url}#profile`,
    url,
    name: route.title,
    isPartOf: { '@id': `${origin}/#website` },
    mainEntity: { '@id': `${origin}/#person` },
    ...(route.about ? { about: route.about } : {}),
    dateModified: buildDate,
  }
  return { '@context': 'https://schema.org', '@graph': [seo.jsonLd.website, seo.jsonLd.person, profile] }
}

/* [selector, create attributes, value attribute] */
function routeTags(mode) {
  const { origin, siteName, locale } = seo.site
  const r = seo.routes[mode]
  const url = `${origin}${r.path}`
  const image = `${origin}${r.image}`
  return [
    ['link[rel="canonical"]', { rel: 'canonical' }, 'href', url],
    ['meta[name="description"]', { name: 'description' }, 'content', r.description],
    ['meta[property="og:type"]', { property: 'og:type' }, 'content', 'profile'],
    ['meta[property="og:url"]', { property: 'og:url' }, 'content', url],
    ['meta[property="og:site_name"]', { property: 'og:site_name' }, 'content', siteName],
    ['meta[property="og:locale"]', { property: 'og:locale' }, 'content', locale],
    ['meta[property="og:title"]', { property: 'og:title' }, 'content', r.title],
    ['meta[property="og:description"]', { property: 'og:description' }, 'content', r.description],
    ['meta[property="og:image"]', { property: 'og:image' }, 'content', image],
    ['meta[property="og:image:width"]', { property: 'og:image:width' }, 'content', '1200'],
    ['meta[property="og:image:height"]', { property: 'og:image:height' }, 'content', '630'],
    ['meta[property="og:image:alt"]', { property: 'og:image:alt' }, 'content', r.imageAlt],
    ['meta[property="profile:first_name"]', { property: 'profile:first_name' }, 'content', 'Gayani'],
    ['meta[property="profile:last_name"]', { property: 'profile:last_name' }, 'content', 'Polireddy'],
    ['meta[name="twitter:card"]', { name: 'twitter:card' }, 'content', 'summary_large_image'],
    ['meta[name="twitter:title"]', { name: 'twitter:title' }, 'content', r.title],
    ['meta[name="twitter:description"]', { name: 'twitter:description' }, 'content', r.description],
    ['meta[name="twitter:image"]', { name: 'twitter:image' }, 'content', image],
    ['meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, 'content', r.imageAlt],
  ]
}

/* Update document head for a mode (client-side navigation) */
export function applySeo(mode) {
  const head = document.head
  document.title = seo.routes[mode].title
  for (const [selector, attrs, key, value] of routeTags(mode)) {
    let el = head.querySelector(selector)
    if (!el) {
      el = document.createElement(selector.startsWith('link') ? 'link' : 'meta')
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
      head.appendChild(el)
    }
    el.setAttribute(key, value)
  }
  let ld = head.querySelector('script[type="application/ld+json"]')
  const existingDate = (() => {
    try { return JSON.parse(ld.textContent)['@graph'].find(n => n['@type'] === 'ProfilePage').dateModified } catch (_) { return undefined }
  })()
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; head.appendChild(ld) }
  ld.textContent = JSON.stringify(buildJsonLd(mode, existingDate))
}
