import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import '../beyt-home-search/_group.css';
import '../beyt-home-search/CairoSearch.css';
import './_group.css';

const sampleAvailability = [
  '2026-10-15',
  '2026-10-20',
  '2026-10-12',
  '2026-10-06',
  '2026-10-24',
  '2026-10-09',
];

export function AvailabilitySearch({ withAvailability }: { withAvailability: boolean }) {
  const [intent, setIntent] = useState<'buy' | 'rent'>('rent');
  const [search, setSearch] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [minimumArea, setMinimumArea] = useState('');
  const [availableBy, setAvailableBy] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [furnished, setFurnished] = useState(false);

  const matchingCount = useMemo(
    () => sampleAvailability.filter((date) => !withAvailability || !availableBy || date <= availableBy).length,
    [availableBy, withAvailability],
  );

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (intent === 'buy') {
      const location = search.trim() ? ` in ${search.trim()}` : ' anywhere in Egypt';
      window.open(`https://t.me/beyt_egypt?text=${encodeURIComponent(`Hi Beyt, I'm looking to buy a residential home${location}.`)}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className={`beyt-home-current beyt-home-redesign beyt-availability-preview${withAvailability ? ' has-availability' : ''}`}>
      <main className="page-wrap">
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
            <button className="clarity-search-submit" type="submit">{intent === 'rent' ? 'Search rentals' : 'Ask about buying'}<ArrowRight size={15} /></button>
          </form>
          {intent === 'rent' ? <>
            <div className="clarity-search-filters">
              <label className="clarity-quick-filter"><span>Bedrooms</span><select aria-label="Minimum bedrooms" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Monthly total up to</span><select aria-label="Maximum monthly total" value={maxBudget} onChange={(event) => setMaxBudget(event.target.value)}><option value="">Any budget</option><option value="30000">EGP 30,000</option><option value="40000">EGP 40,000</option><option value="50000">EGP 50,000</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              <label className="clarity-quick-filter"><span>Minimum area</span><select aria-label="Minimum area in square metres" value={minimumArea} onChange={(event) => setMinimumArea(event.target.value)}><option value="">Any size</option><option value="75">75 m²</option><option value="100">100 m²</option><option value="125">125 m²</option><option value="150">150 m²</option></select><ChevronDown size={13} aria-hidden="true" /></label>
              {withAvailability && <div className="clarity-quick-filter clarity-quick-filter--date">
                <label htmlFor="preview-available-by">Available by</label>
                <div className="clarity-date-input-wrap"><CalendarDays size={13} aria-hidden="true" /><input id="preview-available-by" type="date" aria-label="Move-in date; show homes available on or before this date" value={availableBy} onChange={(event) => setAvailableBy(event.target.value)} />{availableBy && <button type="button" aria-label="Clear move-in date" onClick={() => setAvailableBy('')}><X size={12} /></button>}</div>
              </div>}
              <button type="button" className={`clarity-filter-toggle${filtersOpen ? ' is-open' : ''}`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={15} />More filters<ChevronDown size={13} /></button>
              <span className="clarity-residential-tag">Residential</span>
            </div>
            {filtersOpen && <div className="clarity-filter-panel"><label className="filter-chip"><input type="checkbox" checked={furnished} onChange={(event) => setFurnished(event.target.checked)} />Furnished</label></div>}
          </> : <p className="clarity-buyer-guidance">This preview shows sample rentals in Cairo, not sale listings. Share your preferred location above to ask Beyt about buying anywhere in Egypt.</p>}
        </section>
        <p className="availability-preview-note" aria-live="polite">
          {withAvailability
            ? availableBy
              ? `${matchingCount} of 6 illustrative homes have a recorded availability date on or before ${new Date(`${availableBy}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}. Confirm all dates with Beyt.`
              : 'Choose a move-in date to narrow the illustrative homes by their example availability dates.'
            : 'Current search controls. Example property details and availability are not live offers.'}
        </p>
      </main>
    </div>
  );
}
