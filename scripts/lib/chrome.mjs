/* Minimal headless Chrome driver over the DevTools protocol (no extra dependencies).
   Used by scripts/postbuild.mjs (pre-render) and scripts/brand-assets.mjs. */
import { spawn, execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CANDIDATES = [process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']

export function findChrome() {
  for (const bin of CANDIDATES.filter(Boolean)) {
    try { execSync(`command -v ${bin}`, { stdio: 'ignore' }); return bin } catch (_) { /* try next */ }
  }
  return null
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function launchChrome() {
  const bin = findChrome()
  if (!bin) throw new Error('Chrome not found (set CHROME_PATH)')
  const port = 9400 + Math.floor(Math.random() * 400)
  const profile = mkdtempSync(join(tmpdir(), 'gp-chrome-'))
  const proc = spawn(bin, [
    '--headless=new', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' })

  let targets = []
  for (let i = 0; i < 60 && !targets.length; i++) {
    try { targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(t => t.type === 'page') } catch (_) { /* starting */ }
    if (!targets.length) await sleep(200)
  }
  if (!targets.length) { proc.kill(); throw new Error('Chrome did not start') }

  const ws = new WebSocket(targets[0].webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  const errors = []
  ws.onmessage = e => {
    const m = JSON.parse(e.data)
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || 'exception')
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const evaluate = async expr => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
    if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description || 'evaluate failed')
    return res.result?.result?.value
  }
  await send('Page.enable'); await send('Runtime.enable')

  const close = () => { try { ws.close() } catch (_) {} proc.kill(); try { rmSync(profile, { recursive: true, force: true }) } catch (_) {} }
  return { send, evaluate, close, errors, sleep }
}
