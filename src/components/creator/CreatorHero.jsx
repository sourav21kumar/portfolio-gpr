import RevealWrapper from '../shared/RevealWrapper.jsx'
import LotusIcon from '../shared/LotusIcon.jsx'
import { ownerProfile } from '../../data/portfolioData.js'

/* Styles: .cr-hero* and .cr-btn* in index.css; colours come from the creator theme tokens. */
export default function CreatorHero({ onSwitchMode }) {
  return (
    <section className="cr-hero">
      {/* Small lotus above the photo (also where the stem starts) */}
      <RevealWrapper from="translateY(10px)" data-cstem="start" className="cr-hero__lotus">
        <LotusIcon size={64} />
      </RevealWrapper>

      {/* Portrait with theme ring */}
      <RevealWrapper from="scale(.85)" className="cr-photo">
        <img
          src={ownerProfile.creatorPortrait} alt={ownerProfile.name}
          width={150} height={150} loading="eager" fetchpriority="high"
        />
      </RevealWrapper>

      <h1 className="cr-name">Gayani, on screen</h1>

      <RevealWrapper>
        <a className="cr-handle" href={ownerProfile.links.instagram} target="_blank" rel="noopener noreferrer">
          {ownerProfile.links.instagramHandle}
        </a>
      </RevealWrapper>

      <RevealWrapper>
        <p className="cr-bio">
          I write code for a living and film life for the love of it. Unscripted, unfiltered, entirely me. ✿
        </p>
      </RevealWrapper>

      <RevealWrapper className="cr-hero__ctas">
        <a className="cr-btn cr-btn--primary" href={ownerProfile.links.instagram} target="_blank" rel="noopener noreferrer">
          Follow on Instagram
        </a>
        <button type="button" className="cr-btn cr-btn--secondary" onClick={onSwitchMode}>
          ← Meet the developer behind the stories
        </button>
      </RevealWrapper>
    </section>
  )
}
