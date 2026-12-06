import { useState } from 'react';
import { ArrowRight, CalendarDays, ChevronDown, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import './_group.css';
import './SearchFirst.css';

export function SearchFirst() {
  const [intent, setIntent] = useState<'rent' | 'buy'>('rent');
  const [location, setLocation] = useState('');

  return (
    <div className="beyt-home-hero-shell beyt-search-first">
      <header className="site-header">
        <div className="header-inner">
          <a href="#top" className="brand" aria-label="Beyt home">Beyt</a>
          <nav className="header-nav" aria-label="Main navigation">
            <a href="#search" className="header-nav-link" aria-current="page">Explore rentals</a>
            <a href="#telegram" className="header-nav-link header-telegram-link">
              <span className="header-nav-icon"><MessageCircle size={14} aria-hidden="true" />Open in Telegram</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="page-wrap" id="top">
        <section className="hero clarity-home-hero" aria-labelledby="home-hero-title">
          <div>
            <div className="eyebrow">Homes to rent or buy across Egypt</div>
            <h1 id="home-hero-title">Find your place in Egypt.</h1>
            <p>Local guidance for renting or buying, wherever you’re looking.</p>
          </div>
        </section>

        <section className="search-panel clarity-search-panel" id="search" aria-label="Search homes across Egypt">
          <div className="clarity-intent-row">
            <div className="clarity-intent-tabs" role="tablist" aria-label="Choose whether to buy or rent">
              <button type="button" role="tab" aria-selected={intent === 'rent'} className={intent === 'rent' ? 'is-active' : ''} onClick={() => setIntent('rent')}>Rent</button>
              <button type="button" role="tab" aria-selected={intent === 'buy'} className={intent === 'buy' ? 'is-active' : ''} onClick={() => setIntent('buy')}>Buy</button>
            </div>
            {intent === 'buy' && <span className="clarity-intent-note">Ask about homes for sale across Egypt</span>}
          </div>

          <form className="clarity-location-row" role="search" onSubmit={(event) => event.preventDefault()}>
            <Search size={18} aria-hidden="true" />
            <input aria-label="City, area or compound" placeholder="City, area or compound" value={location} onChange={(event) => setLocation(event.target.value)} />
            <button className="clarity-search-submit" type="submit">{intent === 'rent' ? 'Search rentals' : 'Ask about buying'}<ArrowRight size={15} aria-hidden="true" /></button>
          </form>

          {intent === 'rent' ? (
            <div className="clarity-search-filters">
              <label className="clarity-quick-filter"><span>Bedrooms</span><select aria-label="Minimum bedrooms" defaultValue=""><option value="">Any</option><option>1 or more</option><option>2 or more</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Monthly total up to</span><select aria-label="Maximum monthly total" defaultValue=""><option value="">Any budget</option><option>EGP 30,000</option><option>EGP 50,000</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Minimum area</span><select aria-label="Minimum area" defaultValue=""><option value="">Any size</option><option>75 m²</option><option>100 m²</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter clarity-quick-filter--date"><span>Available by</span><span className="clarity-date-input-wrap"><CalendarDays size={13} aria-hidden="true" /><input type="date" aria-label="Available by date" /></span></label>
              <button type="button" className="clarity-filter-toggle"><SlidersHorizontal size={14} aria-hidden="true" />More filters<ChevronDown size={13} aria-hidden="true" /></button>
            </div>
          ) : (
            <p className="clarity-buyer-guidance">This preview shows sample rentals in Cairo, not sale listings. Share a preferred location to ask Beyt about buying.</p>
          )}
        </section>

        <section className="clarity-results" aria-label="Example homes">
          <div className="eyebrow">Cairo rental examples</div>
          <h2>Start with homes around Cairo.</h2>
          <p>Example listings are illustrative; confirm availability directly.</p>
        </section>
      </main>
    </div>
  );
}
