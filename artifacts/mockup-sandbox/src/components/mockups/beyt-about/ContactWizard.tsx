import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChartNoAxesColumnIncreasing,
  KeyRound,
  MapPin,
  MessageSquareText,
  Send,
} from 'lucide-react';
import './_group.css';
import './ContactWizard.css';

type LookingFor = 'rent' | 'buy' | 'investment';

const choices: { value: LookingFor; title: string; subtitle: string; Icon: typeof KeyRound }[] = [
  { value: 'rent', title: 'A home to rent', subtitle: 'Residential rental search', Icon: KeyRound },
  { value: 'buy', title: 'A home to buy', subtitle: 'Residential home search', Icon: Building2 },
  { value: 'investment', title: 'Property investment', subtitle: 'Explore residential property options', Icon: ChartNoAxesColumnIncreasing },
];

const choiceLabels: Record<LookingFor, string> = {
  rent: 'A home to rent',
  buy: 'A home to buy',
  investment: 'Property investment',
};

const steps = ['Your search', 'Your area', 'A few details', 'Review'];

export function ContactWizard() {
  const [step, setStep] = useState(0);
  const [lookingFor, setLookingFor] = useState<LookingFor | ''>('');
  const [area, setArea] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const message = `Hello Muhammad, I'm interested in ${lookingFor ? choiceLabels[lookingFor].toLowerCase() : 'a home'} in ${area.trim() || 'Egypt'}.\n\nA little more about what I need: ${details.trim()}`;
  const telegramUrl = `https://t.me/ibr_qm?text=${encodeURIComponent(message)}`;

  function goNext() {
    if (step === 0 && !lookingFor) {
      setError('Choose what you are looking for to continue.');
      return;
    }
    if (step === 1 && !area.trim()) {
      setError('Add a city or area so Muhammad has some local context.');
      return;
    }
    if (step === 2 && details.trim().length < 8) {
      setError('Please add a few helpful details (at least 8 characters).');
      return;
    }
    setError('');
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function goBack() {
    setError('');
    setStep((current) => Math.max(current - 1, 0));
  }

  return (
    <div className="beyt-contact">
      <div className="contact-shell">
        <header className="contact-topline">
          <div className="brand-lockup" aria-label="Beyt">
            <span className="brand-mark" aria-hidden="true"><Building2 size={18} strokeWidth={1.7} /></span>
            <span className="brand-name">beyt</span>
          </div>
          <span className="top-note">Residential property, across Egypt</span>
        </header>

        <main className="contact-layout">
          <section className="about-column" aria-labelledby="beyt-about-title">
            <div className="eyebrow">About Beyt</div>
            <h1 id="beyt-about-title">A clearer way to find home.</h1>
            <p className="about-intro">
              Beyt is run by Muhammad S., helping renters, home buyers and property investors explore residential property across Egypt with clear details and useful local context.
            </p>
            <div className="about-rule">
              <span className="founder-mark" aria-hidden="true">MS<span>Muhammad S.</span></span>
              <span>Muhammad S. <span style={{ color: '#7b8981', fontWeight: 400 }}>· runs Beyt</span></span>
            </div>
            <div className="about-scope" aria-label="Beyt focuses on">
              <span className="scope-tag">Residential rentals</span>
              <span className="scope-tag">Homes for sale</span>
              <span className="scope-tag">Property investors</span>
            </div>
          </section>

          <section className="wizard-card" aria-labelledby="wizard-title">
            <div className="wizard-header">
              <div style={{ flex: 1 }}>
                <p className="step-caption">A note to Muhammad</p>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label="Contact form progress"
                  aria-valuemin={1}
                  aria-valuemax={steps.length}
                  aria-valuenow={step + 1}
                >
                  <div className="progress-value" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
                </div>
              </div>
              <span className="step-count">0{step + 1} / 0{steps.length}</span>
            </div>

            <div aria-live="polite">
              <h2 className="wizard-title" id="wizard-title">
                {['What are you looking for?', 'Where are you looking?', 'What would be helpful to know?', 'Take a look before you go'][step]}
              </h2>
              <p className="wizard-description">
                {[
                  'Start with the kind of residential property on your mind.',
                  'A city or neighbourhood is enough to get started.',
                  'Share what matters to you. A short note is plenty.',
                  'Your note is ready to open in Telegram. You can review or edit it there.',
                ][step]}
              </p>
            </div>

            {step === 0 && (
              <div className="choice-list" role="group" aria-label="What are you looking for?">
                {choices.map(({ value, title, subtitle, Icon }) => (
                  <button
                    className="choice-button"
                    type="button"
                    key={value}
                    aria-pressed={lookingFor === value}
                    onClick={() => { setLookingFor(value); setError(''); }}
                  >
                    <span className="choice-icon"><Icon size={17} strokeWidth={1.7} /></span>
                    <span className="choice-copy">
                      <span className="choice-title">{title}</span>
                      <span className="choice-subtitle">{subtitle}</span>
                    </span>
                    <Check className="choice-check" size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div>
                <label className="field-label" htmlFor="beyt-area">City or area</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} aria-hidden="true" style={{ position: 'absolute', top: 16, left: 13, color: '#9b634e' }} />
                  <input
                    id="beyt-area"
                    className="text-field"
                    style={{ paddingLeft: 39 }}
                    value={area}
                    onChange={(event) => { setArea(event.target.value); setError(''); }}
                    placeholder="For example, Maadi or Alexandria"
                    autoComplete="address-level2"
                    aria-describedby={error ? 'beyt-area-error' : 'beyt-area-hint'}
                  />
                </div>
                {error && <p className="field-error" id="beyt-area-error" role="alert">{error}</p>}
                <p className="field-hint" id="beyt-area-hint">Anywhere in Egypt. You can include more than one area.</p>
              </div>
            )}

            {step === 2 && (
              <div>
                <label className="field-label" htmlFor="beyt-details">A few helpful details</label>
                <textarea
                  id="beyt-details"
                  className="text-field"
                  value={details}
                  onChange={(event) => { setDetails(event.target.value); setError(''); }}
                  placeholder="What are you hoping to find? Include any preferences or questions."
                  aria-describedby={error ? 'beyt-details-error' : 'beyt-details-hint'}
                />
                {error && <p className="field-error" id="beyt-details-error" role="alert">{error}</p>}
                <p className="field-hint" id="beyt-details-hint">Keep it brief; share only what you are comfortable sending.</p>
              </div>
            )}

            {step === 3 && (
              <>
                <div className="review-grid" aria-label="Your contact details">
                  <div className="review-pair">
                    <span className="review-label">Looking for</span>
                    <span className="review-value">{lookingFor ? choiceLabels[lookingFor] : ''}</span>
                  </div>
                  <div className="review-pair">
                    <span className="review-label">City or area</span>
                    <span className="review-value">{area}</span>
                  </div>
                  <div className="review-pair">
                    <span className="review-label">Your note</span>
                    <span className="review-value">{details}</span>
                  </div>
                </div>
                <div className="message-preview">
                  <div className="preview-label"><MessageSquareText size={13} /> Message preview</div>
                  <p className="preview-message">{message}</p>
                </div>
                <p className="handoff-note">
                  <Send size={14} aria-hidden="true" />
                  <span>Next, Telegram opens a draft addressed to ibr_qm. Review or edit it, then send it yourself. Nothing is sent from this page.</span>
                </p>
              </>
            )}

            <div className="wizard-actions">
              <button
                className="back-button"
                type="button"
                onClick={goBack}
                disabled={step === 0}
                aria-label="Go to previous step"
              >
                <ArrowLeft size={15} /> Back
              </button>
              {step < 3 ? (
                <button className="next-button" type="button" onClick={goNext}>
                  {step === 2 ? 'Review message' : 'Continue'} <ArrowRight size={15} />
                </button>
              ) : (
                <a className="telegram-button" href={telegramUrl} target="_blank" rel="noopener noreferrer">
                  Open Telegram draft <ArrowRight size={15} />
                </a>
              )}
            </div>
            {error && step === 0 && <p className="field-error" role="alert">{error}</p>}
          </section>
        </main>

        <footer className="contact-footer">
          <span><strong>Beyt</strong> · Clear details, useful local context.</span>
          <span>Telegram handoff is yours to review and send.</span>
        </footer>
      </div>
    </div>
  );
}
