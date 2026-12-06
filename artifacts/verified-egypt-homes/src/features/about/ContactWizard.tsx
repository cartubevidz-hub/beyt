import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChartNoAxesColumnIncreasing,
  Check,
  KeyRound,
  MapPin,
  MessageSquareText,
  Send,
} from 'lucide-react';

type LookingFor = 'rent' | 'buy' | 'investment';

export type ContactPropertyContext = {
  title: string;
  area: string;
  isSample: boolean;
};

type ContactWizardProps = {
  onContact: (message: string) => void;
  initialLookingFor?: LookingFor;
  initialArea?: string;
  initialDetails?: string;
  propertyContext?: ContactPropertyContext;
  idPrefix?: string;
};

const choices: {
  value: LookingFor;
  title: string;
  subtitle: string;
  Icon: typeof KeyRound;
}[] = [
  { value: 'rent', title: 'Rent a home', subtitle: 'Find a place to live', Icon: KeyRound },
  { value: 'buy', title: 'Buy a home', subtitle: 'Explore homes for sale', Icon: Building2 },
  { value: 'investment', title: 'Property investment', subtitle: 'Explore residential options', Icon: ChartNoAxesColumnIncreasing },
];

const choiceLabels: Record<LookingFor, string> = {
  rent: 'a home to rent',
  buy: 'a home to buy',
  investment: 'residential property investment',
};

const stepHeadings = [
  'What are you looking for?',
  'Where are you looking?',
  'What would be helpful to know?',
  'Review your message',
];
const stepDescriptions = [
  'Choose the kind of property you have in mind.',
  'A city or area is enough to get started.',
  'Add any useful preferences, budget, or timing. This is optional.',
  'Check the details before opening your Telegram draft.',
];

export default function ContactWizard({
  onContact,
  initialLookingFor,
  initialArea = '',
  initialDetails = '',
  propertyContext,
  idPrefix = 'beyt-contact',
}: ContactWizardProps) {
  const [step, setStep] = useState(0);
  const [lookingFor, setLookingFor] = useState<LookingFor | ''>(initialLookingFor ?? '');
  const [area, setArea] = useState(initialArea);
  const [details, setDetails] = useState(initialDetails);
  const [error, setError] = useState('');
  const stepCount = stepHeadings.length;
  const areaFieldId = `${idPrefix}-area`;
  const detailsFieldId = `${idPrefix}-details`;

  const message = [
    `Hello Muhammad, I'm looking for ${lookingFor ? choiceLabels[lookingFor] : 'a home'} in ${area.trim() || 'Egypt'}.`,
    ...(propertyContext
      ? [
          `Property from this page: ${propertyContext.title} (${propertyContext.area})`,
          ...(propertyContext.isSample ? ['Listing status: sample preview only — not a live offer.'] : []),
        ]
      : []),
    details.trim() || 'I would appreciate guidance on what options may be available.',
  ].join('\n\n');

  function handleStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === 0 && !lookingFor) {
      setError('Choose what you are looking for to continue.');
      return;
    }
    if (step === 1 && !area.trim()) {
      setError('Add a city or area to continue.');
      return;
    }
    if (step === stepCount - 1) {
      onContact(message);
      return;
    }

    setError('');
    setStep((current) => Math.min(current + 1, stepCount - 1));
  }

  function goBack() {
    setError('');
    setStep((current) => Math.max(current - 1, 0));
  }

  return (
    <form className="wizard-card" onSubmit={handleStep} noValidate>
      <div className="wizard-header">
        <div className="wizard-progress-copy">
          <p className="step-caption">A note to Muhammad</p>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Contact form progress"
            aria-valuemin={1}
            aria-valuemax={stepCount}
            aria-valuenow={step + 1}
          >
            <div className="progress-value" style={{ width: `${((step + 1) / stepCount) * 100}%` }} />
          </div>
        </div>
        <span className="step-count">0{step + 1} <span>/ 0{stepCount}</span></span>
      </div>

      <div className="wizard-copy" aria-live="polite">
        <h2 className="wizard-title">{stepHeadings[step]}</h2>
        <p className="wizard-description">{stepDescriptions[step]}</p>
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
              <span className="choice-icon"><Icon size={17} strokeWidth={1.7} aria-hidden="true" /></span>
              <span className="choice-copy">
                <span className="choice-title">{title}</span>
                <span className="choice-subtitle">{subtitle}</span>
              </span>
              <Check className="choice-check" size={16} aria-hidden="true" />
            </button>
          ))}
          {error && <p className="field-error" role="alert">{error}</p>}
        </div>
      )}

      {step === 1 && (
        <div>
          <label className="field-label" htmlFor={areaFieldId}>City or area</label>
          <div className="area-input-wrap">
            <MapPin size={16} aria-hidden="true" />
            <input
              id={areaFieldId}
              className="text-field area-input"
              value={area}
              onChange={(event) => { setArea(event.target.value); setError(''); }}
              placeholder="For example, Maadi or Alexandria"
              autoComplete="address-level2"
              maxLength={120}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${areaFieldId}-error` : `${areaFieldId}-hint`}
            />
          </div>
          {error && <p className="field-error" id={`${areaFieldId}-error`} role="alert">{error}</p>}
          <p className="field-hint" id={`${areaFieldId}-hint`}>Anywhere in Egypt. You can include more than one area.</p>
        </div>
      )}

      {step === 2 && (
        <div>
          <label className="field-label" htmlFor={detailsFieldId}>A few helpful details <span>(optional)</span></label>
          <textarea
            id={detailsFieldId}
            className="text-field details-field"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Budget, timing, or the kind of home you have in mind."
            maxLength={500}
            aria-describedby={`${detailsFieldId}-hint`}
          />
          <p className="field-hint" id={`${detailsFieldId}-hint`}>Share only what you are comfortable sending.</p>
        </div>
      )}

      {step === 3 && (
        <>
          <div className="review-grid" aria-label="Your enquiry details">
            <div className="review-pair">
              <span className="review-label">Looking for</span>
              <span className="review-value">{lookingFor ? choices.find((choice) => choice.value === lookingFor)?.title : ''}</span>
            </div>
            <div className="review-pair">
              <span className="review-label">City or area</span>
              <span className="review-value">{area}</span>
            </div>
            {propertyContext && (
              <div className="review-pair">
                <span className="review-label">Property</span>
                <span className="review-value">
                  {propertyContext.title} · {propertyContext.area}
                  {propertyContext.isSample ? ' · Sample preview, not a live offer' : ''}
                </span>
              </div>
            )}
            <div className="review-pair">
              <span className="review-label">Your note</span>
              <span className="review-value">{details.trim() || 'No extra details added'}</span>
            </div>
          </div>
          <div className="message-preview">
            <div className="preview-label"><MessageSquareText size={13} aria-hidden="true" /> Message preview</div>
            <p className="preview-message">{message}</p>
          </div>
          <p className="handoff-note">
            <Send size={14} aria-hidden="true" />
            <span>Telegram opens with a draft for Muhammad. Review or edit it there, then send it yourself. Nothing is sent from this page.</span>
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
          <ArrowLeft size={15} aria-hidden="true" /> Back
        </button>
        {step < stepCount - 1 ? (
          <button className="next-button" type="submit">
            {step === 2 ? 'Review message' : 'Continue'} <ArrowRight size={15} aria-hidden="true" />
          </button>
        ) : (
          <button className="telegram-button" type="submit">
            Open Telegram draft <ArrowRight size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
