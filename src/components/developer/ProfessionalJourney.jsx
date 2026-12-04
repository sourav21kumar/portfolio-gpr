import RevealWrapper from '../shared/RevealWrapper.jsx'
import { RESUME_URL, RESUME_FILENAME } from '../../utils/downloadResume.js'

/* ─── Date helpers ─────────────────────────────────────────────────
   Dates in data are 'YYYY-MM'. Durations count months inclusively
   (Aug 2023 → Feb 2024 = 7 mos), matching how LinkedIn reports them. */
function parseYearMonth(value) {
  if (!value) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1 }
  }
  const [year, month] = value.split('-').map(Number)
  return { year, month }
}

function formatMonthYear(value) {
  const { year, month } = parseYearMonth(value)
  const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'short' })
  return `${monthName} ${year}`
}

function formatDuration(startDate, endDate) {
  const start = parseYearMonth(startDate)
  const end   = parseYearMonth(endDate)
  const total = Math.max(1, (end.year - start.year) * 12 + (end.month - start.month) + 1)
  const years  = Math.floor(total / 12)
  const months = total % 12
  const parts = []
  if (years)  parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`)
  if (months) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`)
  return parts.join(' ')
}

/* '**text**' in bullet copy → highlighted <strong> */
function renderHighlighted(text) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  )
}

function BulletList({ bullets }) {
  return (
    <ul className="jrn-bullets">
      {bullets.map(bullet => (
        <li key={bullet}>
          <span className="jrn-dot" aria-hidden="true" />
          <span>{renderHighlighted(bullet)}</span>
        </li>
      ))}
    </ul>
  )
}

/* ─── Role card ───────────────────────────────────────────────────── */
function RoleCard({ role }) {
  const headingId = `jrn-role-${role.id}`
  const endLabel  = role.endDate ? formatMonthYear(role.endDate) : 'Present'

  return (
    <RevealWrapper
      as="article"
      from="translateY(24px)"
      className={`jrn-role${role.compact ? ' jrn-role--compact' : ''}`}
      data-jrn-role
      aria-labelledby={headingId}
    >
      <div className="jrn-card" data-stem-avoid="box">
        <header className="jrn-head">
          <div className="jrn-logo" style={{ background: role.logoBg ?? 'var(--glass-soft)' }}>
            <img src={role.logo} alt={`${role.organisation} logo`} width={72} height={42} loading="lazy" />
          </div>
          <div className="jrn-id">
            <h3 id={headingId} className="jrn-title">{role.role}</h3>
            <p className="jrn-org">{role.organisation} · {role.location}</p>
          </div>
          <div className="jrn-dates">
            <span className="jrn-period">
              <time dateTime={role.startDate}>{formatMonthYear(role.startDate)}</time>
              {' — '}
              {role.endDate ? <time dateTime={role.endDate}>{endLabel}</time> : endLabel}
            </span>
            <span className="jrn-pill">{formatDuration(role.startDate, role.endDate)}</span>
          </div>
        </header>

        {role.tagline && <p className="jrn-tagline">{role.tagline}</p>}

        {role.bulletGroups
          ? (
            <div className="jrn-groups">
              {role.bulletGroups.map(group => (
                <div key={group.label} className="jrn-group">
                  <h4 className="jrn-group-label">{group.label}</h4>
                  <BulletList bullets={group.bullets} />
                </div>
              ))}
            </div>
          )
          : <BulletList bullets={role.bullets} />}

        <ul className="jrn-chips" aria-label="Technologies">
          {role.chips.map(chip => <li key={chip} className="jrn-chip">{chip}</li>)}
        </ul>
      </div>
    </RevealWrapper>
  )
}

