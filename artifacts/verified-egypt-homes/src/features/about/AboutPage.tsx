import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import ContactWizard from './ContactWizard';
import './about.css';

export default function AboutPage({ onContact }: { onContact: (message: string) => void }) {
  return (
    <main className="page-wrap about-page beyt-about-page">
      <div className="contact-layout">
        <section className="about-column" aria-labelledby="beyt-about-title">
          <div className="eyebrow">About Beyt</div>
          <h1 className="about-title" id="beyt-about-title">Discover verified homes across Egypt.</h1>
          <p className="about-intro">
            Beyt is run by Muhammad S. to help people rent, buy, and explore residential property across Egypt with clear details and useful local context.
          </p>
          <div className="about-founder">
            <span className="founder-mark" aria-hidden="true">MS</span>
            <span><strong>Muhammad S.</strong><span className="founder-role">Runs Beyt</span></span>
          </div>
          <div className="about-scope" aria-label="Beyt focuses on">
            <span className="scope-tag">Residential rentals</span>
            <span className="scope-tag">Homes for sale</span>
            <span className="scope-tag">Property investors</span>
          </div>
          <Link href="/" className="about-browse-link">Explore homes <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>

        <ContactWizard onContact={onContact} />
      </div>

      <footer className="contact-footer">
        <span><strong>Beyt</strong> · Homes across Egypt.</span>
        <span>Review and send your message in Telegram.</span>
      </footer>
    </main>
  );
}
