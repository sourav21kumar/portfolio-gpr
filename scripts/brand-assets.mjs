/* Generates favicons, web-app icons and Open Graph images from the lotus logo.
   Run once when the branding changes:  node scripts/brand-assets.mjs
   Output goes to public/ (committed) and the Angular build copies it to the output. */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { launchChrome } from './lib/chrome.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const IMAGES = join(PUBLIC, 'assets', 'images')

/* ── Lotus mark (same geometry as src/app/shared/lotus-icon) ── */
const LOTUS = {
  petal:  '#d877a8',
  center: '#eea6c9',
  water:  '#4e8a66',
  soft:   '#fff7fb',   // soft white circle / tile behind PNG icons
}
const PETAL = 'M12 17 C9 14 9.5 9 12 6 C14.5 9 15 14 12 17Z'
const PETAL_CENTER = 'M12 17 C9.6 14 10 9.5 12 5 C14 9.5 14.4 14 12 17Z'
const WATER = 'M4.5 19.5 Q8 18.2 12 19.5 T19.5 19.5'

function lotusSvg({ petal = LOTUS.petal, center = LOTUS.center, water = LOTUS.water, size, extra = '' } = {}) {
  const petals = [-62, 62, -30, 30]
    .map(a => `<path transform="rotate(${a} 12 17)" d="${PETAL}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${size ? ` width="${size}" height="${size}"` : ''}${extra}>` +
    `<g fill="${petal}">${petals}</g><path fill="${center}" d="${PETAL_CENTER}"/>` +
    `<path fill="none" stroke="${water}" stroke-width="1.4" stroke-linecap="round" d="${WATER}"/></svg>`
}

/* Icon tile: background = 'circle' (soft circle, transparent corners) or 'solid' */
function iconHtml(size, { background, padding }) {
  const inner = size - padding * 2
  const bg = background === 'solid'
    ? `background:${LOTUS.soft};`
    : `background:radial-gradient(circle closest-side, ${LOTUS.soft} 98%, transparent 100%);`
  return `<html><body style="margin:0;background:transparent">
    <div style="width:${size}px;height:${size}px;${bg}display:grid;place-items:center">
      ${lotusSvg({ size: inner, extra: ` style="display:block;transform:translateY(-${Math.round(inner * 0.04)}px)"` })}
    </div></body></html>`
}

const dataUrl = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`
const FONTS = `<meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=JetBrains+Mono:wght@400;500&family=Sora:wght@300;400&display=swap" rel="stylesheet">`

/* ── Open Graph: Developer (dark) ─────────────────────────────────── */
function ogDeveloperHtml() {
  return `<html><head>${FONTS}</head><body style="margin:0">
  <div style="position:relative;width:1200px;height:630px;overflow:hidden;font-family:'Sora',sans-serif;
    background:radial-gradient(70% 90% at 30% 20%, #2a2229 0%, #171416 55%, #0f0d0f 100%);color:#f4eef2">
    <div style="position:absolute;right:-60px;top:-80px;width:620px;height:620px;border-radius:50%;
      background:radial-gradient(circle, rgba(242,184,214,.20), transparent 65%)"></div>
    <div style="position:absolute;left:84px;top:120px;width:640px">
      ${lotusSvg({ petal: '#f2b8d6', center: '#f8d6e8', water: '#8fd1a8', size: 72, extra: ' style="display:block;filter:drop-shadow(0 0 12px rgba(242,184,214,.55))"' })}
      <div style="font-family:'Cormorant Garamond',serif;font-size:84px;line-height:1;margin-top:26px;white-space:nowrap">
        <span style="font-weight:600">Gayani</span> <span style="font-style:italic;font-weight:500;color:#f2b8d6">Polireddy</span>
      </div>
      <div style="font-size:30px;font-weight:300;margin-top:22px;color:rgba(244,238,242,.82)">Full-Stack Software Engineer</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:20px;margin-top:18px;color:#8fd1a8">Java · Spring Boot · Angular · AWS</div>
    </div>
    <div style="position:absolute;right:110px;top:145px;width:340px;height:340px;border-radius:50%;padding:6px;
      background:conic-gradient(from 210deg,#ffffff,#ffe1ec,#ffc6db,#ffffff,#ffd9e6,#ffffff);box-shadow:0 0 70px rgba(255,214,236,.35)">
      <img src="${dataUrl(join(IMAGES, 'portrait.jpeg'), 'image/jpeg')}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:62% 26%;border:4px solid #141314;box-sizing:border-box">
    </div>
    <div style="position:absolute;left:84px;bottom:52px;font-family:'JetBrains Mono',monospace;font-size:20px;color:rgba(244,238,242,.6)">gayanipolireddy.com</div>
  </div></body></html>`
}

/* ── Open Graph: Creator (moonlit dark) ───────────────────────────── */
function ogCreatorHtml() {
  return `<html><head>${FONTS}</head><body style="margin:0">
  <div style="position:relative;width:1200px;height:630px;overflow:hidden;font-family:'Sora',sans-serif;color:#f6f2fa;
    background:radial-gradient(1000px 520px at 50% -10%, rgba(255,255,255,.12), transparent 60%),
      radial-gradient(700px 500px at 88% 40%, rgba(190,170,255,.10), transparent 60%),
      radial-gradient(700px 500px at 8% 70%, rgba(255,200,230,.07), transparent 60%),
      linear-gradient(180deg,#13101f 0%,#0f0d18 50%,#0c0b14 100%)">
    ${Array.from({ length: 46 }, (_, i) => {
      const rnd = k => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
      const x = Math.round(rnd(1) * 1200), y = Math.round(rnd(2) * 630), r = 0.8 + rnd(3) * 1.8
      return `<span style="position:absolute;left:${x}px;top:${y}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff;opacity:${(0.25 + rnd(4) * 0.6).toFixed(2)};box-shadow:0 0 ${r * 4}px rgba(255,255,255,.7)"></span>`
    }).join('')}
    <div style="position:absolute;left:90px;top:150px;width:720px">
      ${lotusSvg({ petal: '#ffffff', center: '#f6e3f0', water: '#cfd8ff', size: 64, extra: ' style="display:block;filter:drop-shadow(0 0 14px rgba(255,255,255,.7))"' })}
      <div style="font-family:'Cormorant Garamond',serif;font-weight:600;font-size:88px;line-height:1.05;margin-top:22px;white-space:nowrap;
        background:linear-gradient(90deg,#ffffff,#f6d7ea,#d9ccff);-webkit-background-clip:text;background-clip:text;color:transparent">Gayani, on screen</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:26px;margin-top:20px;color:#f4d9ec">@just.gayani_</div>
    </div>
    <div style="position:absolute;right:120px;top:155px;width:300px;height:300px;border-radius:50%;padding:6px;
      background:conic-gradient(#ffffff,#f6d7ea,#d9ccff,#ffffff);box-shadow:0 0 70px rgba(255,255,255,.4)">
      <img src="${dataUrl(join(IMAGES, 'gayani_creator.jpg'), 'image/jpeg')}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center top;border:4px solid #0f0d18;box-sizing:border-box">
    </div>
    <div style="position:absolute;left:90px;bottom:52px;font-family:'JetBrains Mono',monospace;font-size:20px;color:rgba(246,242,250,.6)">gayanipolireddy.com/creator</div>
  </div></body></html>`
}

/* ICO container holding a single PNG image */
function pngToIco(png, size) {
  const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry.writeUInt8(size % 256, 0); entry.writeUInt8(size % 256, 1); entry.writeUInt8(0, 2); entry.writeUInt8(0, 3)
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6); entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12)
  return Buffer.concat([header, entry, png])
}