/* ─── Education card ─────────────────────────────────────────────── */
function EducationCard({ education }) {
  return (
    <RevealWrapper>
      <div className="jrn-card jrn-edu-card" data-stem-avoid="box">
        <h3 className="jrn-title jrn-edu-title">{education.degree}</h3>
        <p className="jrn-org">{education.institution} · {education.location}</p>
        <div className="jrn-dates jrn-edu-dates">
          <span className="jrn-period">{education.period}</span>
          <span className="jrn-pill">GPA · {education.gpa}</span>
        </div>
      </div>
    </RevealWrapper>
  )
}

/* ─── Section divider ────────────────────────────────────────────── */
function SectionDivider({ label }) {
  return (
    <div className="jrn-sec-divider">
      <div className="jrn-sec-line" style={{ background: 'linear-gradient(90deg, transparent, var(--border2))' }} />
      <span className="jrn-eyebrow" style={{ margin: 0 }}>{label}</span>
      <div className="jrn-sec-line" style={{ background: 'linear-gradient(90deg, var(--border2), transparent)' }} />
    </div>
  )
}

/* ─── Scoped styles ──────────────────────────────────────────────── */
const JOURNEY_CSS = `
.jrn {
  --jrn-body:  rgba(255,255,255,.86);
  --jrn-muted: rgba(255,255,255,.64);
  --jrn-chip-border: rgba(255,255,255,.16);
  --jrn-hover-border: rgba(255,214,230,.34);
  --jrn-glow: rgba(255,148,192,.65);
  --jrn-serif: 'Cormorant Garamond', serif;
  --jrn-mono:  'JetBrains Mono', monospace;
  position: relative; z-index: 2;
  max-width: 1120px; margin: 0 auto;
  padding: 60px clamp(16px, 6vw, 70px) 100px;
}
[data-theme="light"] .jrn {
  --jrn-body:  rgba(17,17,17,.82);
  --jrn-muted: rgba(17,17,17,.64);
  --jrn-chip-border: rgba(17,17,17,.16);
  --jrn-hover-border: rgba(189,115,144,.45);
  --jrn-glow: rgba(214,104,150,.5);
}
.jrn p, .jrn ul, .jrn h3, .jrn h4 { margin: 0; }
.jrn ul { list-style: none; padding: 0; }

/* Header */
.jrn-eyebrow {
  font-family: var(--jrn-mono); font-size: 10px; letter-spacing: 3.5px;
  text-transform: uppercase; color: var(--accent2); margin-bottom: 18px; opacity: .85; white-space: nowrap;
}
.jrn-heading {
  font-family: var(--jrn-serif); font-weight: 500;
  font-size: clamp(36px, 5.5vw, 64px); line-height: 1.04; margin: 0 0 4px; letter-spacing: -.5px;
}
.jrn .jrn-subtitle {
  font-family: var(--jrn-serif); font-style: italic; font-size: clamp(17px, 2vw, 21px);
  color: var(--accent-text); max-width: 560px; margin: 14px auto 0; line-height: 1.5; opacity: .85; text-wrap: balance;
}
.jrn-badge {
  display: inline-flex; align-items: center; gap: 10px; margin-top: 24px;
  padding: 7px 16px; border-radius: 999px;
  background: var(--glass-soft); border: 1px solid var(--border2); backdrop-filter: blur(8px);
  font-size: 12px; font-weight: 500; color: var(--text);
}
.jrn-badge-sep { color: var(--jrn-muted); }
.jrn-badge-dot {
  width: 7px; height: 7px; border-radius: 50%; background: #4ade80;
  box-shadow: 0 0 6px rgba(74,222,128,.8); animation: availability-pulse 2.2s ease-in-out infinite;
}

/* Timeline rail */
.jrn-timeline { position: relative; max-width: 976px; margin: 56px auto 0; padding-left: 76px; }

/* Role + marker */
.jrn-role { position: relative; }
.jrn-role + .jrn-role { margin-top: 40px; }

/* Card */
.jrn-card {
  background: var(--panel); border: 1px solid var(--border2); border-radius: 22px;
  backdrop-filter: blur(16px); box-shadow: 0 24px 60px rgba(0,0,0,.42);
  padding: 30px 34px 32px; text-align: left; transition: border-color .35s ease;
}
.jrn-card:hover { border-color: var(--jrn-hover-border); }
.jrn-role--compact .jrn-card { padding: 24px 30px 26px; }
.jrn-card > * + * { margin-top: 22px !important; }

.jrn-head {
  display: grid; grid-template-columns: auto minmax(0, 1fr) auto;
  grid-template-areas: "logo id dates"; align-items: center; column-gap: 16px; row-gap: 10px;
}
.jrn-logo {
  grid-area: logo; width: 80px; height: 46px; padding: 6px 10px; border-radius: 13px;
  border: 1px solid var(--border2); display: grid; place-items: center; overflow: hidden;
}
.jrn-logo img { width: 100%; height: 100%; object-fit: contain; }
.jrn-id { grid-area: id; min-width: 0; }
.jrn-title { font-family: var(--jrn-serif); font-weight: 600; font-size: 27px; line-height: 1.1; color: var(--text); }
.jrn .jrn-org { font-size: 13.5px; font-weight: 500; color: var(--accent-text); margin-top: 3px; }
.jrn-dates { grid-area: dates; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.jrn-period { font-family: var(--jrn-mono); font-size: 11.5px; letter-spacing: .5px; color: var(--jrn-muted); white-space: nowrap; }
.jrn-pill {
  font-family: var(--jrn-mono); font-size: 10.5px; letter-spacing: .3px; color: var(--text); white-space: nowrap;
  padding: 3px 10px; border-radius: 999px; background: var(--glass-soft); border: 1px solid var(--border2);
}

.jrn-tagline { font-family: var(--jrn-serif); font-style: italic; font-size: 21px; line-height: 1.4; color: var(--jrn-muted); }

/* Bullets */
.jrn-bullets { display: flex; flex-direction: column; gap: 11px; }
.jrn-bullets li { display: flex; gap: 12px; align-items: flex-start; font-size: 15.5px; line-height: 1.55; color: var(--jrn-body); }
.jrn-dot {
  flex-shrink: 0; width: 6px; height: 6px; margin-top: 9px; border-radius: 50%;
  background: linear-gradient(135deg, #ffffff, var(--accent-text)); box-shadow: 0 0 8px var(--jrn-glow);
}
.jrn-bullets strong { color: var(--accent-text); font-weight: 600; }

/* Bullet groups */
.jrn-groups { display: flex; flex-direction: column; gap: 20px; }
.jrn .jrn-group-label {
  margin: 0 0 10px; font-size: 11px; font-weight: 600; letter-spacing: 1.6px;
  text-transform: uppercase; color: var(--jrn-muted);
}

/* Chips */
.jrn-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.jrn-chip {
  font-family: var(--jrn-mono); font-size: 11.5px; line-height: 1; padding: 6px 11px; border-radius: 999px;
  color: var(--jrn-body); border: 1px solid var(--jrn-chip-border); white-space: nowrap;
}

/* Education */
.jrn-sec-divider { display: flex; align-items: center; gap: 18px; margin: 80px 0 52px; }
.jrn-sec-line { flex: 1; height: 1px; }
.jrn-edu-head { text-align: center; margin-bottom: 36px; }
.jrn-edu-heading { font-family: var(--jrn-serif); font-weight: 500; font-size: clamp(28px, 4vw, 46px); line-height: 1.06; letter-spacing: -.3px; margin: 0 0 10px !important; }
.jrn .jrn-edu-sub { font-family: var(--jrn-serif); font-style: italic; font-size: clamp(15px, 1.6vw, 18px); color: var(--jrn-muted); }
.jrn-edu-card { max-width: 700px; margin: 0 auto; }
.jrn-edu-card > * + * { margin-top: 0 !important; }
.jrn-edu-title { font-size: 22px; }
.jrn-edu-dates { margin-top: 13px !important; }

/* Footer CTA */
.jrn .jrn-cta {
  text-align: center; margin-top: 64px;
  font-family: var(--jrn-serif); font-style: italic; font-size: clamp(18px, 2vw, 21px); color: var(--jrn-muted);
}
.jrn-cta a {
  margin-left: 8px; font-family: 'Sora', sans-serif; font-style: normal; font-size: 14px; font-weight: 600;
  color: var(--accent-text); text-decoration: none; border-radius: 4px; white-space: nowrap;
}
.jrn-cta a span { display: inline-block; transition: transform .3s ease; }
.jrn-cta a:hover { text-decoration: underline; text-underline-offset: 4px; }
.jrn-cta a:hover span, .jrn-cta a:focus-visible span { transform: translateX(4px); }
.jrn-cta a:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }

/* Tablet: dates + pill move below the company line */
@media (max-width: 1023px) {
  .jrn-head { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "logo id" ". dates"; }
}

/* Mobile */
@media (max-width: 639px) {
  .jrn { padding-left: 16px; padding-right: 16px; }
  .jrn-timeline { padding-left: 42px; margin-top: 44px; }
  .jrn-card, .jrn-role--compact .jrn-card { padding: 22px 18px 24px; border-radius: 20px; }
  .jrn-card > * + * { margin-top: 18px !important; }
  .jrn-head { grid-template-columns: minmax(0, 1fr); grid-template-areas: "logo" "id" "dates"; row-gap: 12px; }
  .jrn-logo { width: 72px; height: 42px; }
  .jrn-title { font-size: 24px; }
  .jrn-tagline { font-size: 19px; }
  .jrn-bullets li { font-size: 15px; }
  .jrn-sec-divider { margin: 44px 0 28px; }
}

/* Reduced motion: no transitions/animations */
@media (prefers-reduced-motion: reduce) {
  .jrn *, .jrn *::before, .jrn *::after { transition: none !important; animation: none !important; }
}
`

