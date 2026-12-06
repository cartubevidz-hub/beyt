import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, Route, Switch, useLocation, useRoute } from 'wouter';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  Check,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Compass,
  Heart,
  Info,
  MapPin,
  MapPinned,
  Menu,
  BedDouble,
  Bath,
  Ruler,
  Sofa,
  Snowflake,
  Wifi,
  MessageCircle,
  Search,
  Send,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import AdminPanel, { type ManagedListingRecord } from './features/admin/AdminPanel';
import AboutPage from './features/about/AboutPage';
import ContactWizard from './features/about/ContactWizard';
import { mediaUrl } from './lib/media-url';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './components/ui/dialog';

type Listing = {
  id: string; title: string; area: string; monthlyRent: number; monthlyFees: number; utilitiesEstimate: number;
  brokerFee: string; bedrooms: number; bathrooms: number; sqm: number; floor?: number; furnished: boolean; shortTerm: boolean;
  internetIncluded: boolean; airConditioning?: boolean; elevator?: boolean; videoId?: string; videoCover?: string; videoUrl?: string;
  sampleOnly: boolean; localDemo?: boolean; images: string[]; summary: string; rules: string[];
  verifiedAt?: string; neighborhood: string; availableFrom?: string;
};
type Neighborhood = { name: string; expatFriendliness: string; noise: string; internetReliability: string; powerCuts: string; waterPressure: string; highlights: string };
type TelegramMiniAppApi = {
  initData: string;
  ready: () => void;
  expand: () => void;
  isVersionAtLeast?: (version: string) => boolean;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  openTelegramLink?: (url: string) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
  };
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramMiniAppApi };
  }
}

const listings: Listing[] = [];

const neighborhoods: Neighborhood[] = [
  { name:'Zamalek', expatFriendliness:'Very established international community', noise:'Lively main roads; quieter residential side streets', internetReliability:'Generally good; confirm provider and speed at address', powerCuts:'Building backup varies by property', waterPressure:'Ask about upper-floor pressure during tour', highlights:'Walkable cafés, galleries, river paths and groceries; central island location.' },
  { name:'Maadi', expatFriendliness:'Long-standing international and family community', noise:'Leafy residential pockets with calmer evenings', internetReliability:'Multiple providers in many streets; check exact building', powerCuts:'Generator provision differs by building', waterPressure:'Typically property-specific; test taps during viewing', highlights:'Green streets, international schools, family services and relaxed local cafés.' },
  { name:'New Cairo', expatFriendliness:'Growing international community, especially near compounds', noise:'More spacious and generally quieter; traffic on key routes', internetReliability:'Newer infrastructure in many compounds; verify contract options', powerCuts:'Compound-level backup may be available; confirm scope', waterPressure:'Compound systems vary; ask the management office', highlights:'Newer compounds, malls and offices; car journeys are part of daily life.' },
  { name:'Dokki', expatFriendliness:'Central, mixed local and international residents', noise:'Urban and active; quieter streets exist away from main avenues', internetReliability:'Provider availability varies street by street', powerCuts:'Confirm generator and lift backup with building', waterPressure:'Building and floor dependent', highlights:'Central transport links, universities, clinics and everyday neighbourhood shops.' },
];

const money = (amount: number) => `EGP ${amount.toLocaleString('en-US')}`;
const compactMoney = (amount: number) => `EGP ${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)}`;
const total = (home: Listing) => home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;
const formatAvailabilityDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const availabilityLabel = (home: Listing) => {
  if (!home.availableFrom) return 'Availability to confirm';
  const prefix = home.sampleOnly ? 'Example availability' : home.localDemo ? 'Entered availability' : 'Available from';
  return `${prefix} · ${formatAvailabilityDate(home.availableFrom)}`;
};
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone';
const brokerTelegramUsername = 'ibr_qm';

function brokerChatUrl(message: string) {
  const query = new URLSearchParams({ text: message });
  return `https://t.me/${brokerTelegramUsername}?${query.toString()}`;
}

