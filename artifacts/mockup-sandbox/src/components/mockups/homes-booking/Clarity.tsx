import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  Heart,
  Info,
  MapPin,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import './_group.css';
import './Clarity.css';

type Listing = {
  id: string;
  title: string;
  area: string;
  monthlyRent: number;
  monthlyFees: number;
  utilitiesEstimate: number;
  bedrooms: number;
  bathrooms: number;
  sqm: number;
  furnished: boolean;
  shortTerm: boolean;
  internetIncluded: boolean;
  sampleOnly: boolean;
  images: string[];
  summary: string;
};

const homes: Listing[] = [
  { id: 'zamalek-light', title: 'A calm corner above the trees', area: 'Zamalek', monthlyRent: 42000, monthlyFees: 3500, utilitiesEstimate: 2800, bedrooms: 2, bathrooms: 2, sqm: 132, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'An airy, thoughtfully furnished home on a leafy Zamalek street, a short walk from galleries, cafés and the river.' },
  { id: 'maadi-garden', title: 'Garden-side family apartment', area: 'Maadi', monthlyRent: 36000, monthlyFees: 2800, utilitiesEstimate: 3200, bedrooms: 3, bathrooms: 2, sqm: 158, furnished: true, shortTerm: false, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'A generous, quiet layout in leafy Maadi with room to settle in and a neighbourhood that rewards walking.' },
  { id: 'new-cairo-suite', title: 'Light-filled New Cairo suite', area: 'New Cairo', monthlyRent: 29000, monthlyFees: 4200, utilitiesEstimate: 2400, bedrooms: 2, bathrooms: 2, sqm: 118, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A newer, well-kept apartment with practical building amenities and easy access to New Cairo offices.' },
  { id: 'dokki-residence', title: 'A considered Dokki residence', area: 'Dokki', monthlyRent: 24500, monthlyFees: 1900, utilitiesEstimate: 3100, bedrooms: 1, bathrooms: 1, sqm: 86, furnished: false, shortTerm: false, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A simple, bright base in central Dokki, well connected to universities, clinics and everyday shops.' },
  { id: 'maadi-balcony', title: 'A balcony made for slow mornings', area: 'Maadi', monthlyRent: 33000, monthlyFees: 2500, utilitiesEstimate: 2900, bedrooms: 2, bathrooms: 1, sqm: 109, furnished: true, shortTerm: true, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg'], summary: 'Soft morning light, a generous balcony and local cafés nearby in one of Maadi’s quieter pockets.' },
  { id: 'zamalek-studio', title: 'A small, well-made city studio', area: 'Zamalek', monthlyRent: 27000, monthlyFees: 2200, utilitiesEstimate: 2300, bedrooms: 1, bathrooms: 1, sqm: 72, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A polished compact apartment close to the island’s bookstores, restaurants and riverside walks.' },
];

const areas = ['Zamalek', 'Maadi', 'New Cairo', 'Dokki'];
const monthlyTotal = (home: Listing) => home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;
const money = (amount: number) => `EGP ${amount.toLocaleString('en-US')}`;

function HomeCard({ home, saved, onSave, onOpen }: { home: Listing; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return (
    <article className="clarity-card">
      <div className="clarity-card-image">
        <button className="clarity-image-open" onClick={onOpen} aria-label={`View details for ${home.title}`}>
          <img src={home.images[0]} alt={`Sample interior for ${home.title}`} />
        </button>
        <span className="clarity-sample-tag">Sample home</span>
        <button className={`clarity-heart${saved ? ' is-saved' : ''}`} onClick={onSave} aria-label={saved ? 'Remove from saved homes' : 'Save home'} aria-pressed={saved}>
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="clarity-card-copy">
        <div className="clarity-card-area"><MapPin size={13} />{home.area}<span>·</span>{home.sqm} m²</div>
        <button className="clarity-card-title" onClick={onOpen}>{home.title}</button>
        <div className="clarity-card-specs">{home.bedrooms} bed <span>·</span> {home.bathrooms} bath <span>·</span> {home.furnished ? 'Furnished' : 'Unfurnished'}</div>
        <div className="clarity-card-price"><strong>{money(monthlyTotal(home))}</strong><span>/ month est.</span></div>
        <div className="clarity-card-includes">Rent, building fees + utilities estimate</div>
      </div>
    </article>
  );
}

function ReservationPreview({ home, onClose }: { home: Listing; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [approved, setApproved] = useState(false);
  const [complete, setComplete] = useState(false);
  const total = monthlyTotal(home);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="clarity-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="clarity-dialog" role="dialog" aria-modal="true" aria-labelledby="preview-title">
        <div className="clarity-dialog-head">
          <div className="clarity-step-caption">{complete ? 'Preview complete' : `Reservation steps · ${step} of 3`}</div>
          <button className="clarity-icon-button" onClick={onClose} aria-label="Close reservation preview"><X size={19} /></button>
        </div>
        {!complete && <div className="clarity-progress" aria-label={`Step ${step} of 3`}><span style={{ width: `${step * 33.333}%` }} /></div>}
        {complete ? (
          <div className="clarity-complete">
            <span className="clarity-complete-mark"><Check size={20} /></span>
            <div className="clarity-step-caption">A sample interaction only</div>
            <h2 id="preview-title">Nothing was sent.</h2>
            <p>This prototype does not contact a broker, confirm a tour, reserve a home, or charge you.</p>
            <button className="clarity-primary" onClick={onClose}>Back to the home</button>
          </div>
        ) : (
          <>
            {step === 1 && <>
              <div className="clarity-step-caption">First, get the facts</div>
              <h2 id="preview-title">Check the home together.</h2>
              <p className="clarity-dialog-intro">In a live service, you would confirm availability and arrange a tour with a human broker. This preview sends no request.</p>
              <div className="clarity-visit-fields">
                <label>Preferred tour date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
                <label>Preferred time<input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label>
              </div>
              <div className="clarity-dialog-note"><Info size={16} /><span>A selected time is a preference only, not a confirmation.</span></div>
              <div className="clarity-dialog-actions"><button className="clarity-secondary" onClick={onClose}>Not now</button><button className="clarity-primary" onClick={() => setStep(2)}>Review costs <ArrowRight size={16} /></button></div>
            </>}
            {step === 2 && <>
              <div className="clarity-step-caption">No surprises, in writing</div>
              <h2 id="preview-title">Review the monthly picture.</h2>
              <p className="clarity-dialog-intro">{home.title} · {home.area}. This sample estimate is not a quote.</p>
              <div className="clarity-cost-breakdown">
                <div><span>Monthly rent</span><strong>{money(home.monthlyRent)}</strong></div>
                <div><span>Building fees</span><strong>{money(home.monthlyFees)}</strong></div>
                <div><span>Utilities estimate</span><strong>{money(home.utilitiesEstimate)}</strong></div>
                <div className="clarity-cost-sum"><span>Estimated monthly total</span><strong>{money(total)}</strong></div>
              </div>
              <div className="clarity-refund-note"><strong>Refund terms</strong><p>Not included in this sample. Ask for any terms in writing before making a decision. Any eventual deposit should only be handled through a licensed payment partner.</p></div>
              <div className="clarity-dialog-actions"><button className="clarity-secondary" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back</button><button className="clarity-primary" onClick={() => setStep(3)}>Review summary <ArrowRight size={16} /></button></div>
            </>}
            {step === 3 && <>
              <div className="clarity-step-caption">Your decision stays yours</div>
              <h2 id="preview-title">A clear summary to approve.</h2>
              <div className="clarity-summary">
                <div className="clarity-summary-heading"><span className="clarity-summary-thumb"><img src={home.images[0]} alt="" /></span><div><strong>{home.title}</strong><span>{home.area} · Sample home, not available to book</span></div></div>
                <div className="clarity-summary-line"><span>All-in monthly estimate</span><strong>{money(total)}</strong></div>
                <div className="clarity-summary-line"><span>Tour preference</span><strong>{date && time ? `${date} · ${time}` : 'Not selected'}</strong></div>
                <div className="clarity-summary-disclosure">Availability, final costs and refund terms would need to be confirmed with a human before any commitment.</div>
              </div>
              <label className="clarity-approval"><input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} /><span>I understand this is a sample-only preview and no request will be sent.</span></label>
              <p className="clarity-no-charge">No reservation is made and no payment or deposit is taken here.</p>
              <div className="clarity-dialog-actions"><button className="clarity-secondary" onClick={() => setStep(2)}><ArrowLeft size={15} /> Back</button><button className="clarity-primary" disabled={!approved} onClick={() => setComplete(true)}>Approve preview <Check size={16} /></button></div>
            </>}
          </>
        )}
      </section>
    </div>
  );
}

export function Clarity() {
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('');
  const [searchText, setSearchText] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [shortTerm, setShortTerm] = useState(false);
  const [internet, setInternet] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [reservationHome, setReservationHome] = useState<Listing | null>(null);

  const filtered = useMemo(() => homes.filter((home) =>
    (!area || home.area === area) &&
    (!budget || monthlyTotal(home) <= Number(budget)) &&
    (!bedrooms || home.bedrooms >= Number(bedrooms)) &&
    (!furnished || home.furnished) &&
    (!shortTerm || home.shortTerm) &&
    (!internet || home.internetIncluded) &&
    (!searchText || `${home.title} ${home.area} ${home.summary}`.toLowerCase().includes(searchText.toLowerCase()))
  ), [area, budget, bedrooms, furnished, shortTerm, internet, searchText]);

  const toggleSaved = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const clearFilters = () => {
    setArea(''); setBudget(''); setSearchText(''); setBedrooms('');
    setFurnished(false); setShortTerm(false); setInternet(false);
  };
  const activeFilters = Number(Boolean(bedrooms)) + Number(furnished) + Number(shortTerm) + Number(internet);

  return (
    <div className="homes-clarity">
      <header className="clarity-header">
        <div className="clarity-header-inner">
          <a href="#discover" className="clarity-brand" aria-label="Beyt, browse homes">Beyt</a>
        </div>
      </header>

      <main className="clarity-main" id="discover">
        {!selected ? (
          <>
            <section className="clarity-intro">
              <div><div className="clarity-kicker">Find a home in Cairo</div><h1>Room to feel at home.</h1></div>
              <p>Compare monthly costs first. Take the next step when you’re ready.</p>
            </section>

            <section className="clarity-search" aria-label="Find a home">
              <div className="clarity-search-fields">
                <label className="clarity-search-field"><span>Neighbourhood</span><select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Choose neighbourhood"><option value="">Anywhere in Cairo</option>{areas.map((name) => <option key={name}>{name}</option>)}</select></label>
                <label className="clarity-search-field"><span>Monthly total up to</span><select value={budget} onChange={(event) => setBudget(event.target.value)} aria-label="Choose maximum monthly total"><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select></label>
                <label className="clarity-search-field clarity-search-keyword"><span>Search homes</span><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Area or a detail you have in mind" aria-label="Search homes by area or detail" /></label>
                <button className={`clarity-filter-toggle${filtersOpen ? ' is-open' : ''}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={16} /> Filters{activeFilters > 0 && <span className="clarity-filter-count">{activeFilters}</span>}<ChevronDown size={14} /></button>
              </div>
              {filtersOpen && <div className="clarity-filter-panel">
                <label className="clarity-filter-select"><span>Bedrooms</span><select value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select></label>
                <label className="clarity-check"><input type="checkbox" checked={furnished} onChange={(event) => setFurnished(event.target.checked)} /><span>Furnished</span></label>
                <label className="clarity-check"><input type="checkbox" checked={shortTerm} onChange={(event) => setShortTerm(event.target.checked)} /><span>Short stays considered</span></label>
                <label className="clarity-check"><input type="checkbox" checked={internet} onChange={(event) => setInternet(event.target.checked)} /><span>Internet included</span></label>
                {activeFilters > 0 && <button className="clarity-clear-filters" onClick={clearFilters}>Clear filters</button>}
              </div>}
            </section>

            <section className="clarity-results" id="homes">
              <div className="clarity-results-heading">
                <div><span className="clarity-kicker">A considered shortlist</span><h2>Homes to explore</h2></div>
                <span className="clarity-result-count">{filtered.length} sample {filtered.length === 1 ? 'home' : 'homes'}</span>
              </div>
              <div className="clarity-preview-note"><span className="clarity-note-dot" />Every home shown is a sample only; none is available to book.</div>
              {filtered.length > 0 ? <div className="clarity-grid">{filtered.map((home) => <HomeCard key={home.id} home={home} saved={saved.includes(home.id)} onSave={() => toggleSaved(home.id)} onOpen={() => { setSelected(home); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />)}</div> : (
                <div className="clarity-empty"><span className="clarity-empty-mark"><MapPin size={18} /></span><h3>No homes in this shortlist</h3><p>Try a wider monthly total or remove a filter.</p><button onClick={clearFilters}>Clear search</button></div>
              )}
              <footer className="clarity-footer"><span>Beyt <span className="clarity-footer-dot">·</span> A clearer way to find your place.</span><span>Preview only <span className="clarity-footer-dot">·</span> No booking service connected</span></footer>
            </section>
          </>
        ) : (
          <section className="clarity-detail">
            <button className="clarity-back" onClick={() => setSelected(null)}><ArrowLeft size={16} /> Back to homes</button>
            <div className="clarity-detail-layout">
              <div className="clarity-detail-main">
                <div className="clarity-gallery">
                  <img className="clarity-gallery-main" src={selected.images[0]} alt={`Sample interior of ${selected.title}`} />
                  <div className="clarity-gallery-side">{selected.images.slice(1).map((image, index) => <img key={`${image}-${index}`} src={image} alt={`Additional sample view ${index + 2}`} />)}</div>
                  <span className="clarity-gallery-tag">Sample home · preview</span>
                </div>
                <div className="clarity-detail-title-row">
                  <div><div className="clarity-kicker">{selected.area} · Cairo</div><h1>{selected.title}</h1></div>
                  <button className={`clarity-detail-save${saved.includes(selected.id) ? ' is-saved' : ''}`} onClick={() => toggleSaved(selected.id)} aria-pressed={saved.includes(selected.id)}><Heart size={17} fill={saved.includes(selected.id) ? 'currentColor' : 'none'} /><span>{saved.includes(selected.id) ? 'Saved' : 'Save'}</span></button>
                </div>
                <div className="clarity-detail-specs"><span><BedDouble size={16} />{selected.bedrooms} bedrooms</span><span>{selected.bathrooms} bathrooms</span><span><Ruler size={15} />{selected.sqm} m²</span><span>{selected.furnished ? 'Furnished' : 'Unfurnished'}</span></div>
                <p className="clarity-detail-summary">{selected.summary}</p>
                <div className="clarity-detail-rule" />
                <div className="clarity-detail-note"><Info size={18} /><div><strong>Sample details, not a live offer</strong><p>This home has not been reviewed for this preview, and availability is not confirmed.</p></div></div>
              </div>
              <aside className="clarity-cost-card">
                <div className="clarity-cost-card-top"><span>Estimated monthly total</span><strong>{money(monthlyTotal(selected))}</strong><small>Rent, building fees + utilities estimate</small></div>
                <details className="clarity-breakdown"><summary>See cost breakdown <ChevronDown size={15} /></summary><div className="clarity-breakdown-content"><div><span>Monthly rent</span><strong>{money(selected.monthlyRent)}</strong></div><div><span>Building fees</span><strong>{money(selected.monthlyFees)}</strong></div><div><span>Utilities estimate</span><strong>{money(selected.utilitiesEstimate)}</strong></div><p>Utilities vary with use and provider. Confirm all charges before making plans.</p></div></details>
                <button className="clarity-request" onClick={() => setReservationHome(selected)}>Preview reservation steps <ArrowRight size={16} /></button>
                <div className="clarity-safe-copy"><span className="clarity-safe-line" />A clear path, no pressure.<p>First confirm availability and arrange a tour. Review the costs and terms before deciding. This prototype sends nothing and charges nothing.</p></div>
              </aside>
            </div>
          </section>
        )}
      </main>
      {reservationHome && <ReservationPreview home={reservationHome} onClose={() => setReservationHome(null)} />}
    </div>
  );
}