/* ─── Main component ─────────────────────────────────────────────── */
export default function ProfessionalJourney({ timeline, summary, education }) {
  return (
    <section data-section="professional-journey" className="jrn" aria-labelledby="jrn-heading">
      <style>{JOURNEY_CSS}</style>

      {/* ── Section header ─────────────────────────────────────── */}
      <RevealWrapper style={{ textAlign: 'center' }} data-stem-avoid="text">
        <div className="jrn-eyebrow">career path</div>
        <h2 id="jrn-heading" className="jrn-heading">Professional journey</h2>
        <p className="jrn-subtitle">
          The teams, the problems, and the lessons that shaped the engineer I am today.
        </p>
        {summary && (
          <div className="jrn-badge">
            <span>{summary.experience}</span>
            <span className="jrn-badge-sep" aria-hidden="true">·</span>
            <span className="jrn-badge-dot" aria-hidden="true" />
            <span>{summary.availability}</span>
          </div>
        )}
      </RevealWrapper>

      {/* ── Timeline (single left rail) ────────────────────────── */}
      {/* Left gutter is kept for the page-wide lotus stem (components/shared/LotusStem.jsx) */}
      <div className="jrn-timeline">
        {timeline.map(role => <RoleCard key={role.id} role={role} />)}
      </div>

      {/* ── Footer CTA ─────────────────────────────────────────── */}
      <p className="jrn-cta" data-stem-avoid="text">
        &ldquo;Let&rsquo;s work together.&rdquo;
        <a href={RESUME_URL} download={RESUME_FILENAME}>
          Download my resume <span aria-hidden="true">→</span>
        </a>
      </p>

      {/* ── Education sub-section ──────────────────────────────── */}
      {education && (
        <>
          <SectionDivider label="education" />
          <RevealWrapper className="jrn-edu-head" data-stem-avoid="text">
            <h3 className="jrn-edu-heading">The foundation</h3>
            <p className="jrn-edu-sub">Where the curiosity for engineering first took root.</p>
          </RevealWrapper>
          <EducationCard education={education} />
        </>
      )}
    </section>
  )
}
