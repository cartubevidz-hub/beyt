import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Bookmark,
  Building2,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  MapPin,
  Ruler,
  Sofa,
  Wifi,
  X,
} from "lucide-react";
import "./_group.css";

type Rental = {
  id: string;
  title: string;
  area: string;
  rent: number;
  fees: number;
  utilities: number;
  brokerFee: string;
  beds: number;
  baths: number;
  sqm: number;
  furnished: boolean;
  shortTerm: boolean;
  internet: boolean;
  images: string[];
  summary: string;
  rules: string[];
  available: string;
};

const photos = {
  cairo: "/__mockup/images/cairo-interior.jpg",
  zamalek: "/__mockup/images/zamalek-living.jpg",
  newCairo: "/__mockup/images/newcairo-bedroom.jpg",
};

const rentals: Rental[] = [
  {
    id: "zamalek-light",
    title: "Furnished two-bedroom rental in Zamalek",
    area: "Zamalek",
    rent: 42000,
    fees: 3500,
    utilities: 2800,
    brokerFee: "One month rent, if applicable — confirm before any commitment",
    beds: 2,
    baths: 2,
    sqm: 132,
    furnished: true,
    shortTerm: true,
    internet: true,
    images: [photos.cairo, photos.zamalek, photos.newCairo],
    summary:
      "A furnished two-bedroom apartment on a leafy Zamalek street, close to galleries, cafés and the river. Confirm current condition and included features directly.",
    rules: [
      "Building reception is staffed during the day",
      "Quiet hours after 10 pm",
      "Pets considered with owner approval",
      "Elevator and backup generator in building",
    ],
    available: "15 Oct 2026",
  },
  {
    id: "maadi-garden",
    title: "Three-bedroom Maadi apartment with garden access",
    area: "Maadi",
    rent: 36000,
    fees: 2800,
    utilities: 3200,
    brokerFee: "One month rent, if applicable — confirm before any commitment",
    beds: 3,
    baths: 2,
    sqm: 158,
    furnished: true,
    shortTerm: false,
    internet: false,
    images: [photos.zamalek, photos.cairo, photos.newCairo],
    summary:
      "A spacious apartment in leafy Maadi, with a practical family layout and access to everyday neighbourhood services. Confirm the garden arrangement and lease terms with the owner.",
    rules: [
      "Residential building with doorman",
      "Balcony faces a quiet side street",
      "Internet provider options to be confirmed",
      "Longer lease terms only in this sample listing",
    ],
    available: "20 Oct 2026",
  },
  {
    id: "new-cairo-suite",
    title: "Furnished two-bedroom rental in New Cairo",
    area: "New Cairo",
    rent: 29000,
    fees: 4200,
    utilities: 2400,
    brokerFee: "No broker fee stated in this preview — verify directly",
    beds: 2,
    baths: 2,
    sqm: 118,
    furnished: true,
    shortTerm: true,
    internet: true,
    images: [photos.newCairo, photos.cairo, photos.zamalek],
    summary:
      "A newer apartment with practical building amenities and access to New Cairo offices. Confirm compound facilities, access rules and rental terms before proceeding.",
    rules: [
      "Gated compound entry",
      "Visitor registration at gate",
      "Shared pool shown for illustration; confirm access",
      "Flexible lease terms subject to owner approval",
    ],
    available: "12 Oct 2026",
  },
  {
    id: "dokki-residence",
    title: "Unfurnished one-bedroom rental in Dokki",
    area: "Dokki",
    rent: 24500,
    fees: 1900,
    utilities: 3100,
    brokerFee: "One month rent, if applicable — confirm before any commitment",
    beds: 1,
    baths: 1,
    sqm: 86,
    furnished: false,
    shortTerm: false,
    internet: false,
    images: [photos.cairo, photos.newCairo, photos.zamalek],
    summary:
      "A bright, unfurnished apartment in central Dokki with convenient access to universities, clinics and local shops. Confirm the unit condition, building services and lease terms directly.",
    rules: [
      "Unfurnished unit; preview styling is illustrative",
      "Building concierge until 8 pm",
      "Ask about water pressure at viewing",
      "Lease terms vary by owner",
    ],
    available: "6 Oct 2026",
  },
  {
    id: "maadi-balcony",
    title: "Furnished two-bedroom apartment in Maadi",
    area: "Maadi",
    rent: 33000,
    fees: 2500,
    utilities: 2900,
    brokerFee: "One month rent, if applicable — confirm before any commitment",
    beds: 2,
    baths: 1,
    sqm: 109,
    furnished: true,
    shortTerm: true,
    internet: false,
    images: [photos.zamalek, photos.newCairo, photos.cairo],
    summary:
      "A furnished apartment with a street-facing balcony in a quieter part of Maadi, close to local cafés. Verify the current condition, included services and rental terms with the owner.",
    rules: [
      "Balcony is street-facing",
      "Building has a lift",
      "Internet installation is tenant arranged",
      "No smoking in shared areas",
    ],
    available: "24 Oct 2026",
  },
  {
    id: "zamalek-studio",
    title: "Compact furnished rental in Zamalek",
    area: "Zamalek",
    rent: 27000,
    fees: 2200,
    utilities: 2300,
    brokerFee: "One month rent, if applicable — confirm before any commitment",
    beds: 1,
    baths: 1,
    sqm: 72,
    furnished: true,
    shortTerm: true,
    internet: true,
    images: [photos.newCairo, photos.cairo, photos.zamalek],
    summary:
      "A compact furnished apartment close to Zamalek’s shops, restaurants and riverside walks. Confirm the layout, included internet and current rental availability directly.",
    rules: [
      "Suitable for one or two residents",
      "Building reception in lobby",
      "Internet included in this preview estimate",
      "Confirm laundry facilities with the property manager",
    ],
    available: "9 Oct 2026",
  },
];

