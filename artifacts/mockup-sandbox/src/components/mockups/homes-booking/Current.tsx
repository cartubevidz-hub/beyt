import { useMemo, useState } from 'react';
import { ArrowRight, Check, Heart } from 'lucide-react';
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
  sampleOnly: boolean;
  images: string[];
  summary: string;
};

const listings: Listing[] = [
  { id:'zamalek-light', title:'A calm corner above the trees', area:'Zamalek', monthlyRent:42000, monthlyFees:3500, utilitiesEstimate:2800, bedrooms:2, bathrooms:2, sqm:132, furnished:true, shortTerm:true, internetIncluded:true, sampleOnly:true, images:['/__mockup/images/cairo-interior.jpg','/__mockup/images/zamalek-living.jpg','/__mockup/images/newcairo-bedroom.jpg'], summary:'An airy, thoughtfully furnished home on a leafy Zamalek street, a short walk from galleries, cafés and the river.' },
  { id:'maadi-garden', title:'Garden-side family apartment', area:'Maadi', monthlyRent:36000, monthlyFees:2800, utilitiesEstimate:3200, bedrooms:3, bathrooms:2, sqm:158, furnished:true, shortTerm:false, internetIncluded:false, sampleOnly:true, images:['/__mockup/images/zamalek-living.jpg','/__mockup/images/cairo-interior.jpg','/__mockup/images/newcairo-bedroom.jpg'], summary:'A generous, quiet layout in leafy Maadi with room to settle in and a neighbourhood that rewards walking.' },
  { id:'new-cairo-suite', title:'Light-filled New Cairo suite', area:'New Cairo', monthlyRent:29000, monthlyFees:4200, utilitiesEstimate:2400, bedrooms:2, bathrooms:2, sqm:118, furnished:true, shortTerm:true, internetIncluded:true, sampleOnly:true, images:['/__mockup/images/newcairo-bedroom.jpg','/__mockup/images/cairo-interior.jpg','/__mockup/images/zamalek-living.jpg'], summary:'A newer, well-kept apartment with practical building amenities and easy access to New Cairo offices.' },
  { id:'dokki-residence', title:'A considered Dokki residence', area:'Dokki', monthlyRent:24500, monthlyFees:1900, utilitiesEstimate:3100, bedrooms:1, bathrooms:1, sqm:86, furnished:false, shortTerm:false, internetIncluded:false, sampleOnly:true, images:['/__mockup/images/cairo-interior.jpg','/__mockup/images/newcairo-bedroom.jpg','/__mockup/images/zamalek-living.jpg'], summary:'A simple, bright base in central Dokki, well connected to universities, clinics and everyday shops.' },
  { id:'maadi-balcony', title:'A balcony made for slow mornings', area:'Maadi', monthlyRent:33000, monthlyFees:2500, utilitiesEstimate:2900, bedrooms:2, bathrooms:1, sqm:109, furnished:true, shortTerm:true, internetIncluded:false, sampleOnly:true, images:['/__mockup/images/zamalek-living.jpg','/__mockup/images/newcairo-bedroom.jpg','/__mockup/images/cairo-interior.jpg'], summary:'Soft morning light, a generous balcony and local cafés nearby in one of Maadi’s quieter pockets.' },
  { id:'zamalek-studio', title:'A small, well-made city studio', area:'Zamalek', monthlyRent:27000, monthlyFees:2200, utilitiesEstimate:2300, bedrooms:1, bathrooms:1, sqm:72, furnished:true, shortTerm:true, internetIncluded:true, sampleOnly:true, images:['/__mockup/images/newcairo-bedroom.jpg','/__mockup/images/cairo-interior.jpg','/__mockup/images/zamalek-living.jpg'], summary:'A polished compact apartment close to the island’s bookstores, restaurants and riverside walks.' },
];

const neighborhoods = ['Zamalek', 'Maadi', 'New Cairo', 'Dokki'];
const total = (home: Listing) => home.monthlyRent + home.monthlyFees + home.utilitiesEstimate;
const money = (amount: number) => `EGP ${amount.toLocaleString('en-US')}`;

