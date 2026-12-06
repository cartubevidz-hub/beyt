import "./_group.css";
import { Bookmark, MapPin } from "lucide-react";

export function Current() {
  return (
    <main className="discovery-preview">
      <section id="homes" className="clarity-results map-discovery">
        <div className="section-head"><div><div className="eyebrow">Cairo rental examples</div><h2 className="serif">Start with homes around Cairo.</h2></div><div className="clarity-results-actions"><a href="/saved" className="clarity-saved-link"><Bookmark size={13} />Saved properties</a><span className="results-meta">6 matching rentals</span></div></div>
        <div className="clarity-sample-notice"><span />This preview shows illustrative Cairo rentals and availability dates. Beyt helps renters and buyers across Egypt; confirm current availability with the team.</div>
        <div className="mobile-discovery-tabs" role="tablist" aria-label="Browse view">
          <button type="button" role="tab" aria-selected="true" className="is-active"><MapPin size={15} />Map</button>
          <button type="button" role="tab" aria-selected="false">Matching rentals <span>6</span></button>
        </div>
      </section>
    </main>
  );
}
