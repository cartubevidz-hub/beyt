import { Bookmark, MapPin } from 'lucide-react';
import './_group.css';

export function Expanded() {
  return (
    <div className="nav-preview">
      <header className="site-header">
        <div className="header-inner">
          <a href="/" className="brand" aria-label="Beyt home">Beyt</a>
          <nav className="header-nav" aria-label="Main navigation">
            <a href="/" className="header-nav-link" aria-current="page">Explore rentals</a>
            <a href="/saved" className="header-nav-link header-secondary-link">
              <span className="header-nav-icon"><Bookmark size={15} aria-hidden="true" />Saved</span>
            </a>
            <a href="/neighbourhoods" className="header-nav-link header-secondary-link">
              <span className="header-nav-icon"><MapPin size={15} aria-hidden="true" />Neighbourhoods</span>
            </a>
            <a href="/admin" className="header-admin-link">Manage properties</a>
          </nav>
        </div>
      </header>
      <main className="nav-context">
        <span className="nav-context-label">Cairo rentals &amp; investment properties</span>
        <h1>Property decisions, made clearer.</h1>
      </main>
    </div>
  );
}