function ListingCard({ home, saved, onSave }: { home: Listing; saved: boolean; onSave: (id: string) => void }) {
  return (
    <article className="property-card">
      <div className="card-image-wrap">
        <a href="#homes" aria-label={`View ${home.title}`}><img className="card-image" src={home.images[0]} alt={`Sample interior for ${home.title}`} /></a>
        <span className="sample-pill">Sample home · preview</span>
        <button aria-label={saved ? 'Remove from saved homes' : 'Save home'} className="heart-button" onClick={() => onSave(home.id)}>
          <Heart size={17} fill={saved ? '#31534b' : 'none'} />
        </button>
      </div>
      <div className="card-body">
        <div className="card-location">{home.area} · {home.sqm} m²</div>
        <div className="card-title-row">
          <h3>{home.title}</h3>
          <span className="verified-label"><Check size={13} /> Sample review</span>
        </div>
        <div className="card-specs"><span>{home.bedrooms} bed</span><span>{home.bathrooms} bath</span><span>{home.furnished ? 'Furnished' : 'Unfurnished'}</span></div>
        <div className="cost-row">
          <div><strong>{money(total(home))}</strong><span> / month est.</span><div className="cost-caption">Rent + fees + utilities estimate</div></div>
          <a href="#homes" className="subtle-link">View home <ArrowRight size={13} /></a>
        </div>
      </div>
    </article>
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
  const [saved, setSaved] = useState<string[]>([]);
  const filtered = useMemo(() => listings.filter(home =>
    (!area || home.area === area) &&
    (!maxBudget || total(home) <= Number(maxBudget)) &&
    (!bedrooms || home.bedrooms >= Number(bedrooms)) &&
    (!furnished || home.furnished) &&
    (!short || home.shortTerm) &&
    (!internet || home.internetIncluded) &&
    (!search || `${home.title} ${home.area} ${home.summary}`.toLowerCase().includes(search.toLowerCase()))
  ), [area, maxBudget, bedrooms, furnished, short, internet, search]);
  const toggleSaved = (id: string) => setSaved(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);

  return (
    <div className="homes-current">
      <header className="site-header">
        <div className="header-inner"><a href="#top" className="brand" aria-label="Beyt home">Beyt</a></div>
      </header>
      <main className="page-wrap" id="top">
        <section className="hero">
          <div>
            <div className="eyebrow">A more considered arrival</div>
            <h1 className="serif">Find your place<br />in Egypt, with clarity.</h1>
            <p>Thoughtful homes, real cost context and a local human to help you navigate the details. Begin with a shortlist — no account needed.</p>
          </div>
          <aside className="hero-note"><strong>Preview inventory, plainly labeled.</strong>These example homes show how property details, review dates and monthly costs will be presented. None are live offers or confirmed available.</aside>
        </section>
        <section className="search-panel" aria-label="Search homes">
          <div className="search-row">
            <div><label className="field-label" htmlFor="current-searchText">Search by area or feel</label><input id="current-searchText" className="control" placeholder="Try Zamalek or leafy streets" value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div><label className="field-label" htmlFor="current-area">Neighbourhood</label><select id="current-area" className="control" value={area} onChange={event => setArea(event.target.value)}><option value="">Any area</option>{neighborhoods.map(name => <option key={name}>{name}</option>)}</select></div>
            <div><label className="field-label" htmlFor="current-budget">Monthly total up to</label><select id="current-budget" className="control" value={maxBudget} onChange={event => setMaxBudget(event.target.value)}><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select></div>
            <div><label className="field-label" htmlFor="current-beds">Bedrooms</label><select id="current-beds" className="control" value={bedrooms} onChange={event => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option></select></div>
            <button className="search-button" onClick={() => document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth' })}>Show homes</button>
          </div>
          <div className="filter-row">
            <label className="filter-chip"><input type="checkbox" checked={furnished} onChange={event => setFurnished(event.target.checked)} /> Furnished</label>
            <label className="filter-chip"><input type="checkbox" checked={short} onChange={event => setShort(event.target.checked)} /> Short-term considered</label>
            <label className="filter-chip"><input type="checkbox" checked={internet} onChange={event => setInternet(event.target.checked)} /> Internet included</label>
          </div>
        </section>
        <section id="homes">
          <div className="section-head">
            <div><div className="eyebrow">Start with a shortlist</div><h2 className="serif">Homes worth a closer look</h2></div>
            <span className="results-meta">{filtered.length} sample {filtered.length === 1 ? 'home' : 'homes'} · Preview inventory</span>
          </div>
          {filtered.length ? <div className="listing-grid">{filtered.map(home => <ListingCard key={home.id} home={home} saved={saved.includes(home.id)} onSave={toggleSaved} />)}</div> : <div className="empty-state"><h2>No homes match just yet</h2><p>Try widening your budget or clearing a filter. We can also help you shape a brief.</p><button className="secondary-button" onClick={() => { setArea(''); setMaxBudget(''); setBedrooms(''); setSearch(''); setFurnished(false); setShort(false); setInternet(false); }}>Clear all filters</button></div>}
        </section>
      </main>
    </div>
  );
}