async function main() {
  const chrome = await launchChrome()
  const { send, sleep } = chrome
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })

  const render = async (html, w, h, wait = 500) => {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') })
    await sleep(wait)
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } })
    return Buffer.from(shot.result.data, 'base64')
  }

  writeFileSync(join(PUBLIC, 'favicon.svg'), lotusSvg() + '\n')
  writeFileSync(join(PUBLIC, 'favicon.ico'), pngToIco(await render(iconHtml(48, { background: 'circle', padding: 4 }), 48, 48), 48))
  writeFileSync(join(PUBLIC, 'favicon-96x96.png'), await render(iconHtml(96, { background: 'circle', padding: 8 }), 96, 96))
  writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), await render(iconHtml(180, { background: 'solid', padding: 20 }), 180, 180))
  /* maskable: keep the mark inside the central safe zone */
  writeFileSync(join(PUBLIC, 'web-app-manifest-192x192.png'), await render(iconHtml(192, { background: 'solid', padding: 38 }), 192, 192))
  writeFileSync(join(PUBLIC, 'web-app-manifest-512x512.png'), await render(iconHtml(512, { background: 'solid', padding: 102 }), 512, 512))

  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 20, g: 19, b: 20, a: 1 } })
  writeFileSync(join(IMAGES, 'og-image.png'), await render(ogDeveloperHtml(), 1200, 630, 2500))
  writeFileSync(join(IMAGES, 'og-image-creator.png'), await render(ogCreatorHtml(), 1200, 630, 2500))

  chrome.close()
  console.log('Brand assets written to public/')
}

main().catch(err => { console.error(err); process.exit(1) })
