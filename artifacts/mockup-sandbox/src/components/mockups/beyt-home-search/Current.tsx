import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Bookmark,
  ChevronDown,
  Compass,
  Heart,
  MapPin,
  Ruler,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import './_group.css';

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
  images: string[];
  summary: string;
};

type Neighborhood = {
  name: string;
  highlights: string;
};

const listings: Listing[] = [
  { id: 'zamalek-light', title: 'Furnished two-bedroom rental in Zamalek', area: 'Zamalek', monthlyRent: 42000, monthlyFees: 3500, utilitiesEstimate: 2800, bedrooms: 2, bathrooms: 2, sqm: 132, furnished: true, shortTerm: true, internetIncluded: true, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'A furnished two-bedroom apartment on a leafy Zamalek street, close to galleries, cafés and the river.' },
  { id: 'maadi-garden', title: 'Three-bedroom Maadi apartment with garden access', area: 'Maadi', monthlyRent: 36000, monthlyFees: 2800, utilitiesEstimate: 3200, bedrooms: 3, bathrooms: 2, sqm: 158, furnished: true, shortTerm: false, internetIncluded: false, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'A spacious apartment in leafy Maadi, with a practical family layout and access to everyday neighbourhood services.' },
  { id: 'new-cairo-suite', title: 'Furnished two-bedroom rental in New Cairo', area: 'New Cairo', monthlyRent: 29000, monthlyFees: 4200, utilitiesEstimate: 2400, bedrooms: 2, bathrooms: 2, sqm: 118, furnished: true, shortTerm: true, internetIncluded: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A newer apartment with practical building amenities and access to New Cairo offices.' },
  { id: 'dokki-residence', title: 'Unfurnished one-bedroom rental in Dokki', area: 'Dokki', monthlyRent: 24500, monthlyFees: 1900, utilitiesEstimate: 3100, bedrooms: 1, bathrooms: 1, sqm: 86, furnished: false, shortTerm: false, internetIncluded: false, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A bright, unfurnished apartment in central Dokki with convenient access to universities, clinics and local shops.' },
  { id: 'maadi-balcony', title: 'Furnished two-bedroom apartment in Maadi', area: 'Maadi', monthlyRent: 33000, monthlyFees: 2500, utilitiesEstimate: 2900, bedrooms: 2, bathrooms: 1, sqm: 109, furnished: true, shortTerm: true, internetIncluded: false, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg'], summary: 'A furnished apartment with a street-facing balcony in a quieter part of Maadi, close to local cafés.' },
  { id: 'zamalek-studio', title: 'Compact furnished rental in Zamalek', area: 'Zamalek', monthlyRent: 27000, monthlyFees: 2200, utilitiesEstimate: 2300, bedrooms: 1, bathrooms: 1, sqm: 72, furnished: true, shortTerm: true, internetIncluded: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A compact furnished apartment close to Zamalek’s shops, restaurants and riverside walks.' },
];

const neighborhoods: Neighborhood[] = [
  { name: 'Zamalek', highlights: 'Walkable cafés, galleries, river paths and groceries.' },
  { name: 'Maadi', highlights: 'Green streets, family services and relaxed local cafés.' },
  { name: 'New Cairo', highlights: 'Newer compounds, malls and offices.' },
  { name: 'Dokki', highlights: 'Universities, clinics and everyday neighbourhood shops.' },
];

const total = (home: Listing) => home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;
const money = (amount: number) => `EGP ${amount.toLocaleString('en-US')}`;
const compactMoney = (amount: number) => `EGP ${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)}`;

function CurrentHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#top" className="brand" aria-label="Beyt home">Beyt</a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#top" className="header-nav-link" aria-current="page">Explore rentals</a>
          <a href="#saved" className="header-nav-link header-secondary-link"><span className="header-nav-icon"><Bookmark size={15} />Saved</span></a>
          <a href="#neighbourhoods" className="header-nav-link header-secondary-link"><span className="header-nav-icon"><MapPin size={15} />Neighbourhoods</span></a>
          <a href="#manage" className="header-admin-link">Manage properties</a>
        </nav>
      </div>
    </header>
  );
}

export function Current() {
  const [area, setArea] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [search, setSearch] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [short, setShort] = useState(false);
  const [internet, setInternet] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [saved, setSaved] = useState<string[]>([]);
  const [mobileView, setMobileView] = useState<'map' | 'results'>('map');

  const filtered = useMemo(() => listings.filter((home) =>
    (!area || home.area === area) &&
    (!maxBudget || total(home) <= Number(maxBudget)) &&
    (!bedrooms || home.bedrooms >= Number(bedrooms)) &&
    (!furnished || home.furnished) &&
    (!short || home.shortTerm) &&
    (!internet || home.internetIncluded) &&
    (!search || `${home.title} ${home.area} ${home.summary}`.toLowerCase().includes(search.toLowerCase()))
  ), [area, maxBudget, bedrooms, furnished, short, internet, search]);

  useEffect(() => {
    if (!filtered.some((home) => home.id === selectedId)) setSelectedId(filtered[0]?.id || '');
  }, [filtered, selectedId]);

  const selectedHome = filtered.find((home) => home.id === selectedId) || filtered[0];
  const areaPositions: Record<string, { x: number; y: number }> = {
    Zamalek: { x: 53, y: 39 },
    Dokki: { x: 43, y: 56 },
    Maadi: { x: 61, y: 76 },
    'New Cairo': { x: 82, y: 47 },
  };
  const areaGroups = neighborhoods.flatMap((hood) => {
    const properties = filtered.filter((home) => home.area === hood.name);
    if (!properties.length) return [];
    const lowest = properties.reduce((current, candidate) => total(candidate) < total(current) ? candidate : current);
    return [{ hood, properties, lowest }];
  });
  const activeFilters = Number(Boolean(bedrooms)) + Number(furnished) + Number(short) + Number(internet);
  const toggleSaved = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const clearFilters = () => {
    setArea('');
    setMaxBudget('');
    setBedrooms('');
    setSearch('');
    setFurnished(false);
    setShort(false);
    setInternet(false);
  };
  const selectArea = (name: string) => {
    setArea(name);
    const first = filtered.find((home) => home.area === name);
    if (first) setSelectedId(first.id);
    setMobileView('map');
  };

  return (
    <div className="beyt-home-current">
      <CurrentHeader />
      <main className="page-wrap" id="top">
        <section className="hero clarity-home-hero">
          <div>
            <div className="eyebrow">Cairo rentals &amp; investment properties</div>
            <h1 className="serif">Property decisions, made clearer.</h1>
            <p>Explore residential rentals and investment properties across Cairo. Compare locations, key features and estimated rental costs, and verify every figure before you commit.</p>
          </div>
        </section>
        <section className="search-panel clarity-search-panel" aria-label="Search sample rental properties">
          <div className="clarity-search-row">
            <label className="clarity-field"><span className="field-label">Neighbourhood</span><select className="control" aria-label="Choose neighbourhood" value={area} onChange={(event) => setArea(event.target.value)}><option value="">Anywhere in Cairo</option>{neighborhoods.map((neighborhood) => <option key={neighborhood.name} value={neighborhood.name}>{neighborhood.name}</option>)}</select></label>
            <label className="clarity-field"><span className="field-label">Monthly total up to</span><select className="control" aria-label="Choose maximum monthly total" value={maxBudget} onChange={(event) => setMaxBudget(event.target.value)}><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select></label>
            <label className="clarity-field clarity-query-field"><span className="field-label">Search properties</span><span className="clarity-query-input"><Search size={15} /><input aria-label="Search by area or property detail" placeholder="Area or property detail" value={search} onChange={(event) => setSearch(event.target.value)} /></span></label>
            <button className={`clarity-filter-toggle${filtersOpen ? ' is-open' : ''}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={16} />Filters{activeFilters > 0 && <span className="clarity-filter-count">{activeFilters}</span>}<ChevronDown size={14} /></button>
          </div>
          {filtersOpen && <div className="clarity-filter-panel">
            <label className="clarity-filter-select"><span>Bedrooms</span><select className="control" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select></label>
            <label className="filter-chip"><input type="checkbox" checked={furnished} onChange={(event) => setFurnished(event.target.checked)} />Furnished</label>
            <label className="filter-chip"><input type="checkbox" checked={short} onChange={(event) => setShort(event.target.checked)} />Flexible lease terms</label>
            <label className="filter-chip"><input type="checkbox" checked={internet} onChange={(event) => setInternet(event.target.checked)} />Internet included</label>
            {activeFilters > 0 && <button className="clarity-clear-filters" onClick={clearFilters}>Clear all</button>}
          </div>}
        </section>
        <section className="clarity-results map-discovery">
          <div className="section-head"><div><div className="eyebrow">Cairo property listings</div><h2 className="serif">Find your place, area by area.</h2></div><div className="clarity-results-actions"><a href="#saved" className="clarity-saved-link"><Bookmark size={13} />Saved properties{saved.length > 0 && <span className="clarity-saved-count">{saved.length}</span>}</a><span className="results-meta">{filtered.length} matching {filtered.length === 1 ? 'rental' : 'rentals'}</span></div></div>
          <div className="clarity-sample-notice"><span />Preview only: sample rentals are illustrative. Listings created in the property workspace stay in this browser and are not published.</div>
          <div className="mobile-discovery-tabs" role="tablist" aria-label="Browse view">
            <button type="button" role="tab" aria-selected={mobileView === 'map'} className={mobileView === 'map' ? 'is-active' : ''} onClick={() => setMobileView('map')}><MapPin size={15} />Map</button>
            <button type="button" role="tab" aria-selected={mobileView === 'results'} className={mobileView === 'results' ? 'is-active' : ''} onClick={() => setMobileView('results')}>Matching rentals <span>{filtered.length}</span></button>
          </div>
          {filtered.length ? <div className="discovery-layout">
            <section className={`illustrative-map${mobileView === 'results' ? ' mobile-hidden' : ''}`} aria-label="Illustrative Cairo neighbourhood map">
              <div className="map-topline"><span><MapPin size={13} />Greater Cairo</span><span className="map-scale">Neighbourhood view</span></div>
              <div className="map-canvas">
                <div className="map-river" aria-hidden="true" />
                <div className="map-roads map-road-a" aria-hidden="true" /><div className="map-roads map-road-b" aria-hidden="true" /><div className="map-roads map-road-c" aria-hidden="true" />
                <div className="map-grid-lines" aria-hidden="true" />
                <span className="map-city-label city-label-center">CAIRO</span><span className="map-city-label city-label-east">EAST CAIRO</span><span className="map-city-label city-label-south">SOUTH</span>
                {neighborhoods.map((hood) => {
                  const count = filtered.filter((home) => home.area === hood.name).length;
                  const point = areaPositions[hood.name];
                  return <button type="button" key={hood.name} className={`map-area-label${area === hood.name ? ' is-active' : ''}${count ? '' : ' is-muted'}`} style={{ left: `${point.x}%`, top: `${point.y}%` }} onClick={() => selectArea(hood.name)} aria-label={`Show ${count} matching properties in ${hood.name}`}><span>{hood.name}</span>{count > 1 && <small>{count}</small>}</button>;
                })}
                {areaGroups.map(({ hood, properties, lowest }) => {
                  const point = areaPositions[hood.name];
                  const isSelectedArea = selectedHome?.area === hood.name;
                  return <button type="button" key={`price-${hood.name}`} className={`map-price-marker${isSelectedArea ? ' is-selected' : ''}`} style={{ left: `${Math.min(point.x + 5, 87)}%`, top: `${Math.min(point.y + 8, 86)}%` }} onClick={() => setSelectedId(lowest.id)} aria-label={`Select rentals in ${hood.name}: ${properties.length} matching, from ${compactMoney(total(lowest))} per month estimate`} aria-pressed={isSelectedArea}><MapPin size={12} /><span>From {compactMoney(total(lowest))} /mo</span><small>{properties.length}</small></button>;
                })}
                <div className="map-disclosure"><strong>Illustrative, not to scale</strong><span>Approximate neighbourhood markers only; no exact addresses. Marker prices are EGP/month estimates.</span></div>
              </div>
              {selectedHome && <article className="map-preview">
                <a href="#homes" className="map-preview-image-link"><img src={selectedHome.images[0]} alt={`Sample interior for ${selectedHome.title}`} /></a>
                <div className="map-preview-body">
                  <div className="map-preview-head"><span className="eyebrow">{selectedHome.area} · Cairo</span><button className={`map-save-button${saved.includes(selectedHome.id) ? ' is-saved' : ''}`} type="button" onClick={() => toggleSaved(selectedHome.id)} aria-label={saved.includes(selectedHome.id) ? 'Remove selected rental from saved properties' : 'Save selected rental'} aria-pressed={saved.includes(selectedHome.id)}><Heart size={16} fill={saved.includes(selectedHome.id) ? 'currentColor' : 'none'} /></button></div>
                  <a href="#homes" className="map-preview-title">{selectedHome.title}</a>
                  <div className="map-preview-facts"><span><BedDouble size={13} />{selectedHome.bedrooms} bed</span><span><Bath size={13} />{selectedHome.bathrooms} bath</span><span><Ruler size={13} />{selectedHome.sqm} m²</span></div>
                  <div className="map-preview-price"><strong>{money(total(selectedHome))}</strong><span>EGP/month estimate</span></div>
                </div>
              </article>}
            </section>
            <section className={`matching-panel${mobileView === 'map' ? ' mobile-hidden' : ''}`} aria-label="Matching rental properties">
              <div className="matching-panel-heading"><div><span className="eyebrow">The shortlist</span><h3>Matching rentals</h3></div><span>{filtered.length} found</span></div>
              <div className="matching-list">
                {filtered.map((home) => <button type="button" key={home.id} className={`matching-row${selectedHome?.id === home.id ? ' is-selected' : ''}`} onClick={() => { setSelectedId(home.id); setMobileView('map'); }} aria-pressed={selectedHome?.id === home.id}>
                  <img src={home.images[0]} alt="" />
                  <span className="matching-row-copy"><span className="matching-area">{home.area} · {home.sqm} m²</span><strong>{home.title}</strong><span className="matching-facts">{home.bedrooms} bed <i /> {home.bathrooms} bath</span><span className="matching-cost">{money(total(home))}<small> / month est.</small></span></span><ArrowRight size={15} className="matching-arrow" />
                </button>)}
              </div>
              <p className="matching-footnote">Monthly estimate combines rent, building fees and estimated utilities. Confirm details directly.</p>
            </section>
          </div> : <div className="empty-state map-empty-state"><Compass size={25} /><h2>No properties match these filters</h2><p>Try a higher monthly budget or remove a filter to see rentals on the map.</p><button className="secondary-button" onClick={clearFilters}>Clear search</button></div>}
        </section>
        <footer className="footer"><span>Beyt · A clearer view of Cairo’s rental and investment properties.</span><span>Preview experience · Property listings are stored in this browser only.</span></footer>
      </main>
    </div>
  );
}
