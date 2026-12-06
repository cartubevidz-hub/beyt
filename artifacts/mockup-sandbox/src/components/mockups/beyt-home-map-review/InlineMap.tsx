import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bath,
  BedDouble,
  CalendarDays,
  ChevronDown,
  Compass,
  Heart,
  Info,
  MapPin,
  MapPinned,
  Ruler,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import './_group.css';
import './InlineMap.css';

type Listing = {
  id: string;
  title: string;
  area: string;
  monthlyRent: number;
  monthlyFees: number;
  utilitiesEstimate: number;
  brokerFee: string;
  bedrooms: number;
  bathrooms: number;
  sqm: number;
  furnished: boolean;
  shortTerm: boolean;
  internetIncluded: boolean;
  sampleOnly: boolean;
  images: string[];
  summary: string;
  verifiedAt?: string;
  neighborhood: string;
  availableFrom?: string;
};

type Neighborhood = {
  name: string;
  expatFriendliness: string;
  noise: string;
  internetReliability: string;
  powerCuts: string;
  waterPressure: string;
  highlights: string;
};

const listings: Listing[] = [
  { id: 'zamalek-light', title: 'Furnished two-bedroom rental in Zamalek', area: 'Zamalek', neighborhood: 'Zamalek', monthlyRent: 42000, monthlyFees: 3500, utilitiesEstimate: 2800, brokerFee: 'One month rent, if applicable — confirm before any commitment', bedrooms: 2, bathrooms: 2, sqm: 132, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'A furnished two-bedroom apartment on a leafy Zamalek street, close to galleries, cafés and the river. Confirm current condition and included features directly.', verifiedAt: 'Example review · 12 May 2025' },
  { id: 'maadi-garden', title: 'Three-bedroom Maadi apartment with garden access', area: 'Maadi', neighborhood: 'Maadi', monthlyRent: 36000, monthlyFees: 2800, utilitiesEstimate: 3200, brokerFee: 'One month rent, if applicable — confirm before any commitment', bedrooms: 3, bathrooms: 2, sqm: 158, furnished: true, shortTerm: false, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg'], summary: 'A spacious apartment in leafy Maadi, with a practical family layout and access to everyday neighbourhood services. Confirm the garden arrangement and lease terms with the owner.', verifiedAt: 'Example review · 08 May 2025' },
  { id: 'new-cairo-suite', title: 'Furnished two-bedroom rental in New Cairo', area: 'New Cairo', neighborhood: 'New Cairo', monthlyRent: 29000, monthlyFees: 4200, utilitiesEstimate: 2400, brokerFee: 'No broker fee stated in this preview — verify directly', bedrooms: 2, bathrooms: 2, sqm: 118, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A newer apartment with practical building amenities and access to New Cairo offices. Confirm compound facilities, access rules and rental terms before proceeding.', verifiedAt: 'Example review · 16 May 2025' },
  { id: 'dokki-residence', title: 'Unfurnished one-bedroom rental in Dokki', area: 'Dokki', neighborhood: 'Dokki', monthlyRent: 24500, monthlyFees: 1900, utilitiesEstimate: 3100, brokerFee: 'One month rent, if applicable — confirm before any commitment', bedrooms: 1, bathrooms: 1, sqm: 86, furnished: false, shortTerm: false, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/cairo-interior.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A bright, unfurnished apartment in central Dokki with convenient access to universities, clinics and local shops. Confirm the unit condition, building services and lease terms directly.', verifiedAt: 'Example review · 03 May 2025' },
  { id: 'maadi-balcony', title: 'Furnished two-bedroom apartment in Maadi', area: 'Maadi', neighborhood: 'Maadi', monthlyRent: 33000, monthlyFees: 2500, utilitiesEstimate: 2900, brokerFee: 'One month rent, if applicable — confirm before any commitment', bedrooms: 2, bathrooms: 1, sqm: 109, furnished: true, shortTerm: true, internetIncluded: false, sampleOnly: true, images: ['/__mockup/images/zamalek-living.jpg', '/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg'], summary: 'A furnished apartment with a street-facing balcony in a quieter part of Maadi, close to local cafés. Verify the current condition, included services and rental terms with the owner.', verifiedAt: 'Example review · 19 May 2025' },
  { id: 'zamalek-studio', title: 'Compact furnished rental in Zamalek', area: 'Zamalek', neighborhood: 'Zamalek', monthlyRent: 27000, monthlyFees: 2200, utilitiesEstimate: 2300, brokerFee: 'One month rent, if applicable — confirm before any commitment', bedrooms: 1, bathrooms: 1, sqm: 72, furnished: true, shortTerm: true, internetIncluded: true, sampleOnly: true, images: ['/__mockup/images/newcairo-bedroom.jpg', '/__mockup/images/cairo-interior.jpg', '/__mockup/images/zamalek-living.jpg'], summary: 'A compact furnished apartment close to Zamalek’s shops, restaurants and riverside walks. Confirm the layout, included internet and current rental availability directly.', verifiedAt: 'Example review · 21 May 2025' },
];

const neighborhoods: Neighborhood[] = [
  { name: 'Zamalek', expatFriendliness: 'Very established international community', noise: 'Lively main roads; quieter residential side streets', internetReliability: 'Generally good; confirm provider and speed at address', powerCuts: 'Building backup varies by property', waterPressure: 'Ask about upper-floor pressure during tour', highlights: 'Walkable cafés, galleries, river paths and groceries; central island location.' },
  { name: 'Maadi', expatFriendliness: 'Long-standing international and family community', noise: 'Leafy residential pockets with calmer evenings', internetReliability: 'Multiple providers in many streets; check exact building', powerCuts: 'Generator provision differs by building', waterPressure: 'Typically property-specific; test taps during viewing', highlights: 'Green streets, international schools, family services and relaxed local cafés.' },
  { name: 'New Cairo', expatFriendliness: 'Growing international community, especially near compounds', noise: 'More spacious and generally quieter; traffic on key routes', internetReliability: 'Newer infrastructure in many compounds; verify contract options', powerCuts: 'Compound-level backup may be available; confirm scope', waterPressure: 'Compound systems vary; ask the management office', highlights: 'Newer compounds, malls and offices; car journeys are part of daily life.' },
  { name: 'Dokki', expatFriendliness: 'Central, mixed local and international residents', noise: 'Urban and active; quieter streets exist away from main avenues', internetReliability: 'Provider availability varies street by street', powerCuts: 'Confirm generator and lift backup with building', waterPressure: 'Building and floor dependent', highlights: 'Central transport links, universities, clinics and everyday neighbourhood shops.' },
];

const sampleAvailabilityDates: Record<string, string> = {
  'zamalek-light': '2026-10-15',
  'maadi-garden': '2026-10-20',
  'new-cairo-suite': '2026-10-12',
  'dokki-residence': '2026-10-06',
  'maadi-balcony': '2026-10-24',
  'zamalek-studio': '2026-10-09',
};
const money = (amount: number) => `EGP ${amount.toLocaleString('en-US')}`;
const compactMoney = (amount: number) => `EGP ${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)}`;
const total = (home: Listing) => home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;
const formatAvailabilityDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const availabilityLabel = (home: Listing) => {
  if (!home.availableFrom) return 'Availability to confirm';
  return `Example availability · ${formatAvailabilityDate(home.availableFrom)}`;
};

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#top" className="brand" aria-label="Beyt home">Beyt</a>
        <nav className="renter-nav" aria-label="Primary navigation">
          <a href="#top" className="renter-nav-link is-active" aria-current="page">Explore</a>
          <a href="#saved" className="renter-nav-link">Saved</a>
          <a href="#neighbourhoods" className="renter-nav-link">Contact</a>
        </nav>
        <nav className="header-nav" aria-label="Admin access">
          <a href="#manage" className="header-admin-link">Login</a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return <footer className="footer"><span>Beyt · A clearer view of Cairo’s rental and investment properties.</span><span>Preview experience · Property listings are stored in this browser only.</span></footer>;
}

function ListingCard({ home, saved, onSave }: { home: Listing; saved: boolean; onSave: (id: string) => void }) {
  return (
    <article className="property-card">
      <div className="card-image-wrap">
        <a href="#homes" aria-label={`View ${home.title}`}><img className="card-image" src={home.images[0]} alt={`Property preview for ${home.title}`} /></a>
        <span className="sample-pill"><span className="sample-dot" />{home.sampleOnly ? 'Sample preview' : 'Rental listing'}</span>
        <button aria-label={saved ? 'Remove from saved properties' : 'Save property'} aria-pressed={saved} className={`heart-button${saved ? ' is-saved' : ''}`} onClick={() => onSave(home.id)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="card-body">
        <div className="card-location"><MapPin size={12} />{home.area}{home.sqm ? <><span className="location-divider">·</span>{home.sqm} m²</> : null}</div>
        <a href="#homes" className="card-title-link">{home.title}</a>
        <div className="card-specs"><span><BedDouble size={13} />{home.bedrooms === 0 ? 'Studio' : `${home.bedrooms} bed`}</span><span><Bath size={13} />{home.bathrooms ? `${home.bathrooms} bath` : 'Baths —'}</span><span>{home.furnished ? 'Furnished' : 'Unfurnished'}</span></div>
        <div className="card-availability"><CalendarDays size={12} />{availabilityLabel(home)}</div>
        <div className="cost-row"><div><strong>{money(total(home))}</strong><span> / month est.</span><div className="cost-caption">Rent + building fees + utilities estimate</div></div><ArrowRight size={16} className="card-cost-arrow" /></div>
      </div>
    </article>
  );
}

export function InlineMap() {
  const [intent, setIntent] = useState<'buy' | 'rent'>('rent');
  const [area, setArea] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [minimumArea, setMinimumArea] = useState('');
  const [availableBy, setAvailableBy] = useState('');
  const [search, setSearch] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [short, setShort] = useState(false);
  const [internet, setInternet] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [showAllListings, setShowAllListings] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [mobileView, setMobileView] = useState<'map' | 'results'>('map');
  const [saved, setSaved] = useState<string[]>([]);

  const homeListings = useMemo(() => listings.map((home) => ({ ...home, availableFrom: sampleAvailabilityDates[home.id] })), []);
  const filtered = useMemo(() => intent === 'rent' ? homeListings.filter((home) =>
    (!area || home.area === area) &&
    (!maxBudget || total(home) <= Number(maxBudget)) &&
    (!bedrooms || home.bedrooms >= Number(bedrooms)) &&
    (!bathrooms || home.bathrooms >= Number(bathrooms)) &&
    (!minimumArea || home.sqm >= Number(minimumArea)) &&
    (!availableBy || Boolean(home.availableFrom && home.availableFrom <= availableBy)) &&
    (!furnished || home.furnished) &&
    (!short || home.shortTerm) &&
    (!internet || home.internetIncluded) &&
    (!search || `${home.title} ${home.area} ${home.summary} Cairo Egypt`.toLowerCase().includes(search.toLowerCase()))
  ) : [], [intent, area, maxBudget, bedrooms, bathrooms, minimumArea, availableBy, furnished, short, internet, search, homeListings]);
  const visibleListings = showAllListings ? filtered : filtered.slice(0, 2);

  useEffect(() => setShowAllListings(false), [intent, area, maxBudget, bedrooms, bathrooms, minimumArea, availableBy, furnished, short, internet, search]);
  useEffect(() => {
    if (!filtered.some((home) => home.id === selectedId)) setSelectedId(filtered[0]?.id || '');
  }, [filtered, selectedId]);

  const selectedHome = filtered.find((home) => home.id === selectedId) || filtered[0];
  const areaPositions: Record<string, { x: number; y: number }> = {
    Zamalek: { x: 53, y: 39 }, Dokki: { x: 43, y: 56 }, Maadi: { x: 61, y: 76 }, 'New Cairo': { x: 82, y: 47 },
  };
  const areaGroups = neighborhoods.flatMap((hood) => {
    const properties = filtered.filter((home) => home.area === hood.name);
    if (!properties.length) return [];
    const lowest = properties.reduce((current, candidate) => total(candidate) < total(current) ? candidate : current);
    return [{ hood, properties, lowest }];
  });
  const activeFilterCount = Number(Boolean(area)) + Number(Boolean(bedrooms)) + Number(Boolean(maxBudget)) + Number(Boolean(minimumArea)) + Number(Boolean(bathrooms)) + Number(Boolean(availableBy)) + Number(furnished) + Number(short) + Number(internet);
  const toggleSaved = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const clearFilters = () => {
    setArea(''); setMaxBudget(''); setBedrooms(''); setBathrooms(''); setMinimumArea(''); setAvailableBy(''); setSearch('');
    setFurnished(false); setShort(false); setInternet(false); setShowAllListings(false);
  };
  const selectArea = (name: string) => {
    setArea(name);
    const first = filtered.find((home) => home.area === name);
    if (first) setSelectedId(first.id);
    setMobileView('map');
  };
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (intent === 'rent') document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="beyt-home-map-review inline-map-variant">
      <Header />
      <main className="page-wrap beyt-home" id="top">
        <section className="hero clarity-home-hero">
          <div className="home-intro-copy">
            <h1 className="serif">Apartments for rent in Cairo</h1>
            <p>Compare monthly rent, fees and estimated utilities across Cairo.</p>
          </div>
        </section>
        <section className="search-panel clarity-search-panel" aria-label="Search homes across Egypt">
          <div className="clarity-intent-row">
            <div className="clarity-intent-tabs" role="tablist" aria-label="Choose whether to buy or rent">
              <button type="button" role="tab" aria-selected={intent === 'buy'} className={intent === 'buy' ? 'is-active' : ''} onClick={() => { setIntent('buy'); setFiltersOpen(false); }}>Buy</button>
              <button type="button" role="tab" aria-selected={intent === 'rent'} className={intent === 'rent' ? 'is-active' : ''} onClick={() => setIntent('rent')}>Rent</button>
            </div>
            {intent === 'buy' && <span className="clarity-intent-note">Ask about homes for sale across Egypt</span>}
          </div>
          <form className="clarity-location-row" role="search" onSubmit={handleSearch}>
            <Search size={18} aria-hidden="true" />
            <input aria-label="City, area or compound" placeholder="City, area or compound" value={search} onChange={(event) => setSearch(event.target.value)} />
            {intent === 'rent' && <button type="button" className={`clarity-filter-toggle${filtersOpen ? ' is-open' : ''}`} aria-expanded={filtersOpen} aria-controls="home-search-filters" onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={14} />Filters{activeFilterCount > 0 && <span className="clarity-filter-count">{activeFilterCount}</span>}<ChevronDown size={12} /></button>}
            <button className="clarity-search-submit" type="submit">{intent === 'rent' ? 'Search rentals' : 'Ask about buying'}<ArrowRight size={15} /></button>
          </form>
          {intent === 'rent' ? <>
            <div id="home-search-filters" className={`clarity-search-filters${filtersOpen ? ' is-open' : ''}`}>
              <label className="clarity-quick-filter"><span>Bedrooms</span><select aria-label="Minimum bedrooms" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Monthly total up to</span><select aria-label="Maximum monthly total" value={maxBudget} onChange={(event) => setMaxBudget(event.target.value)}><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Minimum area</span><select aria-label="Minimum area in square metres" value={minimumArea} onChange={(event) => setMinimumArea(event.target.value)}><option value="">Any size</option><option value="75">75 m²</option><option value="100">100 m²</option><option value="125">125 m²</option><option value="150">150 m²</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <div className="clarity-quick-filter clarity-quick-filter--date">
                <label htmlFor="rental-available-by">Available by</label>
                <div className="clarity-date-input-wrap"><CalendarDays size={13} aria-hidden="true" /><input id="rental-available-by" type="date" aria-label="Move-in date; show homes available on or before this date" value={availableBy} onChange={(event) => setAvailableBy(event.target.value)} />{availableBy && <button type="button" aria-label="Clear move-in date" onClick={() => setAvailableBy('')}><X size={12} /></button>}</div>
              </div>
            </div>
            {filtersOpen && <div className="clarity-filter-panel">
              <label className="clarity-filter-select"><span className="field-label">Bathrooms</span><select className="control" aria-label="Minimum bathrooms" value={bathrooms} onChange={(event) => setBathrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select></label>
              <label className="filter-chip"><input type="checkbox" checked={furnished} onChange={(event) => setFurnished(event.target.checked)} />Furnished</label>
              <label className="filter-chip"><input type="checkbox" checked={short} onChange={(event) => setShort(event.target.checked)} />Flexible lease terms</label>
              <label className="filter-chip"><input type="checkbox" checked={internet} onChange={(event) => setInternet(event.target.checked)} />Internet included</label>
              {activeFilterCount > 0 && <button type="button" className="clarity-clear-filters" onClick={clearFilters}>Clear all</button>}
            </div>}
          </> : <p className="clarity-buyer-guidance">This preview shows sample rentals in Cairo, not sale listings. Share your preferred location above to ask Beyt about buying anywhere in Egypt.</p>}
        </section>
        {intent === 'rent' && <section className="home-neighborhoods" id="neighbourhoods" aria-label="Explore Cairo neighborhoods">
          <div className="home-neighborhood-head"><h2>Explore by area</h2><button type="button" className="home-map-link" aria-expanded={mapOpen} aria-controls="area-inline-map" onClick={() => setMapOpen((open) => !open)}><MapPinned size={14} />{mapOpen ? 'Close map' : 'View map'}<ChevronDown size={13} /></button></div>
          <div className="neighborhood-chips">
            {neighborhoods.map((hood) => <button type="button" key={hood.name} className={`neighborhood-chip${area === hood.name ? ' is-active' : ''}`} onClick={() => selectArea(area === hood.name ? '' : hood.name)} aria-pressed={area === hood.name}>
              <span><strong>{hood.name}</strong><small>{filtered.filter((home) => home.area === hood.name).length} homes</small></span>
            </button>)}
          </div>
          {intent === 'rent' && filtered.length > 0 && <section id="area-inline-map" className={`home-map-discovery inline-map-discovery${mapOpen ? ' is-open' : ''}`} aria-label="Explore sample rentals by neighbourhood" hidden={!mapOpen}>
            <div className="inline-map-context">
              <div><span className="eyebrow">A little more local context</span><h3>Greater Cairo, by neighbourhood</h3></div>
              <p className="map-accuracy-note"><Info size={14} /><span><strong>Illustrative, not to scale.</strong> Approximate neighbourhood markers only; no exact addresses.</span></p>
            </div>
            {filtered.length > 0 && <div className="mobile-discovery-tabs" role="tablist" aria-label="Browse view">
              <button type="button" role="tab" aria-selected={mobileView === 'map'} className={mobileView === 'map' ? 'is-active' : ''} onClick={() => setMobileView('map')}><MapPin size={15} />Map</button>
              <button type="button" role="tab" aria-selected={mobileView === 'results'} className={mobileView === 'results' ? 'is-active' : ''} onClick={() => setMobileView('results')}>Matching rentals <span>{filtered.length}</span></button>
            </div>}
            <div className="discovery-layout">
              <section className={`illustrative-map${mobileView === 'results' ? ' mobile-hidden' : ''}`} aria-label="Illustrative Cairo rental map">
                <div className="map-topline"><span><MapPin size={13} /> Greater Cairo</span><span className="map-scale">Neighbourhood view</span></div>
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
                </div>
                {selectedHome && <article className="map-preview" aria-label={`Selected rental: ${selectedHome.title}`}>
                  <a href="#homes" className="map-preview-image-link" aria-label={`View ${selectedHome.title}`}><img src={selectedHome.images[0]} alt={`Property preview for ${selectedHome.title}`} /></a>
                  <div className="map-preview-body">
                    <div className="map-preview-head"><span className="eyebrow">{selectedHome.area} · Cairo</span><button className={`map-save-button${saved.includes(selectedHome.id) ? ' is-saved' : ''}`} type="button" onClick={() => toggleSaved(selectedHome.id)} aria-label={saved.includes(selectedHome.id) ? 'Remove selected rental from saved properties' : 'Save selected rental'} aria-pressed={saved.includes(selectedHome.id)}><Heart size={16} fill={saved.includes(selectedHome.id) ? 'currentColor' : 'none'} /></button></div>
                    <a href="#homes" className="map-preview-title">{selectedHome.title}</a>
                    <div className="map-preview-facts"><span><BedDouble size={13} />{selectedHome.bedrooms} bed</span><span><Bath size={13} />{selectedHome.bathrooms} bath</span><span><Ruler size={13} />{selectedHome.sqm} m²</span></div>
                    <div className="map-preview-availability"><CalendarDays size={11} />{availabilityLabel(selectedHome)}</div>
                    <div className="map-preview-price"><strong>{money(total(selectedHome))}</strong><span>EGP/month estimate</span></div>
                  </div>
                </article>}
              </section>
              <section className={`matching-panel${mobileView === 'map' ? ' mobile-hidden' : ''}`} aria-label="Matching Cairo rental properties">
                <div className="matching-panel-heading"><div><h3>Matching rentals</h3></div><span>{filtered.length} found</span></div>
                <div className="matching-list">
                  {filtered.map((home) => <button type="button" key={home.id} className={`matching-row${selectedHome?.id === home.id ? ' is-selected' : ''}`} onClick={() => { setSelectedId(home.id); setMobileView('map'); }} aria-pressed={selectedHome?.id === home.id}>
                    <img src={home.images[0]} alt="" />
                    <span className="matching-row-copy"><span className="matching-area">{home.area}{home.sqm ? ` · ${home.sqm} m²` : ''}</span><strong>{home.title}</strong><span className="matching-facts">{home.bedrooms === 0 ? 'Studio' : `${home.bedrooms} bed`} <i /> {home.bathrooms ? `${home.bathrooms} bath` : 'Baths —'}</span><span className="matching-availability"><CalendarDays size={11} />{availabilityLabel(home)}</span><span className="matching-cost">{money(total(home))}<small> / month est.</small></span></span><ArrowRight size={15} className="matching-arrow" />
                  </button>)}
                </div>
                <p className="matching-footnote">Monthly estimate combines rent, building fees and estimated utilities. Confirm details directly.</p>
              </section>
            </div>
          </section>}
        </section>}
        <section id="homes" className="clarity-results map-discovery">
          <div className="section-head"><div>{intent === 'rent' ? <h2 className="serif">Homes in Cairo</h2> : <><div className="eyebrow">Egypt-wide buyer enquiry</div><h2 className="serif">Tell us where you’d like to buy.</h2></>}</div></div>
          {intent === 'rent' && filtered.length > 0 && <div className="home-feed-meta"><span>{visibleListings.length} of {filtered.length} sample homes in Cairo</span><span className="home-preview-disclosure"><Info size={13} />Estimated totals include fees &amp; utilities; confirm availability</span></div>}
          {intent === 'rent' && filtered.length > 0 && <div className="listing-grid home-listing-grid">{visibleListings.map((home) => <ListingCard key={home.id} home={home} saved={saved.includes(home.id)} onSave={toggleSaved} />)}</div>}
          {intent === 'rent' && filtered.length > 2 && <button type="button" className="home-show-more" aria-expanded={showAllListings} onClick={() => setShowAllListings((showing) => !showing)}>{showAllListings ? 'Show fewer homes' : `See all ${filtered.length} homes`}<ChevronDown size={14} aria-hidden="true" /></button>}
          {intent === 'buy' ? <div className="empty-state map-empty-state clarity-buyer-state"><Compass size={25} /><h2>Looking to buy a home in Egypt?</h2><p>Sale listings aren’t included in this preview. Share a city or area with Beyt to ask about buying opportunities.</p><button type="button" className="primary-button" onClick={() => {}}>Ask Beyt about buying<ArrowRight size={15} /></button></div> : filtered.length === 0 ? <div className="empty-state map-empty-state"><Compass size={25} /><h2>No sample rentals match these filters</h2><p>{availableBy ? `No listings with a recorded availability date on or before ${formatAvailabilityDate(availableBy)} match. Example dates are illustrative; ask Beyt to confirm current options.` : 'The sample homes shown here are in Cairo. Ask Beyt about rentals in other areas across Egypt.'}</p><div className="clarity-empty-actions"><button type="button" className="secondary-button" onClick={clearFilters}>Clear search</button><button type="button" className="primary-button" onClick={() => {}}>Ask about this area<ArrowRight size={15} /></button></div></div> : null}
        </section>
        <Footer />
      </main>
    </div>
  );
}
