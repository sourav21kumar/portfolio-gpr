/* Runs after `webpack --mode production`:
   1. Pre-renders "/" and "/creator" in headless Chrome so crawlers and link previews
      get the final <head> tags (from src/data/seo.json) and the page content without JS.
      Output: dist/index.html and dist/creator.html (GitHub Pages serves /creator from creator.html).
   2. Writes dist/robots.txt and dist/sitemap.xml (lastmod = build date). */
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { extname, join, dirname, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launchChrome, findChrome } from './lib/chrome.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SEO = JSON.parse(readFileSync(join(ROOT, 'src/data/seo.json'), 'utf8'))
const ORIGIN = SEO.site.origin
const BUILD_DATE = new Date().toISOString().slice(0, 10)   // YYYY-MM-DD

const ROUTES = [
  { mode: 'dev',     path: '/',        out: 'index.html',   h1: "Hey, I'm" },
  { mode: 'creator', path: '/creator', out: 'creator.html', h1: 'Gayani, on screen' },
]
const SETTLE_MS = 2500   // let fonts, layout and stems settle before the snapshot

/* ── robots.txt + sitemap.xml ─────────────────────────────────────── */
function writeCrawlerFiles() {
  writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)
  const url = (loc, image) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${BUILD_DATE}</lastmod>${image ? `
    <image:image>
      <image:loc>${image}</image:loc>
    </image:image>` : ''}
  </url>`
  writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
  url(`${ORIGIN}/`, `${ORIGIN}/assets/images/portrait.jpeg`),
  url(`${ORIGIN}/creator`, `${ORIGIN}/assets/images/gayani_creator.jpg`),
  url(`${ORIGIN}/assets/resume/Gayani_Polireddy_Resume.pdf`),
].join('\n')}
</urlset>
`)
}

/* ── Static server for dist/ (SPA fallback only for the app routes) ── */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.pdf': 'application/pdf',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json' }

function serveDist(template) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (ROUTES.some(r => r.path === path)) {
      res.writeHead(200, { 'content-type': 'text/html' }); res.end(template); return
    }
    const file = normalize(join(DIST, path))
    if (!file.startsWith(DIST) || !existsSync(file)) { res.writeHead(404); res.end(); return }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
    res.end(readFileSync(file))
  })
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)))
}

/* In-page snapshot: clean up live-only state, keep CSS, serialise the document */
const SNAPSHOT = `(() => {
  document.querySelectorAll('iframe[src]').forEach(f => f.removeAttribute('src'))   // embeds stay lazy
  document.querySelectorAll('.tt-ring').forEach(el => el.remove())
  // Runtime-generated textures/masks (grain, stem mask) are huge data URLs; the app rebuilds them on boot
  document.querySelectorAll('[style*="data:image"]').forEach(el => {
    ['background-image', 'mask-image', '-webkit-mask-image'].forEach(p => el.style.removeProperty(p))
  })
  // Chrome serialises shorthands that use var() (e.g. background: linear-gradient(var(--x)…))
  // as empty longhands. Rebuild those declarations from the original React style props.
  const hyphen = k => k.startsWith('--') ? k : k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).replace(/^(webkit|moz|ms)-/, '-$1-')
  document.querySelectorAll('[style]').forEach(el => {
    const css = el.getAttribute('style')
    if (!/:\\s*;/.test(css)) return
    const key = Object.keys(el).find(k => k.startsWith('__reactProps$'))
    const props = key && el[key].style
    if (!props) return
    const shorthands = Object.entries(props)
      .filter(([, v]) => typeof v === 'string' && v.includes('var('))
      .map(([k, v]) => hyphen(k) + ': ' + v)
    const rest = css.split(';').map(d => d.trim()).filter(d => d && !/:\\s*$/.test(d))
    el.setAttribute('style', [...shorthands, ...rest].join('; ') + ';')
  })
  // Show the visitor's saved theme before the app boots (the snapshot is rendered dark).
  // Runs in <head>; applies the theme as soon as the app container is parsed, before first paint.
  const fix = document.createElement('script')
  fix.textContent = "(function(){try{var t=localStorage.getItem('portfolio-theme');if(t!=='light')return;" +
    "var o=new MutationObserver(function(){var a=document.querySelector('#root>[data-theme]');if(a){a.setAttribute('data-theme',t);o.disconnect()}});" +
    "o.observe(document.documentElement,{childList:true,subtree:true})}catch(e){}})()"
  document.head.prepend(fix)
  return '<!DOCTYPE html>\\n' + document.documentElement.outerHTML
})()`

async function prerender() {
  const template = readFileSync(join(DIST, 'index.html'), 'utf8')
  const server = await serveDist(template)
  const base = `http://127.0.0.1:${server.address().port}`
  const chrome = await launchChrome()
  const { send, evaluate, sleep } = chrome
  try {
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
    // Reduced motion = every element in its final, visible state
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

    for (const route of ROUTES) {
      await send('Page.navigate', { url: base + route.path })
      await sleep(500)
      await evaluate('document.fonts.ready.then(() => true)')
      await sleep(SETTLE_MS)
      const html = await evaluate(SNAPSHOT)
      check(route, html, chrome.errors)
      writeFileSync(join(DIST, route.out), html)
      console.log(`  prerendered ${route.path.padEnd(9)} → dist/${route.out}  (${(html.length / 1024).toFixed(0)} KB)`)
    }
  } finally {
    chrome.close()
    server.close()
  }
}

/* Fail the build if a page is missing its key tags */
function check(route, html, errors) {
  const seo = SEO.routes[route.mode]
  const canonical = `${ORIGIN}${seo.path}`
  const problems = []
  if (!html.includes(`<title>${seo.title.replace(/&/g, '&amp;')}</title>`)) problems.push('title')
  if (!html.includes(`rel="canonical" href="${canonical}"`)) problems.push('canonical')
  if (!html.includes(`property="og:url" content="${canonical}"`)) problems.push('og:url')
  if (!html.includes('application/ld+json')) problems.push('JSON-LD')
  const h1s = html.match(/<h1[\s>]/g) || []
  if (h1s.length !== 1 || !html.includes(route.h1.replace("'", '&#39;')) && !html.includes(route.h1)) problems.push(`h1 (${h1s.length})`)
  if (errors.length) problems.push(`page errors: ${errors.join(' | ').slice(0, 300)}`)
  if (problems.length) throw new Error(`Pre-render check failed for ${route.path}: ${problems.join(', ')}`)
}

async function main() {
  writeCrawlerFiles()
  console.log('postbuild: wrote robots.txt + sitemap.xml (lastmod ' + BUILD_DATE + ')')
  if (!findChrome()) {
    console.error('postbuild: Chrome not found, so pages were NOT pre-rendered. Set CHROME_PATH and rebuild before deploying.')
    process.exit(1)
  }
  await prerender()
}

main().catch(err => { console.error('postbuild failed:', err.message); process.exit(1) })
