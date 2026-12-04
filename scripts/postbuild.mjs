/* Runs after `ng build`. The Angular build prerenders "/", "/creator" and "/not-found".
   This script prepares the output for GitHub Pages:
   1. Moves creator/index.html to creator.html. GitHub Pages then serves /creator without a redirect to /creator/.
   2. Moves not-found/index.html to 404.html. GitHub Pages serves this page for unknown addresses.
   3. Writes robots.txt and sitemap.xml. The sitemap lastmod is the build date.
   4. Stops the build if a page does not have its main SEO tags. */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = join(ROOT, 'dist', 'portfolio', 'browser')
const SITE_ORIGIN = 'https://gayanipolireddy.com'
const BUILD_DATE = new Date().toISOString().slice(0, 10)

const PAGES = [
  { path: '/', file: 'index.html', heading: 'Hey, I', isIndexed: true },
  { path: '/creator', file: 'creator.html', heading: 'Gayani, on screen', isIndexed: true },
  { path: '/404', file: '404.html', heading: 'This page is not here.', isIndexed: false },
]

function movePage(fromFolder, toFile) {
  const source = join(OUTPUT, fromFolder, 'index.html')
  if (!existsSync(source)) {
    throw new Error(`Prerendered page not found: ${fromFolder}/index.html`)
  }
  renameSync(source, join(OUTPUT, toFile))
  rmSync(join(OUTPUT, fromFolder), { recursive: true, force: true })
}

function writeCrawlerFiles() {
  writeFileSync(join(OUTPUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`)
  const entry = (location, image) => `  <url>
    <loc>${location}</loc>
    <lastmod>${BUILD_DATE}</lastmod>${image ? `
    <image:image>
      <image:loc>${image}</image:loc>
    </image:image>` : ''}
  </url>`
  writeFileSync(join(OUTPUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
  entry(`${SITE_ORIGIN}/`, `${SITE_ORIGIN}/assets/images/portrait.jpeg`),
  entry(`${SITE_ORIGIN}/creator`, `${SITE_ORIGIN}/assets/images/gayani_creator.jpg`),
  entry(`${SITE_ORIGIN}/assets/resume/Gayani_Polireddy_Resume.pdf`),
].join('\n')}
</urlset>
`)
}

function checkPage(page) {
  const html = readFileSync(join(OUTPUT, page.file), 'utf8')
  const problems = []
  const headingCount = (html.match(/<h1[\s>]/g) ?? []).length
  if (headingCount !== 1 || !html.includes(page.heading)) problems.push(`h1 (${headingCount})`)
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push('title')
  if (page.isIndexed) {
    const canonical = `${SITE_ORIGIN}${page.path}`
    if (!html.includes(`rel="canonical" href="${canonical}"`)) problems.push('canonical')
    if (!html.includes(`property="og:url" content="${canonical}"`)) problems.push('og:url')
    if (!html.includes('name="description"')) problems.push('description')
    if (!html.includes('application/ld+json')) problems.push('JSON-LD')
  } else if (!html.includes('name="robots" content="noindex"')) {
    problems.push('noindex')
  }
  if (problems.length) {
    throw new Error(`SEO check failed for ${page.file}: ${problems.join(', ')}`)
  }
  console.log(`  checked ${page.file.padEnd(12)} ${(html.length / 1024).toFixed(0)} KB`)
}

function main() {
  mkdirSync(OUTPUT, { recursive: true })
  movePage('creator', 'creator.html')
  movePage('not-found', '404.html')
  rmSync(join(OUTPUT, 'index.csr.html'), { force: true })
  writeCrawlerFiles()
  console.log(`postbuild: wrote creator.html, 404.html, robots.txt and sitemap.xml (lastmod ${BUILD_DATE})`)
  PAGES.forEach(checkPage)
}

try {
  main()
} catch (error) {
  console.error('postbuild failed:', error.message)
  process.exit(1)
}
