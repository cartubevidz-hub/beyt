import './_group.css';

export function Current() {
  return (
    <div className="nav-preview">
      <header className="site-header">
        <div className="header-inner">
          <a href="/" className="brand" aria-label="Beyt home">Beyt</a>
          <nav className="header-nav" aria-label="Main navigation">
            <a href="/" className="header-nav-link">Explore rentals</a>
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
