import { useRef } from 'react'
import RevealWrapper from '../shared/RevealWrapper.jsx'
import { useCounterAnimation } from '../../hooks/useCounterAnimation.js'

/* One glassy card, three columns. Styles: .cr-stats* in index.css */
export default function CreatorStats({ stats }) {
  const containerRef = useRef(null)
  useCounterAnimation(containerRef)

  return (
    <section className="cr-stats-wrap" aria-label="Instagram stats">
      <RevealWrapper>
        <dl ref={containerRef} className="cr-stats">
          {stats.map(stat => (
            <div key={stat.id} className="cr-stat">
              <dt className="cr-stat__label">{stat.label}</dt>
              <dd className="cr-stat__value" data-count-to={stat.numericValue}>{stat.displayText}</dd>
            </div>
          ))}
        </dl>
      </RevealWrapper>
    </section>
  )
}