const areas: Record<string, { highlights: string; street: string; internet: string; power: string }> = {
  Zamalek: {
    highlights: "Walkable cafés, galleries, river paths and groceries; central island location.",
    street: "Lively main roads; quieter residential side streets",
    internet: "Generally good; confirm provider and speed at address",
    power: "Building backup varies by property",
  },
  Maadi: {
    highlights: "Green streets, international schools, family services and relaxed local cafés.",
    street: "Leafy residential pockets with calmer evenings",
    internet: "Multiple providers in many streets; check exact building",
    power: "Generator provision differs by building",
  },
  "New Cairo": {
    highlights: "Newer compounds, malls and offices; car journeys are part of daily life.",
    street: "More spacious and generally quieter; traffic on key routes",
    internet: "Newer infrastructure in many compounds; verify contract options",
    power: "Compound-level backup may be available; confirm scope",
  },
  Dokki: {
    highlights: "Central transport links, universities, clinics and everyday neighbourhood shops.",
    street: "Urban and active; quieter streets exist away from main avenues",
    internet: "Provider availability varies street by street",
    power: "Confirm generator and lift backup with building",
  },
};

const total = (home: Rental) => home.rent + home.fees + home.utilities;
const money = (amount: number) => `EGP ${amount.toLocaleString("en-US")}`;

