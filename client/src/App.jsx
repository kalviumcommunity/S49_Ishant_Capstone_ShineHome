import { useCallback, useEffect, useState } from 'react';
import AiAutocompleteSearch from './components/AiAutocompleteSearch';
import './App.css';

const CATEGORIES = [
  {
    id: 'designs',
    tag: '01 / Studio',
    name: 'Curated Designs',
    description:
      'Explore room concepts with interactive product hotspots and direct designer consultation.',
    meta: 'GET /api/designs',
  },
  {
    id: 'furniture',
    tag: '02 / Living',
    name: 'Furniture',
    description:
      'Shop sofas, solid walnut tables, accent seating, and modular storage pieces by style.',
    meta: 'GET /api/products?department=Furniture',
  },
  {
    id: 'appliances',
    tag: '03 / Essentials',
    name: 'Appliances',
    description:
      'Discover architectural lighting, smart chandeliers, and quiet home air purifiers.',
    meta: 'GET /api/products?department=Appliances',
  },
];

function App() {
  const [apiHealth, setApiHealth] = useState({
    state: 'checking',
    dbState: null,
    timestamp: null,
    error: null,
  });

  const checkHealth = useCallback(async (signal) => {
    setApiHealth((prev) => ({ ...prev, state: 'checking', error: null }));
    try {
      const response = await fetch('/api/health', { signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      setApiHealth({
        state: 'online',
        dbState: data.dbState || 'connected',
        timestamp: data.timestamp || null,
        error: null,
      });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiHealth({
        state: 'offline',
        dbState: null,
        timestamp: null,
        error: 'Backend unreachable on port 5000',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkHealth(controller.signal);
    return () => controller.abort();
  }, [checkHealth]);

  const statusLabel =
    apiHealth.state === 'online'
      ? `API Online (${apiHealth.dbState})`
      : apiHealth.state === 'checking'
        ? 'Checking API...'
        : 'API Offline';

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand">
            <span className="brand-mark">SH</span>
            <span>ShineHome</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#designs">Curated Designs</a>
            <a href="#furniture">Furniture</a>
            <a href="#appliances">Appliances</a>
          </nav>

          <div className="status-pill" role="status" aria-live="polite">
            <span className={`status-dot ${apiHealth.state}`} aria-hidden="true" />
            <span>{statusLabel}</span>
          </div>
        </div>
      </header>

      <main id="top" className="main-content">
        <div className="container">
          <section className="hero">
            <p className="hero-eyebrow">Interior Design Showcase &amp; Home Decor</p>
            <h1 className="hero-title">
              Curated rooms designed to inspire—and built to shop piece by piece.
            </h1>
            <p className="hero-subtitle">
              ShineHome connects interior design concepts, interactive room hotspots, and
              modern furniture and lighting catalogs in one seamless workspace.
            </p>
            <div className="hero-actions">
              <a href="#ai-search" className="btn btn-primary">
                Try AI Search
              </a>
              <a href="#categories" className="btn btn-secondary">
                Explore Collections
              </a>
            </div>
          </section>

          <AiAutocompleteSearch />

          <section id="categories" className="section">
            <div className="section-header">
              <h2 className="section-title">Platform Collections</h2>
              <span className="section-caption">Powered by ShineHome REST API</span>
            </div>

            <div className="category-grid">
              {CATEGORIES.map((item) => (
                <article key={item.id} id={item.id} className="category-card">
                  <span className="category-tag">{item.tag}</span>
                  <h3 className="category-name">{item.name}</h3>
                  <p className="category-desc">{item.description}</p>
                  <span className="category-meta">{item.meta}</span>
                </article>
              ))}
            </div>
          </section>

          <section id="api-status" className="api-panel" aria-label="Backend API health">
            <div>
              <h2 className="api-panel-title">Backend Connection: {statusLabel}</h2>
              <p className="api-panel-details">
                {apiHealth.state === 'online'
                  ? `Proxied /api/health responded at ${apiHealth.timestamp}`
                  : apiHealth.error || 'Waiting for /api/health response via Vite proxy.'}
              </p>
            </div>
            <button
              type="button"
              className="btn-refresh"
              onClick={() => checkHealth()}
            >
              Recheck /api/health
            </button>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          ShineHome Capstone — Monochrome Frontend Shell (React + Vite)
        </div>
      </footer>
    </div>
  );
}

export default App;