function openBrokerChat(message: string) {
  const url = brokerChatUrl(message);
  const telegram = window.Telegram?.WebApp;
  if (telegram?.initData && typeof telegram.openTelegramLink === 'function') {
    telegram.openTelegramLink(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

function Header({ showRenterNav }: { showRenterNav: boolean }) {
  const [location] = useLocation();
  const adminActive = location === '/admin' || location.startsWith('/admin/');

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Beyt home">Beyt</Link>
        {showRenterNav && <MobileRenterNav location={location} includeLogin />}
        <nav className="header-nav" aria-label="Admin access">
          <Link href="/admin" className="header-admin-link" aria-current={adminActive ? 'page' : undefined}>Login</Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return <footer className="footer"><span>Beyt · A clearer view of Cairo’s rental and investment properties.</span><span>Listings are reviewed before publishing. Confirm current availability with Beyt.</span></footer>;
}

function ListingCard({ home, saved, onSave }: { home: Listing; saved: boolean; onSave: (id: string) => void }) {
  return (
    <article className="property-card">
      <div className="card-image-wrap">
        <Link href={`/listing/${home.id}`} aria-label={`View ${home.title}`}><img className="card-image" src={home.images[0] || home.videoCover || ''} alt={`Property preview for ${home.title}`} /></Link>
        {!home.sampleOnly && (
          <span className="sample-pill"><span className="sample-dot" />{home.localDemo ? 'Local demo' : 'Rental listing'}</span>
        )}
        <button aria-label={saved ? 'Remove from saved properties' : 'Save property'} aria-pressed={saved} className={`heart-button${saved ? ' is-saved' : ''}`} onClick={() => onSave(home.id)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="card-body">
        <div className="card-location"><MapPin size={12} />{home.area}{home.sqm ? <><span className="location-divider">·</span>{home.sqm} m²</> : null}</div>
        <Link href={`/listing/${home.id}`} className="card-title-link">{home.title}</Link>
        <div className="card-specs"><span><BedDouble size={13} />{home.bedrooms === 0 ? 'Studio' : `${home.bedrooms} bed`}</span><span><Bath size={13} />{home.bathrooms ? `${home.bathrooms} bath` : 'Baths —'}</span><span>{home.furnished ? 'Furnished' : home.localDemo ? 'Furnishing —' : 'Unfurnished'}</span></div>
        <div className="card-availability"><CalendarDays size={12} />{availabilityLabel(home)}</div>
        <div className="cost-row"><div><strong>{money(total(home))}</strong><span> / month est.</span><div className="cost-caption">Rent + building fees + utilities estimate</div></div><ArrowRight size={16} className="card-cost-arrow" /></div>
      </div>
    </article>
  );
}

function HomePage({ saved, onSave, homeListings, isTelegramMiniApp, listingError }: { saved: string[]; onSave: (id: string) => void; homeListings: Listing[]; isTelegramMiniApp: boolean; listingError: string }) {
  const [intent, setIntent] = useState<'buy' | 'rent'>('rent');
  const [area, setArea] = useState(() => new URLSearchParams(window.location.search).get('area') || '');
  const [maxBudget, setMaxBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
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
  const filtered = useMemo(() => intent === 'rent' ? homeListings.filter((home) =>
    (!area || home.area === area) &&
    (!maxBudget || total(home) <= Number(maxBudget)) &&
    (!bedrooms || home.bedrooms >= Number(bedrooms)) &&
    (!bathrooms || home.bathrooms >= Number(bathrooms)) &&
    (!availableBy || Boolean(home.availableFrom && home.availableFrom <= availableBy)) &&
    (!furnished || home.furnished) &&
    (!short || home.shortTerm) &&
    (!internet || home.internetIncluded) &&
    (!search || `${home.title} ${home.area} ${home.summary} Cairo Egypt`.toLowerCase().includes(search.toLowerCase()))
  ) : [], [intent, area, maxBudget, bedrooms, bathrooms, availableBy, furnished, short, internet, search, homeListings]);
  const visibleListings = showAllListings ? filtered : filtered.slice(0, 2);
  useEffect(() => {
    setShowAllListings(false);
  }, [intent, area, maxBudget, bedrooms, bathrooms, availableBy, furnished, short, internet, search]);
  useEffect(() => {
    if (!filtered.some((home) => home.id === selectedId)) setSelectedId(filtered[0]?.id || '');
  }, [filtered, selectedId]);
  const selectedHome = filtered.find((home) => home.id === selectedId) || filtered[0];
  const selectArea = (name: string) => {
    setArea(name);
    const first = filtered.find((home) => home.area === name);
    if (first) setSelectedId(first.id);
    setMobileView('map');
  };
  const areaPositions: Record<string, { x: number; y: number }> = {
    Zamalek: { x: 53, y: 39 }, Dokki: { x: 43, y: 56 }, Maadi: { x: 61, y: 76 }, 'New Cairo': { x: 82, y: 47 },
  };
  const areaGroups = neighborhoods.flatMap((hood) => {
    const properties = filtered.filter((home) => home.area === hood.name);
    if (properties.length === 0) return [];
    const lowest = properties.reduce((current, candidate) => total(candidate) < total(current) ? candidate : current);
    return [{ hood, properties, lowest }];
  });
  const activeFilterCount = Number(Boolean(area)) + Number(Boolean(bedrooms)) + Number(Boolean(maxBudget)) + Number(Boolean(bathrooms)) + Number(Boolean(availableBy)) + Number(furnished) + Number(short) + Number(internet);
  const clearFilters = () => {
    setArea(''); setMaxBudget(''); setBedrooms(''); setBathrooms(''); setAvailableBy(''); setSearch('');
    setFurnished(false); setShort(false); setInternet(false); setShowAllListings(false);
  };
  const openBuyerInquiry = () => {
    const preferredLocation = search.trim();
    const locationText = preferredLocation ? ` in ${preferredLocation}` : ' anywhere in Egypt';
    openBrokerChat(`Hi Muhammad, I'm looking to buy a residential home${locationText}. Could you help me explore current options?`);
  };
  const openRentalInquiry = () => {
    const preferredLocation = search.trim();
    const locationText = preferredLocation ? ` around ${preferredLocation}` : ' in another area of Egypt';
    const dateText = availableBy ? ` I’m looking to move in by ${formatAvailabilityDate(availableBy)}.` : '';
    openBrokerChat(`Hi Muhammad, I'm looking to rent a residential home${locationText}.${dateText} Could you help me find current options?`);
  };
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (intent === 'buy') {
      openBuyerInquiry();
      return;
    }
    document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <main className="page-wrap beyt-home">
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
          {intent === 'rent' && <button type="button" className={`clarity-filter-toggle${filtersOpen ? ' is-open' : ''}`} aria-expanded={filtersOpen} aria-controls="home-search-filters" data-testid="button-toggle-home-filters" onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={14} />Filters{activeFilterCount > 0 && <span className="clarity-filter-count">{activeFilterCount}</span>}<ChevronDown size={12} /></button>}
          <button className="clarity-search-submit" type="submit">{intent === 'rent' ? 'Search rentals' : 'Ask about buying'}<ArrowRight size={15} /></button>
        </form>
        {intent === 'rent' ? <>
          <div id="home-search-filters" className={`clarity-search-filters${filtersOpen ? ' is-open' : ''}`}>
            <label className="clarity-quick-filter"><span>Bedrooms</span><select aria-label="Minimum bedrooms" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select><ChevronDown size={13} aria-hidden="true" /></label>
            <label className="clarity-quick-filter"><span>Monthly total up to</span><select aria-label="Maximum monthly total" value={maxBudget} onChange={(event) => setMaxBudget(event.target.value)}><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select><ChevronDown size={13} aria-hidden="true" /></label>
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
        </> : <p className="clarity-buyer-guidance">Sale listings aren’t displayed yet. Share your preferred location above to ask Beyt about buying anywhere in Egypt.</p>}
      </section>
      {intent === 'rent' && homeListings.length > 0 && <section className="home-neighborhoods" aria-label="Explore Cairo neighborhoods">
        <div className="home-neighborhood-head"><h2>Explore by area</h2><button type="button" className="home-map-link" onClick={() => { setMapOpen(true); document.getElementById('map-discovery')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><MapPinned size={14} />View map<ArrowRight size={13} /></button></div>
        <div className="neighborhood-chips">
          {neighborhoods.map((hood) => <button type="button" key={hood.name} className={`neighborhood-chip${area === hood.name ? ' is-active' : ''}`} onClick={() => selectArea(area === hood.name ? '' : hood.name)} aria-pressed={area === hood.name} data-testid={`button-area-${hood.name.toLowerCase().replace(/\s+/g, '-')}`}>
            <span><strong>{hood.name}</strong><small>{filtered.filter((home) => home.area === hood.name).length} homes</small></span>
          </button>)}
        </div>
      </section>}
      <section id="homes" className="clarity-results map-discovery">
        <div className="section-head"><div>{intent === 'rent' ? <h2 className="serif">Homes in Cairo</h2> : <><div className="eyebrow">Egypt-wide buyer enquiry</div><h2 className="serif">Tell us where you’d like to buy.</h2></>}</div></div>
        {intent === 'rent' && filtered.length > 0 && <div className="home-feed-meta"><span>{visibleListings.length} of {filtered.length} homes in Cairo</span><span className="home-preview-disclosure"><Info size={13} />Estimated totals include fees &amp; utilities; confirm availability</span></div>}
        {intent === 'rent' && filtered.length > 0 && <div className="listing-grid home-listing-grid">{visibleListings.map((home) => <ListingCard key={home.id} home={home} saved={saved.includes(home.id)} onSave={onSave} />)}</div>}
        {intent === 'rent' && filtered.length > 2 && <button type="button" className="home-show-more" aria-expanded={showAllListings} data-testid="button-toggle-home-listings" onClick={() => setShowAllListings((showing) => !showing)}>{showAllListings ? 'Show fewer homes' : `See all ${filtered.length} homes`}<ChevronDown size={14} aria-hidden="true" /></button>}
        {intent === 'rent' && mapOpen && <div className="mobile-discovery-tabs" role="tablist" aria-label="Browse view">
          <button type="button" role="tab" aria-selected={mobileView === 'map'} className={mobileView === 'map' ? 'is-active' : ''} onClick={() => setMobileView('map')} data-testid="tab-map-view"><MapPin size={15} />Map</button>
          <button type="button" role="tab" aria-selected={mobileView === 'results'} className={mobileView === 'results' ? 'is-active' : ''} onClick={() => setMobileView('results')} data-testid="tab-results-view">Matching rentals <span>{filtered.length}</span></button>
        </div>}
        {intent === 'buy' ? <div className="empty-state map-empty-state clarity-buyer-state"><Compass size={25} /><h2>Looking to buy a home in Egypt?</h2><p>Sale listings aren’t displayed yet. Share a city or area with Beyt to ask about buying opportunities.</p><button type="button" className="primary-button" onClick={openBuyerInquiry}>Ask Beyt about buying<ArrowRight size={15} /></button></div> : filtered.length ? <div id="map-discovery" className={`home-map-discovery${mapOpen ? ' is-open' : ''}`}><div className="home-map-heading"><div><span className="eyebrow">A little more local context</span><h3>Browse homes on the map</h3></div><button type="button" className="home-map-link" onClick={() => setMapOpen((open) => !open)} aria-expanded={mapOpen}>{mapOpen ? 'Close map' : 'Open map'}<ChevronDown size={14} /></button></div>
          {mapOpen && <div className="discovery-layout">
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
                return <button type="button" key={hood.name} className={`map-area-label${area === hood.name ? ' is-active' : ''}${count ? '' : ' is-muted'}`} style={{ left: `${point.x}%`, top: `${point.y}%` }} onClick={() => selectArea(hood.name)} aria-label={`Show ${count} matching properties in ${hood.name}`} data-testid={`map-area-${hood.name.toLowerCase().replace(/\s+/g, '-')}`}><span>{hood.name}</span>{count > 1 && <small>{count}</small>}</button>;
              })}
              {areaGroups.map(({ hood, properties, lowest }) => {
                const point = areaPositions[hood.name];
                const isSelectedArea = selectedHome?.area === hood.name;
                return <button type="button" key={`price-${hood.name}`} className={`map-price-marker${isSelectedArea ? ' is-selected' : ''}`} style={{ left: `${Math.min(point.x + 5, 87)}%`, top: `${Math.min(point.y + 8, 86)}%` }} onClick={() => setSelectedId(lowest.id)} aria-label={`Select rentals in ${hood.name}: ${properties.length} matching, from ${compactMoney(total(lowest))} per month estimate`} aria-pressed={isSelectedArea} data-testid={`map-marker-${hood.name.toLowerCase().replace(/\s+/g, '-')}`}><MapPin size={12} /><span>From {compactMoney(total(lowest))} /mo</span><small>{properties.length}</small></button>;
              })}
              <div className="map-disclosure"><strong>Illustrative, not to scale</strong><span>Approximate neighbourhood markers only; no exact addresses.</span></div>
            </div>
            {selectedHome && <article className="map-preview" aria-label={`Selected rental: ${selectedHome.title}`} data-testid="card-selected-property">
              <Link href={`/listing/${selectedHome.id}`} className="map-preview-image-link" aria-label={`View ${selectedHome.title}`}><img src={selectedHome.images[0] || selectedHome.videoCover || ''} alt={`Property preview for ${selectedHome.title}`} /></Link>
              <div className="map-preview-body">
                <div className="map-preview-head"><span className="eyebrow">{selectedHome.area} · Cairo</span><button className={`map-save-button${saved.includes(selectedHome.id) ? ' is-saved' : ''}`} type="button" onClick={() => onSave(selectedHome.id)} aria-label={saved.includes(selectedHome.id) ? 'Remove selected rental from saved properties' : 'Save selected rental'} aria-pressed={saved.includes(selectedHome.id)} data-testid={`button-save-map-${selectedHome.id}`}><Heart size={16} fill={saved.includes(selectedHome.id) ? 'currentColor' : 'none'} /></button></div>
                <Link href={`/listing/${selectedHome.id}`} className="map-preview-title" data-testid={`link-selected-listing-${selectedHome.id}`}>{selectedHome.title}</Link>
                <div className="map-preview-facts"><span><BedDouble size={13} />{selectedHome.bedrooms} bed</span><span><Bath size={13} />{selectedHome.bathrooms} bath</span><span><Ruler size={13} />{selectedHome.sqm} m²</span></div>
                <div className="map-preview-availability"><CalendarDays size={11} />{availabilityLabel(selectedHome)}</div>
                <div className="map-preview-price"><strong>{money(total(selectedHome))}</strong><span>EGP/month estimate</span></div>
              </div>
            </article>}
          </section>
          <section className={`matching-panel${mobileView === 'map' ? ' mobile-hidden' : ''}`} aria-label="Matching Cairo rental properties">
            <div className="matching-panel-heading"><div><h3>Matching rentals</h3></div><span>{filtered.length} found</span></div>
            <div className="matching-list">
              {filtered.map((home) => <button type="button" key={home.id} className={`matching-row${selectedHome?.id === home.id ? ' is-selected' : ''}`} onClick={() => { setSelectedId(home.id); setMobileView('map'); }} aria-pressed={selectedHome?.id === home.id} data-testid={`result-property-${home.id}`}>
                <img src={home.images[0] || home.videoCover || ''} alt="" />
                <span className="matching-row-copy"><span className="matching-area">{home.area}{home.sqm ? ` · ${home.sqm} m²` : ''}</span><strong>{home.title}</strong><span className="matching-facts">{home.bedrooms === 0 ? 'Studio' : `${home.bedrooms} bed`} <i /> {home.bathrooms ? `${home.bathrooms} bath` : 'Baths —'}</span><span className="matching-availability"><CalendarDays size={11} />{availabilityLabel(home)}</span><span className="matching-cost">{money(total(home))}<small> / month est.</small></span></span><ArrowRight size={15} className="matching-arrow" />
              </button>)}
            </div>
            <p className="matching-footnote">Monthly estimate combines rent, building fees and estimated utilities. Confirm details directly.</p>
          </section>
        </div>}</div> : <div className="empty-state map-empty-state" data-testid="status-no-results"><Compass size={25} /><h2>{listingError ? 'Listings could not load' : homeListings.length ? 'No rentals match these filters' : 'Current rentals are being added'}</h2><p>{listingError || (homeListings.length ? availableBy ? `No listings with an availability date on or before ${formatAvailabilityDate(availableBy)} match. Try changing your filters or ask Beyt to confirm current options.` : 'Try changing your filters or ask Beyt about current rentals in this area.' : 'We’re adding current listings. Contact Beyt for available rentals while the listings are being prepared.')}</p><div className="clarity-empty-actions"><button type="button" className="secondary-button" onClick={listingError ? () => window.location.reload() : clearFilters} data-testid={listingError ? 'button-retry-listings' : 'button-clear-search'}>{listingError ? 'Try again' : 'Clear search'}</button><button type="button" className="primary-button" onClick={openRentalInquiry}>Ask about this area<ArrowRight size={15} /></button></div></div>}
      </section>
      <Footer />
    </main>
  );
}

function ListingPhotoGallery({ home, activePhoto, onSelectPhoto, onOpenViewer }: {
  home: Listing;
  activePhoto: number;
  onSelectPhoto: (index: number) => void;
  onOpenViewer: () => void;
}) {
  const photos = home.images.length ? home.images : home.videoCover ? [home.videoCover] : [];
  const imageCount = photos.length;
  return <>
    <section className="detail-gallery inspired-gallery" aria-label="Rental property photos">
      {imageCount > 0 ? <>
        <button type="button" className="inspired-gallery-main" onClick={onOpenViewer} aria-label={`Open sample photo ${activePhoto + 1} of ${imageCount}`}>
          <img src={photos[activePhoto]} alt={`Property view ${activePhoto + 1} of ${home.title}`} />
          <span className="inspired-image-wash" aria-hidden="true" />
          <span className="inspired-image-count">PROPERTY PHOTO&nbsp;&nbsp; {String(activePhoto + 1).padStart(2, '0')} / {String(imageCount).padStart(2, '0')}</span>
          <span className="inspired-photo-flag"><Camera size={14} />View all photos</span>
        </button>
        <div className="inspired-gallery-side" aria-label="More sample photos">
          {photos.map((src, index) => index !== activePhoto && <button key={`${home.id}-side-${index}`} type="button" aria-label={`Show property photo ${index + 1}`} onClick={() => onSelectPhoto(index)}>
            <img src={src} alt="" />
          </button>)}
        </div>
      </> : <div className="inspired-gallery-empty">Photos are not available for this listing.</div>}
    </section>
    {imageCount > 1 && <div className="inspired-thumb-row" role="group" aria-label="Choose a property photo">
      {photos.map((src, index) => <button className={`inspired-thumb${activePhoto === index ? ' is-active' : ''}`} key={`${home.id}-thumb-${index}`} type="button" aria-label={`Show photo ${index + 1} of ${imageCount}`} aria-pressed={activePhoto === index} onClick={() => onSelectPhoto(index)}>
        <img src={src} alt="" />
      </button>)}
      <span className="inspired-thumb-count">Property photos</span>
    </div>}
  </>;
}

function InspiredRelatedCard({ home, saved, onSave }: { home: Listing; saved: boolean; onSave: (id: string) => void }) {
  return <article className="inspired-related-card">
    <Link href={`/listing/${home.id}`} className="inspired-related-image" aria-label={`View ${home.title}`}>
      <img src={home.images[0] || home.videoCover || ''} alt={`Property preview for ${home.title}`} />
      <span>{home.sampleOnly ? 'Sample preview' : home.localDemo ? 'Local demo' : 'Rental listing'}</span>
    </Link>
    <button type="button" className={`inspired-related-save${saved ? ' is-saved' : ''}`} onClick={() => onSave(home.id)} aria-label={saved ? `Remove ${home.title} from saved properties` : `Save ${home.title}`} aria-pressed={saved}>
      <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
    </button>
    <div className="inspired-related-body">
      <div className="inspired-related-area">{home.area} <span>·</span> Cairo</div>
      <Link href={`/listing/${home.id}`} className="inspired-related-title">{home.title}</Link>
      <div className="inspired-related-specs"><span>{home.bedrooms === 0 ? 'Studio' : `${home.bedrooms} bed`}</span><span>{home.bathrooms ? `${home.bathrooms} bath` : 'Baths —'}</span><span>{home.sqm ? `${home.sqm} m²` : 'Size —'}</span></div>
      <div className="inspired-related-cost"><strong>{money(total(home))}</strong><span>/ month est.</span></div>
      <div className="inspired-related-caption">Illustrative monthly estimate, including fees and utilities</div>
    </div>
  </article>;
}

function ListingPage({ saved, onSave, onTour, homeListings }: { saved: string[]; onSave: (id: string) => void; onTour: (id: string) => void; homeListings: Listing[] }) {
  const [, params] = useRoute('/listing/:id');
  const home = homeListings.find((item) => item.id === params?.id);
  const photos = home ? (home.images.length ? home.images : home.videoCover ? [home.videoCover] : []) : [];
  const [activePhoto, setActivePhoto] = useState(0);
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  useEffect(() => { setActivePhoto(0); }, [home?.id]);
  useEffect(() => {
    if (!photoViewerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhotoViewerOpen(false);
      if (event.key === 'ArrowLeft' && photos.length) {
        setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
      }
      if (event.key === 'ArrowRight' && photos.length) {
        setActivePhoto((current) => (current + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [photoViewerOpen, photos.length]);
  if (!home) return <main className="page-wrap"><div className="page-title"><h1>Property not found</h1><Link href="/" className="subtle-link">Back to rentals</Link></div></main>;
  const hood = neighborhoods.find((item) => item.name === home.neighborhood) ?? {
    name: home.area, expatFriendliness: 'Local context to confirm', noise: 'Ask the broker about the immediate area',
    internetReliability: 'Confirm provider options at this address', powerCuts: 'Confirm building backup arrangements',
    waterPressure: 'Check during a property visit', highlights: 'Ask the broker for local area information.',
  };
  const isTestListing = Boolean(home.sampleOnly || home.localDemo);
  const similarHomes = homeListings
    .filter((item) => item.id !== home.id)
    .sort((a, b) => Number(b.neighborhood === home.neighborhood) - Number(a.neighborhood === home.neighborhood) || Math.abs(a.bedrooms - home.bedrooms) - Math.abs(b.bedrooms - home.bedrooms))
    .slice(0, 3);
  const availabilityCaption = home.sampleOnly ? 'Example availability' : home.localDemo ? home.availableFrom ? 'Entered availability' : 'Availability to confirm' : home.availableFrom ? 'Available from' : 'Availability';
  const availabilityDate = home.availableFrom ? formatAvailabilityDate(home.availableFrom) : 'To confirm';
  const showPhoto = (index: number) => {
    if (photos.length) setActivePhoto((index + photos.length) % photos.length);
  };
  return (
    <main className="page-wrap detail-layout inspired-layout">
      <div className="inspired-story">
        <Link href="/" className="detail-back inspired-crumb"><ArrowLeft size={15} />Back to rentals</Link>
        <ListingPhotoGallery home={home} activePhoto={activePhoto} onSelectPhoto={showPhoto} onOpenViewer={() => setPhotoViewerOpen(true)} />
        {home.videoUrl && <div className="inspired-listing-video"><video src={home.videoUrl} poster={home.videoCover} controls preload="metadata" aria-label={`Video tour of ${home.title}`} /><span>Property video</span></div>}
        <section className="inspired-intro">
          <span className="sample-pill detail-sample-pill">{home.sampleOnly ? 'Sample rental · not a live offer' : home.localDemo ? 'Local demo listing · not shared' : 'Rental listing · availability to confirm'}</span>
          <div className="eyebrow detail-eyebrow">{home.area} · {home.localDemo ? 'Egypt' : 'Cairo'}</div>
          <div className="inspired-heading">
            <h1 className="serif">{home.title}</h1>
            <button type="button" className={`detail-save${saved.includes(home.id) ? ' is-saved' : ''}`} onClick={() => onSave(home.id)} aria-label={saved.includes(home.id) ? 'Remove property from saved properties' : 'Save property'} aria-pressed={saved.includes(home.id)}>
              <Heart size={16} fill={saved.includes(home.id) ? 'currentColor' : 'none'} />{saved.includes(home.id) ? 'Saved' : 'Save'}
            </button>
          </div>
          <div className="inspired-location-line"><MapPin size={14} /><span>{home.area}, {home.localDemo ? 'Egypt' : 'Cairo'}</span><span aria-hidden="true">·</span><span>Area context only</span></div>
          <p className="detail-summary">{home.summary}</p>
          <div className="inspired-attributes" aria-label="Property attributes">
            <div className="inspired-attribute"><BedDouble size={18} /><span><small>Bedrooms</small><strong>{home.bedrooms === 0 ? 'Studio' : home.bedrooms}</strong></span></div>
            <div className="inspired-attribute"><Bath size={18} /><span><small>Bathrooms</small><strong>{home.bathrooms || '—'}</strong></span></div>
            <div className="inspired-attribute"><Ruler size={18} /><span><small>Interior area</small><strong>{home.sqm || '—'}{home.sqm ? ' m²' : ''}</strong></span></div>
            <div className="inspired-attribute"><Sofa size={18} /><span><small>Furnishing</small><strong>{home.furnished ? 'Furnished' : home.localDemo ? 'To confirm' : 'Unfurnished'}</strong></span></div>
            {home.floor !== undefined && <div className="inspired-attribute"><Building2 size={18} /><span><small>Floor</small><strong>{home.floor}</strong></span></div>}
          </div>
          <div className="inspired-availability"><CalendarDays size={14} /><span><small>{availabilityCaption}</small>{home.availableFrom ? ` · ${availabilityDate}` : home.localDemo ? '' : ' · To confirm'}</span></div>
        </section>

        <section className="inspired-accordion-list" aria-label="More rental information">
          <details className="inspired-accordion">
            <summary>
              <span className="inspired-accordion-icon"><Building2 size={17} /></span>
              <span className="inspired-accordion-title"><strong>Building &amp; lease details</strong><small>{home.rules.length} notes to review</small></span>
              <ChevronDown size={18} className="inspired-accordion-chevron" aria-hidden="true" />
            </summary>
            <div className="inspired-accordion-content">
              <div className="inspired-detail-pills">
                {(home.furnished || !home.localDemo) && <span><Sofa size={14} />{home.furnished ? 'Furnished' : 'Unfurnished'}</span>}
                {home.internetIncluded && <span><Wifi size={14} />WiFi</span>}
                {home.airConditioning && <span><Snowflake size={14} />AC</span>}
                {home.elevator && <span><Building2 size={14} />Elevator</span>}
                <span><CalendarDays size={14} />{home.localDemo ? 'Lease terms to confirm' : home.shortTerm ? 'Flexible terms to ask about' : 'Longer lease'}</span>
              </div>
              <div className="rule-list">{home.rules.map((rule) => <div key={rule}><Check size={14} />{rule}</div>)}</div>
              <p className="inspired-small-note">{home.sampleOnly ? 'Sample information only. Confirm current availability, lease terms, services and fees directly before making a commitment.' : home.localDemo ? 'This listing was created in the local demo and is visible only in this browser. Confirm all details directly.' : 'Confirm rental availability, lease terms, services and fees directly before making a commitment.'}</p>
            </div>
          </details>
          <details className="inspired-accordion" id="area-overview">
            <summary>
              <span className="inspired-accordion-icon"><MapPinned size={17} /></span>
              <span className="inspired-accordion-title"><strong>About {home.neighborhood === 'Other' ? home.area : home.neighborhood}</strong><small>Area context · not an exact address</small></span>
              <ChevronDown size={18} className="inspired-accordion-chevron" aria-hidden="true" />
            </summary>
            <div className="inspired-accordion-content inspired-neighborhood-content">
              <p>{hood.highlights}</p>
              <div className="metric"><span>Street feel</span><strong>{hood.noise.split(';')[0]}</strong></div>
              <div className="metric"><span>Internet</span><strong>{hood.internetReliability}</strong></div>
              <div className="metric"><span>Power cuts</span><strong>{hood.powerCuts}</strong></div>
              <div className="inspired-area-note"><MapPin size={14} /><span>Area-level context only. The exact property address is not shown. These sample notes are not live local reports or a safety guarantee.</span></div>
              <Link href="/about" className="subtle-link">About Beyt <ArrowRight size={13} /></Link>
            </div>
          </details>
        </section>
      </div>
      <aside className="cost-card clarity-cost-card inspired-cost-card" aria-label="Monthly rental estimate">
        <div className="inspired-price-head"><span className="eyebrow">Price information</span><span className="inspired-period-tag">MONTHLY ESTIMATE</span></div>
        <strong className="clarity-detail-total">{money(total(home))}</strong>
        <span className="inspired-cost-caption">{home.monthlyFees || home.utilitiesEstimate ? 'Rent, building fees + utilities estimate' : 'Monthly rent'}</span>
        <div className="inspired-cost-date"><CalendarDays size={16} /><span><small>{availabilityCaption}</small><strong>{availabilityDate}</strong></span></div>
        <details className="inspired-cost-details">
          <summary>View price breakdown &amp; fees<ChevronDown size={16} aria-hidden="true" /></summary>
          <div className="cost-breakdown">
            <div className="cost-line"><span>Monthly rent</span><strong>{money(home.monthlyRent)}</strong></div>
            {home.monthlyFees > 0 && <div className="cost-line"><span>Building fees</span><strong>{money(home.monthlyFees)}</strong></div>}
            {home.utilitiesEstimate > 0 && <div className="cost-line"><span>Utilities estimate</span><strong>{money(home.utilitiesEstimate)}</strong></div>}
            <div className="cost-total"><span>{home.monthlyFees || home.utilitiesEstimate ? 'Estimated monthly total' : 'Monthly rent'}</span><strong>{money(total(home))}</strong></div>
          </div>
          <div className="inspired-disclosure"><Check size={13} /><span>{home.localDemo ? 'This local demo is visible only in this browser. Confirm price, building fees, utilities and availability with the broker.' : 'Sample price and availability are illustrative. Utility use and provider costs vary; confirm each amount directly.'}</span></div>
          {home.brokerFee && <div className="broker-fee-context"><strong>Broker fee</strong><p>{home.brokerFee}</p></div>}
        </details>
        <button type="button" className="primary-button reserve-button" onClick={() => onTour(home.id)}>Request a property viewing <ArrowRight size={16} /></button>
        <p className="reserve-inline-disclaimer">{isTestListing ? 'Test listing: opens a private Telegram chat with Muhammad and marks your message as a test request.' : 'Opens a private Telegram chat with Muhammad and a message you can review before sending. He will confirm availability.'}</p>
      </aside>
      <section className="inspired-related" aria-labelledby="similar-rentals-title">
        <div className="inspired-related-top">
          <div><div className="eyebrow">Compare your options</div><h2 id="similar-rentals-title" className="serif">Similar rental homes</h2><p>Other current rentals to compare by area, features and monthly cost.</p></div>
          <Link href={`/?area=${encodeURIComponent(home.area)}`} className="subtle-link">More in {home.area} <ArrowRight size={14} /></Link>
        </div>
        <div className="inspired-related-grid">{similarHomes.map((item) => <InspiredRelatedCard key={item.id} home={item} saved={saved.includes(item.id)} onSave={onSave} />)}</div>
        <div className="inspired-sample-note"><span />Sample properties, photos, prices and dates are for illustration; availability is not confirmed.</div>
      </section>
      <div className="mobile-reserve-bar">
        <div><span>Estimated monthly total</span><strong>{money(total(home))}</strong></div>
        <button type="button" className="primary-button" onClick={() => onTour(home.id)}>Request a viewing <ArrowRight size={15} /></button>
      </div>
      {photoViewerOpen && <div className="detail-photo-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPhotoViewerOpen(false); }}>
        <section className="detail-photo-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-photo-title">
          <div className="detail-photo-dialog-head"><div><div className="eyebrow">Property photos</div><h2 id="detail-photo-title" className="serif">{home.title}</h2></div><button type="button" autoFocus className="detail-photo-close" aria-label="Close photo viewer" onClick={() => setPhotoViewerOpen(false)}><X size={18} /></button></div>
          <div className="detail-photo-stage">
            {photos.length > 1 && <button type="button" className="detail-photo-step is-previous" aria-label="Previous photo" onClick={() => showPhoto(activePhoto - 1)}><ChevronLeft size={22} /></button>}
            {photos.length > 0 ? <img src={photos[activePhoto]} alt={`Property view ${activePhoto + 1} of ${home.title}`} /> : <div className="inspired-gallery-empty">Photos are not available for this listing.</div>}
            {photos.length > 1 && <button type="button" className="detail-photo-step is-next" aria-label="Next photo" onClick={() => showPhoto(activePhoto + 1)}><ChevronRight size={22} /></button>}
          </div>
          <div className="detail-photo-thumbnails" role="group" aria-label="Choose a photo">
            {photos.map((src, index) => <button key={`${src}-${index}`} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={activePhoto === index} className={activePhoto === index ? 'is-active' : ''} onClick={() => showPhoto(index)}><img src={src} alt="" /></button>)}
            <span>{activePhoto + 1} of {photos.length} · property photos</span>
          </div>
        </section>
      </div>}
    </main>
  );
}

function ViewingRequestModal({ listingId, onClose, homeListings }: { listingId: string | null; onClose: () => void; homeListings: Listing[] }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  if (!listingId) return null;
  const home = homeListings.find((item) => item.id === listingId);
  if (!home) return null;
  const isTestListing = Boolean(home.sampleOnly || home.localDemo);
  const openChat = () => {
    const message = [
      'Hi Muhammad, I would like to enquire about this rental property.',
      `Property: ${home.title}`,
      `Area: ${home.area}, Cairo`,
      ...(isTestListing ? ['Listing status: TEST LISTING — details and availability are for testing.'] : []),
      `Estimated monthly total: ${money(total(home))}`,
      `Preferred date: ${date}`,
      `Preferred time: ${time} (${timeZone})`,
    ].join('\n');
    openBrokerChat(message);
    onClose();
  };
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal tour-preview-modal" role="dialog" aria-modal="true" aria-labelledby="viewingTitle">
        <button aria-label="Close viewing request" className="modal-close" onClick={onClose}><X size={19} /></button>
        <div className="eyebrow">Private message to Muhammad · @{brokerTelegramUsername}</div>
        <h2 id="viewingTitle" className="serif">Enquire about this rental</h2>
        <p>{home.title} · {home.area}. Choose a preferred time, then review and send your message to Muhammad in Telegram.{isTestListing ? ' This is a test listing, and the message will be marked accordingly.' : ' He will confirm rental availability.'}</p>
        <div className="modal-grid"><label><span className="field-label">Preferred date</span><input aria-label="Preferred date" type="date" min={new Date().toISOString().slice(0, 10)} className="control" value={date} onChange={(event) => setDate(event.target.value)} /></label><label><span className="field-label">Preferred time</span><input aria-label="Preferred time" type="time" className="control" value={time} onChange={(event) => setTime(event.target.value)} /></label></div>
        <div className="metric"><span>Timezone</span><strong>{timeZone}</strong></div>
         <div className="tour-local-confirmation"><MessageCircle size={16} />{isTestListing ? 'This test request is not sent until you review and send it. No viewing is arranged unless Muhammad confirms.' : 'The message is not sent automatically. No viewing is arranged until Muhammad confirms with you.'}</div>
        <div className="modal-actions"><button className="secondary-button" onClick={onClose}>Cancel</button><button disabled={!date || !time} className="primary-button" onClick={openChat}>Open private chat <ArrowRight size={15} /></button></div>
      </section>
    </div>
  );
}

function SavedPage({ saved, onSave, homeListings }: { saved: string[]; onSave: (id: string) => void; homeListings: Listing[] }) {
  const savedHomes = homeListings.filter((home) => saved.includes(home.id));
  return <main className="page-wrap">
    <div className="page-title"><div className="eyebrow">Saved on this device</div><h1 className="serif">Your property shortlist</h1><p>Keep rental listings together while you compare location, features and monthly costs.</p></div>
    {savedHomes.length ? <div className="listing-grid">{savedHomes.map((home) => <ListingCard key={home.id} home={home} saved onSave={onSave} />)}</div> : <div className="empty-state"><Bookmark size={25} /><h2>Your shortlist starts here</h2><p>Save a rental listing to compare its costs and property details.</p><Link href="/" className="subtle-link">Explore rental properties <ArrowRight size={13} /></Link></div>}
    <Footer />
  </main>;
}

function MobileRenterNav({ location, includeLogin = false }: { location: string; includeLogin?: boolean }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const items = [
    { href: '/', label: 'Explore', active: location === '/' || location.startsWith('/listing/') },
    { href: '/saved', label: 'Saved', active: location === '/saved' },
    { href: '/about', label: 'Contact', active: location === '/about' || location === '/neighbourhoods' },
  ];
  const adminActive = location === '/admin' || location.startsWith('/admin/');

  useEffect(() => {
    setOpen(false);
  }, [location]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const menuLinks = items.map(({ href, label, active }) => (
    <Link
      key={href}
      href={href}
      className={`renter-nav-menu-link${active ? ' is-active' : ''}`}
      aria-current={active ? 'page' : undefined}
      data-testid={`link-mobile-${label.toLowerCase()}`}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  ));

  return <div className="renter-nav" ref={navRef} data-testid="nav-mobile-renter">
    <nav className="renter-nav-links" aria-label="Primary navigation">
      {items.map(({ href, label, active }) => (
        <Link key={href} href={href} className={`renter-nav-link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
    <button
      ref={toggleRef}
      type="button"
      className="renter-nav-toggle"
      aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={open}
      aria-controls="mobile-renter-menu"
      data-testid="button-mobile-menu"
      onClick={() => setOpen((current) => !current)}
    >
      {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
    </button>
    <div id="mobile-renter-menu" className={`renter-nav-menu${open ? ' is-open' : ''}`}>
      <nav className="renter-nav-menu-links" aria-label="Mobile navigation">
        {menuLinks}
      </nav>
      {includeLogin && <>
        <div className="renter-nav-menu-divider" />
        <Link
          href="/admin"
          className={`renter-nav-menu-link${adminActive ? ' is-active' : ''}`}
          aria-current={adminActive ? 'page' : undefined}
          data-testid="link-mobile-login"
          onClick={() => setOpen(false)}
        >
          Login
        </Link>
      </>}
    </div>
  </div>;
}

function FloatingTelegramButton({ location, homeListings }: { location: string; homeListings: Listing[] }) {
  const [open, setOpen] = useState(false);
  const listingId = location.match(/^\/listing\/([^/]+)/)?.[1];
  const listing = listingId ? homeListings.find((home) => home.id === listingId) : undefined;
  const propertyContext = listing
    ? {
        title: listing.title,
        area: listing.area,
        isSample: Boolean(listing.sampleOnly || listing.localDemo),
      }
    : undefined;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="telegram-fab"
          aria-label="Start a Telegram enquiry with Muhammad"
          data-testid="button-telegram-float"
        >
          <Send size={18} aria-hidden="true" />
          <span>Enquire</span>
        </button>
      </DialogTrigger>
      <DialogContent className="telegram-contact-dialog">
        <DialogHeader className="telegram-contact-dialog-header">
          <DialogTitle className="telegram-contact-dialog-title">Send an enquiry</DialogTitle>
          <DialogDescription className="telegram-contact-dialog-description">
            Tell Muhammad what you’re looking for. Review your draft before sending it in Telegram.
          </DialogDescription>
        </DialogHeader>
        <div className="beyt-about-page telegram-contact-content">
          <ContactWizard
            key={location}
            idPrefix="telegram-contact"
            initialLookingFor={listing ? 'rent' : undefined}
            initialArea={listing?.area}
            initialDetails={
              listing && !listing.sampleOnly && !listing.localDemo
                ? 'I would like to arrange a viewing. Please let me know what times are available.'
                : undefined
            }
            propertyContext={propertyContext}
            onContact={(message) => {
              openBrokerChat(message);
              setOpen(false);
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FloatingWhatsAppButton() {
  return (
    <a
      className="whatsapp-fab"
      href="https://wa.me/201101563637"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire with Beyt on WhatsApp"
      data-testid="button-whatsapp-float"
    >
      <FaWhatsapp size={19} aria-hidden="true" />
      <span>Enquire</span>
    </a>
  );
}

async function apiError(response: Response, fallback: string): Promise<string> {
  try {
    const payload = await response.json() as { error?: unknown };
    if (typeof payload.error === 'string') return payload.error;
  } catch {
    // Use a stable, user-facing fallback for non-JSON responses.
  }
  return fallback;
}

function AdminWorkspace() {
  const [records, setRecords] = useState<ManagedListingRecord[]>([]);
  const [state, setState] = useState<'loading' | 'signed-out' | 'ready' | 'forbidden' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const authResponse = await fetch('/api/auth/user', { credentials: 'include' });
        if (!authResponse.ok) throw new Error('Your sign-in status could not be checked.');
        const auth = await authResponse.json() as { user?: { id: string } | null };
        if (!auth.user) {
          if (!cancelled) setState('signed-out');
          return;
        }

        const response = await fetch('/api/admin/listings', { credentials: 'include' });
        if (response.status === 401) {
          if (!cancelled) setState('signed-out');
          return;
        }
        if (response.status === 403) {
          if (!cancelled) {
            setState('forbidden');
            setMessage('This session cannot manage Beyt listings.');
          }
          return;
        }
        if (response.status === 503) {
          if (!cancelled) {
            setState('forbidden');
            setMessage('Admin access is not configured. Check the project admin settings.');
          }
          return;
        }
        if (!response.ok) throw new Error(await apiError(response, 'Listings could not be loaded.'));
        const data = await response.json() as ManagedListingRecord[];
        if (!cancelled) {
          setRecords(data);
          setState('ready');
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(error instanceof Error ? error.message : 'The dashboard could not be loaded.');
          setState('error');
        }
      }
    };
    void load();
    return () => { cancelled = true; };
  }, []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword }),
      });
      if (!response.ok) {
        setLoginError(await apiError(response, 'Sign-in failed. Check the password and try again.'));
        return;
      }
      setLoginPassword('');
      window.location.reload();
    } catch {
      setLoginError('Sign-in could not reach the server. Try again.');
    } finally {
      setLoginBusy(false);
    }
  };

  const signOut = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Sign-out failed.');
      window.location.reload();
    } catch {
      setMessage('Sign-out failed. Refresh the page and try again.');
      setState('error');
    }
  };

  const saveRecord = async (record: ManagedListingRecord) => {
    const response = await fetch('/api/admin/listings', {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listing: record.listing, status: record.status }),
    });
    if (!response.ok) throw new Error(await apiError(response, 'The listing could not be saved.'));
    const savedRecord = await response.json() as ManagedListingRecord;
    setRecords((current) => [...current.filter((item) => item.listing.id !== savedRecord.listing.id), savedRecord]);
  };

  const deleteRecord = async (id: string) => {
    const response = await fetch(`/api/admin/listings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!response.ok) throw new Error(await apiError(response, 'The listing could not be deleted.'));
    setRecords((current) => current.filter((item) => item.listing.id !== id));
  };

  if (state === 'loading') {
    return <main className="admin-workspace"><div className="admin-content"><div className="admin-empty-state"><div className="admin-kicker">BEYT · LISTINGS WORKSPACE</div><h2>Loading your dashboard…</h2></div></div></main>;
  }
  if (state !== 'ready') {
    const signedOut = state === 'signed-out';
    return <main className="admin-workspace">
      <div className="admin-topline"><div className="admin-brand-mark">B</div><div><span className="admin-brand-name">Beyt</span><span className="admin-brand-divider">/</span><span className="admin-area-label">Listings workspace</span></div></div>
      <div className="admin-content"><section className="admin-empty-state">
        <div className="admin-kicker">{signedOut ? 'ADMIN SIGN-IN' : 'DASHBOARD ACCESS'}</div>
        <h2>{signedOut ? 'Sign in to manage listings.' : state === 'forbidden' ? 'Dashboard access needed.' : 'Dashboard unavailable.'}</h2>
        {signedOut ? <>
          <p className="admin-login-account">Admin account: <strong>admin@beyt.com</strong></p>
          <form className="admin-login-form" onSubmit={signIn}>
            <input
              className="sr-only"
              type="email"
              name="username"
              autoComplete="username"
              aria-label="Admin account"
              value="admin@beyt.com"
              readOnly
              tabIndex={-1}
            />
            <label className="admin-login-label" htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              className="admin-login-input"
              type="password"
              autoComplete="current-password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              required
            />
            {loginError && <p className="admin-login-error" role="alert">{loginError}</p>}
            <button className="admin-primary-button" type="submit" disabled={loginBusy || loginPassword.length === 0}>
              {loginBusy ? 'Signing in…' : 'Sign in'} <ArrowRight size={15} />
            </button>
          </form>
        </> : <p>{message}</p>}
        {state === 'error' && <button className="admin-secondary-button" onClick={() => window.location.reload()}>Try again</button>}
      </section></div>
    </main>;
  }
  return <AdminPanel listings={records} onSave={saveRecord} onDelete={deleteRecord} onLogout={signOut} />;
}

function App() {
  const [saved, setSaved] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('veh-saved') || '[]') as string[]; } catch { return []; } });
  const [location, setLocation] = useLocation();
  const [isTelegramMiniApp, setIsTelegramMiniApp] = useState(() => Boolean(window.Telegram?.WebApp?.initData));
  const [homeListings, setHomeListings] = useState<Listing[]>([]);
  const [listingError, setListingError] = useState('');
  const [tourListing, setTourListing] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadListings = async () => {
      try {
        const response = await fetch('/api/listings');
        if (!response.ok) throw new Error('Published listings could not be loaded.');
        const data = await response.json() as Listing[];
        if (!cancelled) {
          setHomeListings(data.map((listing) => ({
            ...listing,
            images: listing.images.map((image) => mediaUrl(image)),
            videoCover: mediaUrl(listing.videoCover),
            videoUrl: mediaUrl(listing.videoId),
          })));
          setListingError('');
        }
      } catch {
        if (!cancelled) setListingError('Please refresh the page to try again.');
      }
    };
    void loadListings();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData) return;
    webApp.ready();
    webApp.expand();
    if (webApp.isVersionAtLeast?.('6.1')) {
      webApp.setHeaderColor?.('#f7f5ee');
      webApp.setBackgroundColor?.('#f7f5ee');
    }
    setIsTelegramMiniApp(true);
  }, []);
  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    const backButton = webApp?.isVersionAtLeast?.('6.1') ? webApp.BackButton : undefined;
    if (!isTelegramMiniApp || !backButton) return;
    if (location === '/') {
      backButton.hide();
      return;
    }
    const goHome = () => setLocation('/');
    backButton.onClick(goHome);
    backButton.show();
    return () => {
      backButton.offClick(goHome);
      backButton.hide();
    };
  }, [isTelegramMiniApp, location, setLocation]);
  useEffect(() => {
    if (isTelegramMiniApp && location === '/admin') setLocation('/');
  }, [isTelegramMiniApp, location, setLocation]);

  const toggleSaved = (id: string) => setSaved((current) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem('veh-saved', JSON.stringify(next));
    return next;
  });
  const isMobileNavRoute = location !== '/admin' && !location.startsWith('/listing/');
  return <div className={`app-shell${isTelegramMiniApp ? ' telegram-miniapp-shell' : ''}`}>
    {isTelegramMiniApp
      ? <header className="site-header telegram-site-header">
          <div className="header-inner telegram-miniapp-brand">
            <Link href="/" className="brand">Beyt</Link>
            {isMobileNavRoute && <MobileRenterNav location={location} />}
            <span>Cairo rentals</span>
          </div>
        </header>
      : location === '/admin' ? null : <Header showRenterNav={isMobileNavRoute} />}
    <Switch>
      <Route path="/" component={() => <HomePage saved={saved} onSave={toggleSaved} homeListings={homeListings} isTelegramMiniApp={isTelegramMiniApp} listingError={listingError} />} />
      <Route path="/listing/:id" component={() => <ListingPage saved={saved} onSave={toggleSaved} onTour={setTourListing} homeListings={homeListings} />} />
      <Route path="/saved" component={() => <SavedPage saved={saved} onSave={toggleSaved} homeListings={homeListings} />} />
      <Route path="/about" component={() => <AboutPage onContact={openBrokerChat} />} />
      <Route path="/neighbourhoods" component={() => <AboutPage onContact={openBrokerChat} />} />
      <Route path="/admin" component={() => isTelegramMiniApp ? <main className="page-wrap"><div className="empty-state"><h1>Property workspace</h1><p>Property management is not available inside the renter Mini App.</p></div></main> : <AdminWorkspace />} />
      <Route><main className="page-wrap"><div className="page-title"><div className="eyebrow">Page not found</div><h1 className="serif">Let’s find the way back.</h1><Link href="/" className="subtle-link">Return to explore <ArrowRight size={13} /></Link></div></main></Route>
    </Switch>
    {location !== '/admin' && !location.startsWith('/admin/') && (
      <>
        <FloatingTelegramButton location={location} homeListings={homeListings} />
        <FloatingWhatsAppButton />
      </>
    )}
    {tourListing && <ViewingRequestModal key={tourListing} listingId={tourListing} onClose={() => setTourListing(null)} homeListings={homeListings} />}
  </div>;
}

export default App;