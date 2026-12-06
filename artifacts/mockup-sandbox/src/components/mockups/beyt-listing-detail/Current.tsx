import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Bookmark,
  CalendarDays,
  Check,
  Heart,
  MapPin,
  MessageCircle,
  Ruler,
  Sofa,
} from "lucide-react";
import "./_group.css";

const home = {
  id: "zamalek-light",
  title: "Furnished two-bedroom rental in Zamalek",
  area: "Zamalek",
  neighborhood: "Zamalek",
  monthlyRent: 42000,
  monthlyFees: 3500,
  utilitiesEstimate: 2800,
  brokerFee: "One month rent, if applicable — confirm before any commitment",
  bedrooms: 2,
  bathrooms: 2,
  sqm: 132,
  furnished: true,
  shortTerm: true,
  internetIncluded: true,
  sampleOnly: true,
  images: ["/__mockup/images/cairo-interior.jpg", "/__mockup/images/zamalek-living.jpg", "/__mockup/images/newcairo-bedroom.jpg"],
  summary: "A furnished two-bedroom apartment on a leafy Zamalek street, close to galleries, cafés and the river. Confirm current condition and included features directly.",
  rules: ["Building reception is staffed during the day", "Quiet hours after 10 pm", "Pets considered with owner approval", "Elevator and backup generator in building"],
  availableFrom: "15 Oct 2026",
};

const money = (amount: number) => `EGP ${amount.toLocaleString("en-US")}`;
const monthlyTotal = home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="/" className="brand" aria-label="Beyt home">Beyt</a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="/" className="header-nav-link" aria-current="page">Explore rentals</a>
          <a href="/saved" className="header-nav-link header-secondary-link"><span className="header-nav-icon"><Bookmark size={15} />Saved</span></a>
          <a href="/neighbourhoods" className="header-nav-link header-secondary-link"><span className="header-nav-icon"><MapPin size={15} />Neighbourhoods</span></a>
          <a href="/admin" className="header-admin-link">Manage properties</a>
        </nav>
      </div>
    </header>
  );
}

export function Current() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const handleScroll = () => setActivePhoto(Math.round(gallery.scrollLeft / gallery.clientWidth));
    gallery.addEventListener("scroll", handleScroll, { passive: true });
    return () => gallery.removeEventListener("scroll", handleScroll);
  }, []);

  const showPhoto = (index: number) => {
    galleryRef.current?.scrollTo({ left: (galleryRef.current?.clientWidth ?? 0) * index, behavior: "smooth" });
    setActivePhoto(index);
  };

  return (
    <div className="app-shell">
      <Header />
      <main className="page-wrap detail-layout">
        <div className="detail-info">
          <a href="/" className="detail-back"><ArrowLeft size={15} />Back to rentals</a>
          <div className="detail-gallery" ref={galleryRef}>
            {home.images.map((src, index) => <img key={src} src={src} alt={`Sample view ${index + 1} of ${home.title}`} />)}
            <a href="/" className="detail-back detail-gallery-back" aria-label="Back to rentals"><ArrowLeft size={17} /></a>
            <span className="detail-photo-count" aria-label={`${activePhoto + 1} of ${home.images.length} sample photos`}>
              <span className="detail-photo-count-desktop">Preview photos <i /> {String(home.images.length).padStart(2, "0")}</span>
              <span className="detail-photo-count-mobile">{String(activePhoto + 1).padStart(2, "0")} <i /> {String(home.images.length).padStart(2, "0")}</span>
            </span>
            <div className="detail-gallery-dots" role="group" aria-label="Choose a property photo">
              {home.images.map((_, index) => <button key={index} type="button" aria-label={`Show photo ${index + 1} of ${home.images.length}`} aria-pressed={activePhoto === index} className={activePhoto === index ? "is-active" : ""} onClick={() => showPhoto(index)}><span /></button>)}
            </div>
          </div>
          <div className="detail-intro">
            <span className="sample-pill detail-sample-pill">Sample rental · not a live offer</span>
            <div className="eyebrow detail-eyebrow">{home.area} · Cairo</div>
            <div className="detail-heading-row">
              <h1 className="serif">{home.title}</h1>
              <button className={`detail-save${saved ? " is-saved" : ""}`} onClick={() => setSaved(!saved)} aria-pressed={saved}><Heart size={16} fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}</button>
            </div>
            <p className="detail-summary">{home.summary}</p>
            <div className="detail-facts" aria-label="Property features">
              <span><BedDouble size={14} /><strong>{home.bedrooms}</strong><small>beds</small></span>
              <span><Bath size={14} /><strong>{home.bathrooms}</strong><small>baths</small></span>
              <span><Ruler size={14} /><strong>{home.sqm}</strong><small>m²</small></span>
              <span><Sofa size={14} /><strong>Furnished</strong></span>
            </div>
            <div className="detail-availability"><CalendarDays size={14} /><strong>Example availability · {home.availableFrom}</strong></div>
            <p className="detail-flexible-terms">Flexible lease terms may be considered</p>
          </div>
          <section className="detail-section">
            <h2>Property details</h2>
            <p>This is preview content only. The example availability date is illustrative and is not a confirmed offer.</p>
          </section>
          <section className="detail-section">
            <h2>Details to ask about</h2>
            <div className="rule-list">{home.rules.map((rule) => <div key={rule}><Check size={14} />{rule}</div>)}</div>
          </section>
          <section className="detail-section neighborhood-context">
            <h2>A little about {home.neighborhood}</h2>
            <p>Walkable cafés, galleries, river paths and groceries; central island location.</p>
            <div className="metric"><span>Street feel</span><strong>Lively main roads</strong></div>
            <div className="metric"><span>Internet</span><strong>Generally good; confirm provider and speed at address</strong></div>
            <div className="metric"><span>Power cuts</span><strong>Building backup varies by property</strong></div>
            <p>Every street and building is different. These sample notes are not live local reports or a safety guarantee.</p>
            <a href="/neighbourhoods" className="subtle-link">Explore neighbourhood guides <ArrowRight size={13} /></a>
          </section>
        </div>
        <aside className="cost-card clarity-cost-card">
          <div className="eyebrow">All-in monthly estimate</div>
          <strong className="clarity-detail-total">{money(monthlyTotal)}</strong>
          <span className="clarity-cost-caption">Rent, building fees + utilities estimate</span>
          <div className="cost-breakdown">
            <div className="cost-line"><span>Monthly rent</span><strong>{money(home.monthlyRent)}</strong></div>
            <div className="cost-line"><span>Building fees</span><strong>{money(home.monthlyFees)}</strong></div>
            <div className="cost-line"><span>Utilities estimate</span><strong>{money(home.utilitiesEstimate)}</strong></div>
            <div className="cost-total"><span>Estimated monthly total</span><strong>{money(monthlyTotal)}</strong></div>
          </div>
          <p className="cost-disclaimer">Sample estimate only. Utility use and provider costs vary; confirm each amount directly.</p>
          <div className="broker-fee-context"><strong>Broker fee</strong><p>{home.brokerFee}</p></div>
          <button className="primary-button reserve-button" disabled>Viewing requests unavailable <ArrowRight size={16} /></button>
          <p className="reserve-inline-disclaimer">This is sample content. Viewing requests are available only for shared, active listings.</p>
        </aside>
        <div className="mobile-reserve-bar"><div><span>Estimated monthly total</span><strong>{money(monthlyTotal)}</strong></div><button className="primary-button" disabled>Sample only <ArrowRight size={15} /></button></div>
      </main>
      <button className="concierge-fab"><MessageCircle size={16} />Ask a local guide</button>
    </div>
  );
}
