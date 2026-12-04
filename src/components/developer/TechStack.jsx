import RevealWrapper from '../shared/RevealWrapper.jsx'
import { techIcons } from '../../data/techIcons.js'

/* ─── Scoped styles ──────────────────────────────────────────────── */
const TECH_CSS = `
.ts {
  --ts-icon:   #b9b1b7;
  --ts-label:  rgba(255,255,255,.6);
  --ts-chip-text: rgba(255,255,255,.82);
  --ts-chip-bg: rgba(255,255,255,.035);
  --ts-chip-bg-hover: rgba(255,255,255,.07);
  --ts-chip-border: rgba(255,255,255,.12);
  --ts-chip-border-hover: rgba(255,255,255,.26);
  --ts-divider: rgba(255,255,255,.07);
  position: relative; z-index: 2;
  max-width: 1100px; margin: 0 auto;
  padding: 80px clamp(16px, 6vw, 90px) 96px;
}
[data-theme="light"] .ts {
  --ts-icon:   rgba(17,17,17,.45);
  --ts-label:  rgba(17,17,17,.6);
  --ts-chip-text: rgba(17,17,17,.82);
  --ts-chip-bg: rgba(17,17,17,.025);
  --ts-chip-bg-hover: rgba(17,17,17,.05);
  --ts-chip-border: rgba(17,17,17,.12);
  --ts-chip-border-hover: rgba(17,17,17,.26);
  --ts-divider: rgba(17,17,17,.08);
}
.ts ul { list-style: none; margin: 0; padding: 0; }

.ts-rows { max-width: 960px; margin: 0 auto; }
.ts-row {
  display: grid; grid-template-columns: 170px minmax(0, 1fr); align-items: start; column-gap: 16px;
  padding: 14px 0; border-bottom: 1px solid var(--ts-divider);
}
.ts-row:last-child { border-bottom: 0; }
.ts-label {
  font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 2px;
  text-transform: uppercase; color: var(--ts-label); padding-top: 11px; margin: 0;
}
.ts-chips { display: flex; flex-wrap: wrap; gap: 8px; }

.ts-chip {
  display: inline-flex; align-items: center; gap: 9px; padding: 8px 13px; border-radius: 10px;
  background: var(--ts-chip-bg); border: 1px solid var(--ts-chip-border);
  font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 500; letter-spacing: .01em;
  color: var(--ts-chip-text); white-space: nowrap;
  transition: transform .2s ease, border-color .2s ease, background-color .2s ease;
}
.ts-icon { width: 18px; height: 18px; flex-shrink: 0; color: var(--ts-icon); transition: color .2s ease; }
.ts-icon--dot { width: 12px; height: 12px; margin: 0 3px; }

.ts-chip:hover {
  transform: translateY(-2px);
  background: var(--ts-chip-bg-hover); border-color: var(--ts-chip-border-hover);
}
.ts-chip:hover .ts-icon { color: var(--brand); }


@media (max-width: 639px) {
  .ts { padding-left: 16px; padding-right: 16px; }
  .ts-row { grid-template-columns: minmax(0, 1fr); row-gap: 10px; }
  .ts-label { padding-top: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .ts-chip { transition: border-color .2s ease, background-color .2s ease; }
  .ts-chip:hover { transform: none; }
}
`

/* ─── Chip ───────────────────────────────────────────────────────── */
function TechChip({ item }) {
  const isDot = item.icon === 'dot'
  return (
    <li
      className="ts-chip"
      style={{ '--brand': item.color }}
    >
      <svg
        className={`ts-icon${isDot ? ' ts-icon--dot' : ''}`}
        viewBox={isDot ? '8 8 8 8' : '0 0 24 24'}
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d={techIcons[item.icon]} />
      </svg>
      {item.name}
    </li>
  )
}

/* ─── Section ────────────────────────────────────────────────────── */
export default function TechStack({ categories }) {
  return (
    <section className="ts" aria-labelledby="ts-heading">
      <style>{TECH_CSS}</style>

      {/* Section header */}
      <RevealWrapper style={{ marginBottom: 48, textAlign: 'center' }} data-stem-avoid="text">
        <div
          style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: 11, letterSpacing: '3px',
            textTransform: 'uppercase',
            color: 'var(--accent2)', marginBottom: 16,
          }}
        >
          Engineering
        </div>
        <h2
          id="ts-heading"
          style={{
            fontFamily: "'Cormorant Garamond',serif",
            fontWeight: 500,
            fontSize: 'clamp(36px,5.2vw,62px)',
            lineHeight: 1.02, margin: '0 0 18px',
            letterSpacing: '-.5px', color: 'var(--text)',
          }}
        >
          Tech stack
        </h2>
        <p
          style={{
            fontFamily: "'Cormorant Garamond',serif",
            fontStyle: 'italic',
            fontSize: 'clamp(17px,2vw,21px)',
            color: 'var(--text2)', margin: 0, lineHeight: 1.5,
          }}
        >
          The tools I've shipped real products with.
        </p>
      </RevealWrapper>

      {/* One compact row per category */}
      <div className="ts-rows" data-stem-avoid="box">
        {categories.map((category, index) => (
          <RevealWrapper
            key={category.id}
            className="ts-row"
            from="translateY(14px)"
            delay={index * 70}
          >
            <h3 className="ts-label" id={`ts-cat-${category.id}`}>{category.label}</h3>
            <ul className="ts-chips" aria-labelledby={`ts-cat-${category.id}`}>
              {category.items.map(item => <TechChip key={item.name} item={item} />)}
            </ul>
          </RevealWrapper>
        ))}
      </div>
    </section>
  )
}
