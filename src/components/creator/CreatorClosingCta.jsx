import RevealWrapper from '../shared/RevealWrapper.jsx'

/* Closing quote. Styles: .cr-quote* in index.css */
export default function CreatorClosingCta() {
  return (
    <section className="cr-quote">
      <div data-cstem="quote">
        <RevealWrapper as="blockquote" className="cr-quote__text">
          "I never set out to be a creator. I just had a life that kept asking to be told."
        </RevealWrapper>
        <RevealWrapper as="p" className="cr-quote__line">
          Every frame, every caption, just me, being honest.
        </RevealWrapper>
      </div>
    </section>
  )
}
