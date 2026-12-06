import { ArrowRight } from 'lucide-react';
import './_group.css';

export function Current() {
  return (
    <div className="beyt-about-current">
      <main className="page-wrap about-page">
        <section className="about-hero" aria-labelledby="about-title">
          <div className="about-copy">
            <div className="eyebrow">About Beyt</div>
            <h1 id="about-title" className="serif about-title">A clearer way to find home.</h1>
            <p>Beyt is run by Muhammad S., helping people explore homes to rent or buy across Egypt with clear property details and useful local context.</p>
            <a href="#" onClick={(event) => event.preventDefault()} className="about-cta">Explore homes <ArrowRight size={15} /></a>
          </div>
          <figure className="about-portrait">
            <div className="about-portrait-frame">
              <img src="/__mockup/images/beyt-about-portrait.svg" alt="Illustrated placeholder portrait; Muhammad S.’s photo will be added later." />
              <span className="about-portrait-label">Portrait placeholder</span>
            </div>
            <figcaption><strong>Muhammad S.</strong><span>Runs Beyt</span></figcaption>
          </figure>
        </section>
        <div className="about-note">
          <span className="eyebrow">Across Egypt</span>
          <p>Residential rentals · Homes for sale · Property investors</p>
        </div>
        <footer className="footer"><span>Beyt · A clearer view of Cairo’s rental and investment properties.</span><span>Preview experience · Property listings are stored in this browser only.</span></footer>
      </main>
    </div>
  );
}