function InspiredHeader({ onSaved }: { onSaved: () => void }) {
  return (
    <header className="site-header inspired-header" id="top">
      <div className="header-inner">
        <a href="#top" className="brand" aria-label="Beyt home">
          Beyt
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#similar-rentals" className="header-nav-link" aria-current="page">
            Explore rentals
          </a>
          <button type="button" className="header-nav-link inspired-saved-nav" onClick={onSaved}>
            <span className="header-nav-icon">
              <Bookmark size={15} />
              Saved
            </span>
          </button>
          <a href="#area-overview" className="header-nav-link header-secondary-link">
            <span className="header-nav-icon">
              <MapPin size={15} />
              Neighbourhoods
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Inspired() {
  const [homeId, setHomeId] = useState("zamalek-light");
  const [activePhoto, setActivePhoto] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedOpen, setSavedOpen] = useState(false);
  const home = rentals.find((item) => item.id === homeId) ?? rentals[0];
  const homeTotal = total(home);
  const activeArea = areas[home.area];
  const related = rentals
    .filter((item) => item.id !== home.id)
    .sort(
      (a, b) =>
        Number(b.area === home.area) - Number(a.area === home.area) ||
        Math.abs(a.beds - home.beds) - Math.abs(b.beds - home.beds),
    )
    .slice(0, 3);
  const savedHomes = rentals.filter((item) => savedIds.includes(item.id));

  useEffect(() => setActivePhoto(0), [home.id]);

  useEffect(() => {
    if (!viewerOpen && !savedOpen) return;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewerOpen(false);
        setSavedOpen(false);
      }
      if (viewerOpen && event.key === "ArrowLeft") {
        setActivePhoto((index) => (index - 1 + home.images.length) % home.images.length);
      }
      if (viewerOpen && event.key === "ArrowRight") {
        setActivePhoto((index) => (index + 1) % home.images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = priorOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [viewerOpen, savedOpen, home.images.length]);

  const toggleSaved = (id: string) => {
    setSavedIds((current) =>
      current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id],
    );
  };
  const chooseHome = (id: string) => {
    setHomeId(id);
    setViewerOpen(false);
    setSavedOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const showPhoto = (index: number) => {
    setActivePhoto((index + home.images.length) % home.images.length);
  };

  return (
    <div className="app-shell inspired-detail">
      <style>{`
        .inspired-detail { --inspired-moss: #23443d; --inspired-paper: #f7f5ee; --inspired-clay: #c47f68; }
        .inspired-detail .inspired-header { background: rgba(247,245,238,.96); }
        .inspired-detail .inspired-saved-nav { border: 0; padding: 0; background: transparent; font: inherit; cursor: pointer; }
        .inspired-detail .inspired-saved-nav:hover { color: var(--ink); }
        .inspired-layout { position: relative; display: grid; grid-template-columns: minmax(0,1.58fr) minmax(300px,.78fr); align-items: start; gap: 27px 40px; padding-top: 25px; padding-bottom: 74px; }
        .inspired-story { min-width: 0; }
        .inspired-crumb { margin-bottom: 12px; }
        .inspired-gallery { position: relative; display: grid; grid-template-columns: minmax(0,1.85fr) minmax(155px,.78fr); gap: 8px; height: clamp(340px,38vw,480px); overflow: hidden; border-radius: 12px; background: #e7e3d8; }
        .inspired-gallery-main, .inspired-gallery-side button { position: relative; display: block; min-width: 0; min-height: 0; overflow: hidden; padding: 0; border: 0; background: #e7e3d8; }
        .inspired-gallery-main img, .inspired-gallery-side img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform .55s cubic-bezier(.2,.7,.2,1); }
        .inspired-gallery-main:hover img, .inspired-gallery-side button:hover img { transform: scale(1.025); }
        .inspired-gallery-side { display: grid; min-height: 0; grid-template-rows: 1fr 1fr; gap: 8px; }
        .inspired-image-wash { position: absolute; inset: 52% 0 0; pointer-events: none; background: linear-gradient(transparent,rgba(17,35,29,.3)); }
        .inspired-photo-flag { position: absolute; right: 13px; bottom: 13px; display: inline-flex; align-items: center; gap: 7px; padding: 8px 10px; border: 1px solid rgba(255,255,255,.55); border-radius: 6px; background: rgba(247,245,238,.94); color: #304e45; font-size: 10px; font-weight: 700; }
        .inspired-photo-flag svg { color: #9a705e; }
        .inspired-image-count { position: absolute; left: 15px; bottom: 15px; color: #fff; font-size: 10px; font-weight: 700; letter-spacing: .09em; text-shadow: 0 1px 8px rgba(0,0,0,.35); }
        .inspired-thumb-row { display: flex; align-items: center; gap: 8px; margin: 10px 0 0; }
        .inspired-thumb { width: 66px; height: 52px; overflow: hidden; padding: 0; border: 2px solid transparent; border-radius: 5px; background: #e8e4da; opacity: .74; }
        .inspired-thumb.is-active { border-color: var(--clay); opacity: 1; }
        .inspired-thumb img { width: 100%; height: 100%; display: block; object-fit: cover; }
        .inspired-thumb-count { margin-left: 4px; color: #87938b; font-size: 10px; }
        .inspired-intro { padding: 21px 1px 22px; }
        .inspired-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-top: 12px; }
        .inspired-heading h1 { max-width: 650px; margin: 0; color: var(--ink); font-size: clamp(31px,3.7vw,45px); font-weight: 600; line-height: 1.04; }
        .inspired-detail .detail-save { margin-top: 3px; padding: 9px 12px; }
        .inspired-location-line { display: flex; align-items: center; gap: 7px; margin-top: 11px; color: #708078; font-size: 11px; }
        .inspired-location-line svg { color: #9c745f; }
        .inspired-detail .detail-summary { max-width: 660px; margin-top: 13px; }
        .inspired-attributes { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 8px; margin: 19px 0 15px; }
        .inspired-attribute { min-height: 68px; display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid var(--line); border-radius: 12px; background: rgba(255,254,250,.72); }
        .inspired-attribute:nth-child(3n) { border-right: 1px solid var(--line); }
        .inspired-attribute:nth-child(n+4) { border-top: 1px solid var(--line); }
        .inspired-attribute > svg { flex: 0 0 auto; color: #a4735e; }
        .inspired-attribute small, .inspired-attribute strong { display: block; }
        .inspired-attribute small { color: #849088; font-size: 9px; }
        .inspired-attribute strong { margin-top: 3px; color: var(--ink); font-size: 12px; font-weight: 700; }
        .inspired-availability { display: flex; align-items: center; gap: 8px; color: #536c61; font-size: 10px; }
        .inspired-availability svg { color: #a4735e; }
        .inspired-availability small { margin-right: 3px; color: #87938a; }
        .inspired-detail .detail-section { padding: 21px 0; }
        .inspired-section-heading { display: flex; align-items: center; gap: 10px; }
        .inspired-section-heading > span { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 50%; background: #eeece2; color: #527064; }
        .inspired-detail .detail-section h2 { margin-bottom: 9px; }
        .inspired-area-note { display: flex; gap: 8px; align-items: flex-start; margin: 12px 0 7px; padding: 11px 12px; border: 1px solid #e9e5db; border-radius: 7px; background: rgba(255,254,250,.55); color: #7a8780; font-size: 10px; line-height: 1.5; }
        .inspired-area-note svg { flex: 0 0 auto; margin-top: 1px; color: #a4735e; }
        .inspired-cost-card { top: 101px; padding: 22px; }
        .inspired-price-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .inspired-period-tag { padding: 5px 7px; border-radius: 3px; background: #edf0e9; color: #60796d; font-size: 8px; font-weight: 700; letter-spacing: .09em; }
        .inspired-detail .clarity-detail-total { margin-top: 10px; font-size: clamp(27px,3vw,35px); }
        .inspired-cost-caption { color: #77857d; font-size: 10px; line-height: 1.5; }
        .inspired-cost-date { display: flex; gap: 9px; align-items: center; margin: 17px 0 3px; padding: 11px 0; border-top: 1px solid #eeede6; border-bottom: 1px solid #eeede6; color: #a4735e; }
        .inspired-cost-date span, .inspired-cost-date small, .inspired-cost-date strong { display: block; }
        .inspired-cost-date small { color: #8a948c; font-size: 9px; }
        .inspired-cost-date strong { margin-top: 3px; color: var(--ink); font-size: 11px; }
        .inspired-disclosure { display: flex; gap: 8px; align-items: flex-start; margin: 11px 0 14px; padding: 10px 11px; border-radius: 6px; background: #f4efe6; color: #756f60; font-size: 9px; line-height: 1.55; }
        .inspired-disclosure svg { flex: 0 0 auto; margin-top: 1px; color: #a4735e; }
        .inspired-related { grid-column: 1 / -1; padding-top: 7px; }
        .inspired-related-top { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-bottom: 17px; }
        .inspired-related-top h2 { margin: 5px 0 4px; color: var(--ink); font-size: 28px; }
        .inspired-related-top p { margin: 0; color: #7c8981; font-size: 11px; }
        .inspired-related-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 17px; }
        .inspired-related-card { position: relative; min-width: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 9px; background: #fffefa; transition: transform .2s,box-shadow .2s; }
        .inspired-related-card:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(42,56,47,.08); }
        .inspired-related-image { position: relative; width: 100%; height: 185px; display: block; overflow: hidden; padding: 0; border: 0; background: #e7e3d8; }
        .inspired-related-image img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform .45s; }
        .inspired-related-card:hover .inspired-related-image img { transform: scale(1.03); }
        .inspired-related-image > span { position: absolute; left: 10px; top: 10px; padding: 6px 7px; border-radius: 3px; background: rgba(250,248,240,.96); color: #53665e; font-size: 8px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; }
        .inspired-related-save { position: absolute; top: 9px; right: 9px; width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid rgba(35,63,57,.07); border-radius: 50%; background: rgba(250,248,240,.96); color: #31534b; }
        .inspired-related-save.is-saved { color: #b46955; }
        .inspired-related-body { padding: 13px 14px 14px; }
        .inspired-related-area { color: #7c8981; font-size: 9px; font-weight: 600; }
        .inspired-related-title { min-height: 42px; display: block; width: 100%; margin: 5px 0 8px; padding: 0; border: 0; background: transparent; color: var(--ink); font: 600 15px/1.35 var(--app-font-serif); letter-spacing: -.025em; text-align: left; }
        .inspired-related-specs { display: flex; flex-wrap: wrap; gap: 8px; padding-bottom: 10px; border-bottom: 1px solid #eeeae1; color: #74837b; font-size: 9px; }
        .inspired-related-cost { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding-top: 10px; }
        .inspired-related-cost strong { font-size: 15px; letter-spacing: -.03em; }
        .inspired-related-cost span { color: #89938a; font-size: 9px; }
        .inspired-related-caption { margin-top: 3px; color: #7d8980; font-size: 8px; }
        .inspired-sample-note { display: flex; align-items: center; gap: 8px; margin-top: 14px; color: #78867e; font-size: 9px; line-height: 1.5; }
        .inspired-sample-note > span { width: 5px; height: 5px; flex: 0 0 auto; border-radius: 50%; background: var(--clay); }
        .inspired-accordion-list { margin-top: 3px; border-top: 1px solid var(--line); }
        .inspired-accordion { border-bottom: 1px solid var(--line); }
        .inspired-accordion > summary { min-height: 78px; display: flex; align-items: center; gap: 13px; list-style: none; cursor: pointer; }
        .inspired-accordion > summary::-webkit-details-marker, .inspired-cost-details > summary::-webkit-details-marker { display: none; }
        .inspired-accordion > summary:focus-visible, .inspired-cost-details > summary:focus-visible { outline: 2px solid #54756a; outline-offset: 3px; border-radius: 7px; }
        .inspired-accordion-icon { width: 38px; height: 38px; flex: 0 0 auto; display: grid; place-items: center; border-radius: 12px; background: #e9eee6; color: #496858; }
        .inspired-accordion-title { min-width: 0; display: flex; flex: 1; flex-direction: column; gap: 5px; }
        .inspired-accordion-title strong { color: #304b3f; font-size: 12px; font-weight: 650; }
        .inspired-accordion-title small { color: #879188; font-size: 9px; }
        .inspired-accordion-chevron, .inspired-cost-chevron { flex: 0 0 auto; color: #718078; transition: transform .2s ease; }
        .inspired-accordion[open] .inspired-accordion-chevron, .inspired-cost-details[open] .inspired-cost-chevron { transform: rotate(180deg); }
        .inspired-accordion-content { padding: 0 10px 23px 51px; }
        .inspired-accordion-content > p { margin: 0 0 12px; color: #66776e; font-size: 11px; line-height: 1.7; }
        .inspired-detail-pills { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 13px; }
        .inspired-detail-pills > span { min-height: 30px; display: inline-flex; align-items: center; gap: 6px; padding: 0 9px; border: 1px solid #e8e4d9; border-radius: 99px; background: #fffefa; color: #66776e; font-size: 9px; }
        .inspired-detail-pills svg { color: #98715e; }
        .inspired-small-note { margin: 14px 0 0; color: #89938b; font-size: 9px; line-height: 1.6; }
        .inspired-cost-details { margin-top: 17px; border-top: 1px solid #eeede6; border-bottom: 1px solid #eeede6; }
        .inspired-cost-details > summary { min-height: 47px; display: flex; align-items: center; justify-content: space-between; gap: 12px; list-style: none; color: #52675d; font-size: 10px; font-weight: 650; cursor: pointer; }
        .inspired-cost-details .cost-breakdown { margin-top: 0; }
        .inspired-cost-details .inspired-disclosure { margin-bottom: 10px; }
        .inspired-cost-details .broker-fee-context { padding: 4px 0 10px; }
        .inspired-mobile-bar { display: none; }
        .inspired-overlay { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 20px; background: rgba(20,35,30,.82); animation: fadeIn .18s ease both; }
        .inspired-viewer { width: min(1080px,100%); padding: 19px; border: 1px solid rgba(239,236,225,.55); border-radius: 12px; background: #f8f6ef; box-shadow: 0 25px 90px rgba(0,0,0,.25); animation: rise .2s ease both; }
        .inspired-viewer-head { display: flex; justify-content: space-between; align-items: start; gap: 15px; padding-bottom: 13px; }
        .inspired-viewer-head h2 { margin: 5px 0 0; color: var(--ink); font-size: 20px; }
        .inspired-close { width: 35px; height: 35px; display: grid; place-items: center; border: 1px solid #e2e3db; border-radius: 50%; background: transparent; color: #597067; }
        .inspired-viewer-stage { position: relative; height: min(62dvh,650px); overflow: hidden; border-radius: 7px; background: #e7e3d8; }
        .inspired-viewer-stage > img { width: 100%; height: 100%; display: block; object-fit: contain; }
        .inspired-step { position: absolute; top: 50%; width: 42px; height: 42px; display: grid; place-items: center; transform: translateY(-50%); border: 1px solid rgba(255,255,255,.55); border-radius: 50%; background: rgba(248,246,239,.92); color: var(--ink); }
        .inspired-step.is-prev { left: 13px; }
        .inspired-step.is-next { right: 13px; }
        .inspired-viewer-thumbs { display: flex; align-items: center; gap: 9px; margin-top: 12px; }
        .inspired-viewer-thumbs button { width: 70px; height: 53px; overflow: hidden; padding: 0; border: 2px solid transparent; border-radius: 5px; background: #e7e3d8; opacity: .7; }
        .inspired-viewer-thumbs button.is-active { border-color: var(--clay); opacity: 1; }
        .inspired-viewer-thumbs img { width: 100%; height: 100%; display: block; object-fit: cover; }
        .inspired-viewer-thumbs span { margin-left: auto; color: #78867e; font-size: 10px; }
        .inspired-saved-panel { width: min(490px,100%); max-height: min(84dvh,760px); overflow: auto; padding: 22px; border: 1px solid #e6e3da; border-radius: 12px; background: #f8f6ef; box-shadow: 0 25px 90px rgba(0,0,0,.25); animation: rise .2s ease both; }
        .inspired-saved-head { display: flex; justify-content: space-between; align-items: start; gap: 12px; }
        .inspired-saved-head h2 { margin: 5px 0 12px; color: var(--ink); font: 600 25px var(--app-font-serif); }
        .inspired-saved-list { display: grid; gap: 9px; }
        .inspired-saved-item { display: grid; grid-template-columns: 78px 1fr auto; align-items: center; gap: 11px; padding: 8px; border: 1px solid #e8e4d9; border-radius: 7px; background: #fffefa; }
        .inspired-saved-pick { display: contents; color: var(--ink); text-align: left; }
        .inspired-saved-pick img { width: 78px; height: 62px; grid-row: 1; border-radius: 4px; object-fit: cover; }
        .inspired-saved-pick span { grid-column: 2; color: #7e8b83; font-size: 9px; }
        .inspired-saved-pick strong { display: block; margin-bottom: 4px; color: var(--ink); font: 600 12px/1.3 var(--app-font-serif); }
        .inspired-unsave { width: 31px; height: 31px; display: grid; place-items: center; border: 1px solid #e6e2d9; border-radius: 50%; background: #fffefa; color: #a96854; }
        .inspired-empty-saved { padding: 25px 10px 13px; color: #78867e; text-align: center; }
        .inspired-empty-saved svg { color: #b77b64; }
        .inspired-empty-saved strong { display: block; margin-top: 10px; color: var(--ink); font: 600 16px var(--app-font-serif); }
        .inspired-empty-saved p { margin: 6px auto 0; font-size: 10px; line-height: 1.6; }
        .inspired-detail :is(button,a):focus-visible { outline: 3px solid rgba(189,119,94,.58); outline-offset: 3px; }
        @media (max-width: 900px) {
          .inspired-layout { grid-template-columns: minmax(0,1.22fr) minmax(260px,.78fr); gap: 23px; }
          .inspired-gallery { height: 320px; grid-template-columns: minmax(0,1.7fr) minmax(112px,.7fr); }
          .inspired-related-grid { gap: 12px; }
          .inspired-related-image { height: 148px; }
          .inspired-related-body { padding: 11px; }
        }
        @media (max-width: 700px) {
          .inspired-layout { display: flex; flex-direction: column; gap: 0; padding: 17px 17px 108px; }
          .inspired-story, .inspired-cost-card, .inspired-related { width: 100%; }
          .inspired-crumb { margin-bottom: 10px; }
          .inspired-gallery { height: auto; aspect-ratio: 1.17; grid-template-columns: 1fr; border-radius: 9px; }
          .inspired-gallery-main { min-height: 0; }
          .inspired-gallery-side { display: none; }
          .inspired-image-count { bottom: 13px; }
          .inspired-photo-flag { right: 10px; bottom: 9px; font-size: 9px; }
          .inspired-thumb-row { gap: 7px; margin-top: 8px; }
          .inspired-thumb { width: 56px; height: 44px; }
          .inspired-intro { padding: 18px 0 18px; }
          .inspired-heading { gap: 8px; }
          .inspired-heading h1 { font-size: clamp(28px,8vw,35px); }
          .inspired-detail .detail-save { padding: 8px 9px; font-size: 9px; }
          .inspired-location-line { font-size: 10px; }
          .inspired-detail .detail-summary { font-size: 12px; }
          .inspired-attributes { grid-template-columns: repeat(2,minmax(0,1fr)); margin-top: 17px; }
          .inspired-attribute { min-height: 65px; }
          .inspired-attribute:nth-child(3n) { border-right: 1px solid var(--line); }
          .inspired-attribute:nth-child(2n) { border-right: 1px solid var(--line); }
          .inspired-attribute:nth-child(3) { border-top: 1px solid var(--line); }
          .inspired-attribute:nth-child(n+4) { border-top: 1px solid var(--line); }
          .inspired-accordion > summary { min-height: 71px; gap: 10px; }
          .inspired-accordion-icon { width: 35px; height: 35px; border-radius: 11px; }
          .inspired-accordion-content { padding: 0 3px 19px 45px; }
          .inspired-attribute strong { font-size: 11px; }
          .inspired-cost-card { position: static; margin: 0 0 23px; padding: 18px; }
          .inspired-detail .clarity-detail-total { font-size: 30px; }
          .inspired-detail .reserve-button { min-height: 46px; }
          .inspired-related { padding-top: 13px; }
          .inspired-related-top { align-items: flex-start; flex-direction: column; gap: 8px; }
          .inspired-related-top h2 { font-size: 25px; }
          .inspired-related-grid { grid-template-columns: 1fr; gap: 11px; }
          .inspired-related-card { display: grid; grid-template-columns: 38% minmax(0,1fr); min-height: 140px; }
          .inspired-related-image { height: 100%; min-height: 140px; }
          .inspired-related-image > span { top: 7px; left: 6px; padding: 5px 6px; font-size: 7px; }
          .inspired-related-save { top: 7px; right: 6px; bottom: auto; width: 29px; height: 29px; }
          .inspired-related-body { padding: 10px; }
          .inspired-related-title { min-height: auto; margin: 5px 0; font-size: 13px; }
          .inspired-related-specs { gap: 6px; padding-bottom: 7px; font-size: 8px; }
          .inspired-related-cost { padding-top: 7px; }
          .inspired-related-cost strong { font-size: 14px; }
          .inspired-related-caption { font-size: 7px; }
          .inspired-mobile-bar { position: fixed; z-index: 40; right: 0; bottom: 0; left: 0; min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px max(17px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(17px,env(safe-area-inset-left)); border-top: 1px solid var(--line); background: rgba(247,245,238,.97); box-shadow: 0 -8px 30px rgba(42,56,47,.06); backdrop-filter: blur(12px); }
          .inspired-mobile-bar span, .inspired-mobile-bar strong { display: block; }
          .inspired-mobile-bar span { color: #7c8981; font-size: 8px; }
          .inspired-mobile-bar strong { margin-top: 3px; font-size: 15px; }
          .inspired-mobile-bar .primary-button { min-height: 42px; padding: 0 12px; font-size: 9px; }
          .inspired-overlay { padding: 10px; }
          .inspired-viewer { padding: 12px; }
          .inspired-viewer-head h2 { max-width: 280px; font-size: 16px; }
          .inspired-viewer-stage { height: min(55dvh,480px); }
          .inspired-step { width: 36px; height: 36px; }
          .inspired-viewer-thumbs button { width: 56px; height: 43px; }
          .inspired-viewer-thumbs { gap: 6px; }
          .inspired-saved-panel { padding: 17px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .inspired-detail *, .inspired-detail *::before, .inspired-detail *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
        }
      `}</style>
      <InspiredHeader onSaved={() => setSavedOpen(true)} />
      <main className="page-wrap inspired-layout">
        <div className="inspired-story">
          <a href="#similar-rentals" className="detail-back inspired-crumb">
            <ArrowLeft size={15} />
            Back to rentals
          </a>
          <section className="inspired-gallery" aria-label="Illustrative rental photos">
            <button
              type="button"
              className="inspired-gallery-main"
              onClick={() => setViewerOpen(true)}
              aria-label={`Open photo ${activePhoto + 1} of ${home.images.length}`}
            >
              <img src={home.images[activePhoto]} alt={`Illustrative sample view ${activePhoto + 1} of ${home.title}`} />
              <span className="inspired-image-wash" />
              <span className="inspired-image-count">
                PREVIEW IMAGE&nbsp;&nbsp; {String(activePhoto + 1).padStart(2, "0")} / {String(home.images.length).padStart(2, "0")}
              </span>
              <span className="inspired-photo-flag">
                <Camera size={14} />
                View all photos
              </span>
            </button>
            <div className="inspired-gallery-side" aria-label="More sample photos">
              {home.images.map((src, index) => index !== activePhoto && (
                <button
                  key={`${home.id}-side-${index}`}
                  type="button"
                  aria-label={`Show sample photo ${index + 1}`}
                  onClick={() => showPhoto(index)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </section>
          <div className="inspired-thumb-row" role="group" aria-label="Choose a sample property photo">
            {home.images.map((src, index) => (
              <button
                className={`inspired-thumb${activePhoto === index ? " is-active" : ""}`}
                key={`${home.id}-thumb-${index}`}
                type="button"
                aria-label={`Show photo ${index + 1} of ${home.images.length}`}
                aria-pressed={activePhoto === index}
                onClick={() => showPhoto(index)}
              >
                <img src={src} alt="" />
              </button>
            ))}
            <span className="inspired-thumb-count">Illustrative sample photos</span>
          </div>

          <section className="inspired-intro">
            <span className="sample-pill detail-sample-pill">Sample rental · not a live offer</span>
            <div className="eyebrow detail-eyebrow">{home.area} · Cairo</div>
            <div className="inspired-heading">
              <h1 className="serif">{home.title}</h1>
              <button
                type="button"
                className={`detail-save${savedIds.includes(home.id) ? " is-saved" : ""}`}
                onClick={() => toggleSaved(home.id)}
                aria-pressed={savedIds.includes(home.id)}
              >
                <Heart size={16} fill={savedIds.includes(home.id) ? "currentColor" : "none"} />
                {savedIds.includes(home.id) ? "Saved" : "Save"}
              </button>
            </div>
            <div className="inspired-location-line">
              <MapPin size={14} />
              <span>{home.area}, Cairo</span>
              <span aria-hidden="true">·</span>
              <span>Area context only</span>
            </div>
            <p className="detail-summary">{home.summary}</p>

            <div className="inspired-attributes" aria-label="Property attributes">
              <div className="inspired-attribute">
                <BedDouble size={18} />
                <span><small>Bedrooms</small><strong>{home.beds}</strong></span>
              </div>
              <div className="inspired-attribute">
                <Bath size={18} />
                <span><small>Bathrooms</small><strong>{home.baths}</strong></span>
              </div>
              <div className="inspired-attribute">
                <Ruler size={18} />
                <span><small>Interior area</small><strong>{home.sqm} m²</strong></span>
              </div>
              <div className="inspired-attribute">
                <Sofa size={18} />
                <span><small>Furnishing</small><strong>{home.furnished ? "Furnished" : "Unfurnished"}</strong></span>
              </div>
            </div>
            <div className="inspired-availability">
              <CalendarDays size={14} />
              <span><small>Example availability</small> · {home.available}</span>
            </div>
          </section>

          <section className="inspired-accordion-list" aria-label="More rental information">
            <details className="inspired-accordion">
              <summary>
                <span className="inspired-accordion-icon"><Building2 size={16} /></span>
                <span className="inspired-accordion-title"><strong>Building &amp; lease details</strong><small>{home.rules.length} notes to review</small></span>
                <ChevronDown size={17} className="inspired-accordion-chevron" aria-hidden="true" />
              </summary>
              <div className="inspired-accordion-content">
                <div className="inspired-detail-pills">
                  <span><Sofa size={13} />{home.furnished ? "Furnished" : "Unfurnished"}</span>
                  <span><Wifi size={13} />Internet {home.internet ? "included" : "not included"}</span>
                  <span><CalendarDays size={13} />{home.shortTerm ? "Flexible terms to ask about" : "Longer lease"}</span>
                </div>
                <div className="rule-list">
                  {home.rules.map((rule) => <div key={rule}><Check size={14} />{rule}</div>)}
                </div>
                <p className="inspired-small-note">Sample information only. Confirm current availability, lease terms, services and fees directly before making a commitment.</p>
              </div>
            </details>
            <details className="inspired-accordion" id="area-overview">
              <summary>
                <span className="inspired-accordion-icon"><MapPin size={16} /></span>
                <span className="inspired-accordion-title"><strong>About {home.area}</strong><small>Area context · not an exact address</small></span>
                <ChevronDown size={17} className="inspired-accordion-chevron" aria-hidden="true" />
              </summary>
              <div className="inspired-accordion-content">
                <p>{activeArea.highlights}</p>
                <div className="metric"><span>Street feel</span><strong>{activeArea.street}</strong></div>
                <div className="metric"><span>Internet</span><strong>{activeArea.internet}</strong></div>
                <div className="metric"><span>Power cuts</span><strong>{activeArea.power}</strong></div>
                <div className="inspired-area-note"><MapPin size={14} /><span>Area-level context only. Exact property addresses are not shown in this preview.</span></div>
                <a href="#area-overview" className="subtle-link">Explore neighbourhood guides <ArrowRight size={13} /></a>
              </div>
            </details>
          </section>
        </div>

        <aside className="cost-card inspired-cost-card" aria-label="Monthly rental estimate">
          <div className="inspired-price-head">
            <span className="eyebrow">Price information</span>
            <span className="inspired-period-tag">MONTHLY ESTIMATE</span>
          </div>
          <strong className="clarity-detail-total">{money(homeTotal)}</strong>
          <span className="inspired-cost-caption">Rent, building fees + utilities estimate</span>
          <div className="inspired-cost-date">
            <CalendarDays size={16} />
            <span><small>Example availability</small><strong>{home.available}</strong></span>
          </div>
          <details className="inspired-cost-details">
            <summary>View price breakdown &amp; fees<ChevronDown size={16} className="inspired-cost-chevron" aria-hidden="true" /></summary>
            <div className="cost-breakdown">
              <div className="cost-line"><span>Monthly rent</span><strong>{money(home.rent)}</strong></div>
              <div className="cost-line"><span>Building fees</span><strong>{money(home.fees)}</strong></div>
              <div className="cost-line"><span>Utilities estimate</span><strong>{money(home.utilities)}</strong></div>
              <div className="cost-total"><span>Estimated monthly total</span><strong>{money(homeTotal)}</strong></div>
            </div>
            <div className="inspired-disclosure"><Check size={13} /><span>Sample price and availability are illustrative. Utility use and provider costs vary; confirm each amount directly.</span></div>
            <div className="broker-fee-context"><strong>Broker fee</strong><p>{home.brokerFee}</p></div>
          </details>
          <button type="button" className="primary-button reserve-button" disabled>
            Viewing requests unavailable <ArrowRight size={16} />
          </button>
          <p className="reserve-inline-disclaimer">
            This is sample content. Viewing requests are available only for shared, active listings.
          </p>
        </aside>

        <section className="inspired-related" id="similar-rentals" aria-labelledby="similar-rentals-title">
          <div className="inspired-related-top">
            <div>
              <div className="eyebrow">Compare your options</div>
              <h2 id="similar-rentals-title" className="serif">Similar rental homes</h2>
              <p>Other Cairo rentals to compare. Example listings and prices are illustrative.</p>
            </div>
            <a href="#similar-rentals-title" className="subtle-link">
              More in {home.area} <ArrowRight size={14} />
            </a>
          </div>
          <div className="inspired-related-grid">
            {related.map((item) => {
              const itemTotal = total(item);
              const isSaved = savedIds.includes(item.id);
              return (
                <article className="inspired-related-card" key={item.id}>
                  <button
                    type="button"
                    className="inspired-related-image"
                    onClick={() => chooseHome(item.id)}
                    aria-label={`View ${item.title}`}
                  >
                    <img src={item.images[0]} alt={`Illustrative sample photo for ${item.title}`} />
                    <span>Sample preview</span>
                  </button>
                  <button
                    type="button"
                    className={`inspired-related-save${isSaved ? " is-saved" : ""}`}
                    onClick={() => toggleSaved(item.id)}
                    aria-label={isSaved ? `Remove ${item.title} from saved homes` : `Save ${item.title}`}
                    aria-pressed={isSaved}
                  >
                    <Heart size={15} fill={isSaved ? "currentColor" : "none"} />
                  </button>
                  <div className="inspired-related-body">
                    <div className="inspired-related-area">{item.area} <span>·</span> Cairo</div>
                    <button type="button" className="inspired-related-title" onClick={() => chooseHome(item.id)}>
                      {item.title}
                    </button>
                    <div className="inspired-related-specs">
                      <span>{item.beds} bed</span><span>{item.baths} bath</span><span>{item.sqm} m²</span>
                    </div>
                    <div className="inspired-related-cost"><strong>{money(itemTotal)}</strong><span>per month*</span></div>
                    <div className="inspired-related-caption">Illustrative all-in monthly estimate</div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="inspired-sample-note">
            <span />
            Sample properties, photos, prices and dates are for illustration; availability is not confirmed.
          </div>
        </section>
      </main>

      <div className="inspired-mobile-bar">
        <div><span>Estimated monthly total</span><strong>{money(homeTotal)}</strong></div>
        <button type="button" className="primary-button" disabled>Viewing unavailable <ArrowRight size={14} /></button>
      </div>

      {viewerOpen && (
        <div
          className="inspired-overlay"
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setViewerOpen(false); }}
        >
          <section className="inspired-viewer" role="dialog" aria-modal="true" aria-labelledby="inspired-photo-title">
            <div className="inspired-viewer-head">
              <div>
                <div className="eyebrow">Property photos · illustrative sample images</div>
                <h2 id="inspired-photo-title" className="serif">{home.title}</h2>
              </div>
              <button type="button" className="inspired-close" aria-label="Close photo viewer" onClick={() => setViewerOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="inspired-viewer-stage">
              <img src={home.images[activePhoto]} alt={`Illustrative sample view ${activePhoto + 1} of ${home.title}`} />
              <button type="button" className="inspired-step is-prev" aria-label="Previous photo" onClick={() => showPhoto(activePhoto - 1)}>
                <ChevronLeft size={22} />
              </button>
              <button type="button" className="inspired-step is-next" aria-label="Next photo" onClick={() => showPhoto(activePhoto + 1)}>
                <ChevronRight size={22} />
              </button>
            </div>
            <div className="inspired-viewer-thumbs" role="group" aria-label="Choose a photo">
              {home.images.map((src, index) => (
                <button
                  key={`${home.id}-viewer-${index}`}
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={activePhoto === index}
                  className={activePhoto === index ? "is-active" : ""}
                  onClick={() => showPhoto(index)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
              <span>{activePhoto + 1} of {home.images.length} · sample photos</span>
            </div>
          </section>
        </div>
      )}

      {savedOpen && (
        <div
          className="inspired-overlay"
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setSavedOpen(false); }}
        >
          <section className="inspired-saved-panel" role="dialog" aria-modal="true" aria-labelledby="saved-homes-title">
            <div className="inspired-saved-head">
              <div>
                <div className="eyebrow">Your shortlist</div>
                <h2 id="saved-homes-title">Saved rentals</h2>
              </div>
              <button type="button" className="inspired-close" aria-label="Close saved homes" onClick={() => setSavedOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {savedHomes.length === 0 ? (
              <div className="inspired-empty-saved">
                <Bookmark size={20} />
                <strong>No saved rentals yet</strong>
                <p>Use the heart beside a property to keep it here while you compare.</p>
              </div>
            ) : (
              <div className="inspired-saved-list">
                {savedHomes.map((item) => (
                  <div className="inspired-saved-item" key={`saved-${item.id}`}>
                    <button type="button" className="inspired-saved-pick" onClick={() => chooseHome(item.id)}>
                      <img src={item.images[0]} alt="" />
                      <span><strong>{item.title}</strong>{item.area} · {money(total(item))} / month*</span>
                    </button>
                    <button
                      type="button"
                      className="inspired-unsave"
                      aria-label={`Remove ${item.title} from saved homes`}
                      onClick={() => toggleSaved(item.id)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
