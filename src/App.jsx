import { useEffect, useMemo, useState } from 'react';
import { FLAVOURS, PACKS, STOCKISTS } from './data/flavours';
import SodaCan3D from './components/SodaCan3D';
import { renderAllCanSnapshots } from './utils/can3d';

export default function App() {
  const [selectedFlavourId, setSelectedFlavourId] = useState('tarragon');
  const [outgoingFlavour, setOutgoingFlavour] = useState(null);
  const [transitionDir, setTransitionDir] = useState('next');
  const [animId, setAnimId] = useState(0);
  const [selectedPackSize, setSelectedPackSize] = useState(12);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [canSnapshots, setCanSnapshots] = useState({});

  const activeFlavour = useMemo(
    () => FLAVOURS.find((f) => f.id === selectedFlavourId) || FLAVOURS[0],
    [selectedFlavourId]
  );

  const selectFlavour = (nextId) => {
    if (nextId === selectedFlavourId) return;
    const prevIdx = FLAVOURS.findIndex((f) => f.id === selectedFlavourId);
    const nextIdx = FLAVOURS.findIndex((f) => f.id === nextId);
    setTransitionDir(nextIdx >= prevIdx ? 'next' : 'prev');
    setOutgoingFlavour(activeFlavour);
    setSelectedFlavourId(nextId);
    setAnimId((n) => n + 1);
  };

  useEffect(() => {
    if (!outgoingFlavour) return;
    const timer = setTimeout(() => setOutgoingFlavour(null), 680);
    return () => clearTimeout(timer);
  }, [animId, outgoingFlavour]);

  const activePack = useMemo(
    () => PACKS.find((p) => p.size === selectedPackSize) || PACKS[1],
    [selectedPackSize]
  );

  useEffect(() => {
    try {
      const snaps = renderAllCanSnapshots(FLAVOURS);
      setCanSnapshots(snaps);
    } catch {
      // Fallback handled gracefully if WebGL is unavailable
    }
  }, []);

  const totalCans = cart.reduce((sum, item) => sum + item.packSize * item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleAddToCart = () => {
    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.flavourId === activeFlavour.id && item.packSize === activePack.size
      );
      if (existing) {
        return prev.map((item) =>
          item === existing ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          flavourId: activeFlavour.id,
          flavourName: activeFlavour.name,
          dotColor: activeFlavour.dotColor,
          packSize: activePack.size,
          price: activePack.price,
          qty: 1,
        },
      ];
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="page-shell">
      {/* HERO SECTION */}
      <header
        className="hero-section"
        style={{
          backgroundColor: activeFlavour.heroBg,
          color: activeFlavour.heroText,
        }}
      >
        <nav className="top-nav container" aria-label="Main navigation">
          <a href="#" className="brand-wordmark">
            Pshik
          </a>
          <div className="nav-right">
            <div className="nav-links">
              <a
                href="#flavours"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('flavours');
                }}
              >
                Flavours
              </a>
              <a
                href="#story"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('story');
                }}
              >
                Story
              </a>
              <a
                href="#order"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('order');
                }}
              >
                Order
              </a>
            </div>
            <button
              type="button"
              className="cart-pill"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart, ${totalCans} cans`}
            >
              Cart {totalCans}
            </button>
          </div>
        </nav>

        <div className="hero-stage container">
          <div className="hero-title-wrap">
            {outgoingFlavour && (
              <span
                key={`out-title-${animId}`}
                className={`hero-display-title is-exiting-${transitionDir}`}
                aria-hidden="true"
              >
                {outgoingFlavour.name}
              </span>
            )}
            <h1
              key={`in-title-${animId}`}
              className={`hero-display-title ${
                animId > 0 ? `is-entering-${transitionDir}` : ''
              }`}
              aria-live="polite"
            >
              {activeFlavour.name}
            </h1>

            {outgoingFlavour && canSnapshots[outgoingFlavour.id] && (
              <div
                key={`out-can-${animId}`}
                className={`hero-can-overlay is-can-exiting-${transitionDir}`}
                aria-hidden="true"
              >
                <img
                  src={canSnapshots[outgoingFlavour.id]}
                  alt=""
                  className="can-arc-snapshot"
                />
              </div>
            )}

            <div
              key={`in-can-${animId}`}
              className={`hero-can-overlay ${
                animId > 0 ? `is-can-entering-${transitionDir}` : ''
              }`}
            >
              <SodaCan3D flavour={activeFlavour} />
              <span className="drag-hint">Drag to turn the can</span>
            </div>
          </div>

          <div className="hero-meta-row">
            <p className="hero-description">{activeFlavour.description}</p>

            <div className="hero-stats-cta">
              <div className="hero-nutrition">
                <div className="stat-item">
                  <strong>{activeFlavour.kcal}</strong>
                  <span>kcal / 100 ml</span>
                </div>
                <div className="stat-item">
                  <strong>{activeFlavour.sugar}</strong>
                  <span>sugar / 100 ml</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary-pill"
                onClick={() => scrollToSection('order')}
              >
                Order a pack
              </button>
            </div>
          </div>

          <div className="flavour-selector" role="tablist" aria-label="Choose flavour">
            {FLAVOURS.map((flavour) => {
              const isActive = flavour.id === activeFlavour.id;
              return (
                <button
                  key={flavour.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`flavour-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectFlavour(flavour.id)}
                >
                  <span
                    className="flavour-dot"
                    style={{ backgroundColor: flavour.dotColor }}
                    aria-hidden="true"
                  />
                  <span>{flavour.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 4-COLUMN FLAVOUR GRID */}
      <section id="flavours" className="flavour-grid" aria-label="All flavours">
        {FLAVOURS.map((flavour) => (
          <article
            key={flavour.id}
            className="flavour-card"
            style={{
              backgroundColor: flavour.cardBg,
              color: flavour.cardText,
            }}
            onClick={() => {
              selectFlavour(flavour.id);
              scrollToSection('order');
            }}
          >
            <h2 className="flavour-card-title">{flavour.name}</h2>
            <div className="flavour-card-media">
              {canSnapshots[flavour.id] ? (
                <img
                  src={canSnapshots[flavour.id]}
                  alt={`Pshik ${flavour.name} 355 ml can`}
                  className="flavour-can-img"
                />
              ) : (
                <div className="can-placeholder" />
              )}
            </div>
            <dl className="flavour-card-specs">
              <div>
                <dt>Kcal</dt>
                <dd>{flavour.kcal}</dd>
              </div>
              <div>
                <dt>Sugar</dt>
                <dd>{flavour.sugar}</dd>
              </div>
            </dl>
          </article>
        ))}
      </section>

      {/* BRAND STORY */}
      <section id="story" className="story-section container">
        <div className="story-grid">
          <h2 className="story-headline">
            The lemonades from the old kiosk, without the syrup.
          </h2>
          <div className="story-copy">
            <p>
              Tarragon, pear, cherry and cream soda were the four flavours sold
              from every street kiosk when our parents were kids.
            </p>
            <p>
              We kept the recipes and changed what goes in them: real juice and
              herbs, cane sugar, and about half as much of it.
            </p>
            <p className="story-footnote">
              Bottled in Minsk. 355 ml cans, recycled and recyclable.
            </p>
          </div>
        </div>
      </section>

      {/* ORDER A PACK */}
      <section id="order" className="order-section container">
        <div className="order-grid">
          <div className="order-intro">
            <h2 className="section-heading">Order a pack</h2>
            <p className="order-subcopy">
              Mix any flavours. Delivery across the city the next day, free from
              24 cans.
            </p>
          </div>

          <div className="order-controls">
            <div className="pack-options" role="radiogroup" aria-label="Pack size">
              {PACKS.map((pack) => {
                const isSelected = pack.size === selectedPackSize;
                return (
                  <button
                    key={pack.size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`pack-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedPackSize(pack.size)}
                  >
                    <span className="pack-count">{pack.label}</span>
                    <span className="pack-sub">{pack.sublabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="price-row">
              <span className="price-total">${activePack.price}</span>
              <span className="price-per-can">{activePack.perCan}</span>
            </div>

            <button
              type="button"
              className="btn-add-cart"
              onClick={handleAddToCart}
            >
              {addedFeedback
                ? `Added ${activePack.size} cans of ${activeFlavour.name}`
                : `Add ${activePack.size} cans of ${activeFlavour.name}`}
            </button>
          </div>
        </div>
      </section>

      {/* STOCKISTS */}
      <section className="stockists-section container" aria-labelledby="stockists-title">
        <h2 id="stockists-title" className="section-heading">
          Also on the shelf at
        </h2>
        <div className="stockists-grid">
          {STOCKISTS.map((place) => (
            <div key={place.name} className="stockist-item">
              <h3>{place.name}</h3>
              <p>{place.address}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-top">
          <div className="newsletter-block">
            <p className="newsletter-label">
              New flavour every summer. Hear about it first.
            </p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                placeholder="Your email"
                aria-label="Your email"
              />
              <button type="submit">
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </form>
          </div>

          <div className="footer-links">
            <a href="#flavours">Instagram</a>
            <a href="#order">Wholesale</a>
            <a href="mailto:hello@pshik.drinks">hello@pshik.drinks</a>
            <span>© 2026 Pshik</span>
          </div>
        </div>

        <div className="footer-giant-wordmark" aria-hidden="true">
          Pshik
        </div>
      </footer>

      {/* SLIDE-OVER CART DRAWER */}
      {cartOpen && (
        <div
          className="cart-backdrop"
          onClick={() => setCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <h2>Your Pack ({totalCans} cans)</h2>
              <button
                type="button"
                className="cart-close"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="cart-empty">
                Your pack is empty. Pick a flavour and pack size to get started.
              </p>
            ) : (
              <ul className="cart-list">
                {cart.map((item, idx) => (
                  <li key={`${item.flavourId}-${item.packSize}`} className="cart-item">
                    <div className="cart-item-info">
                      <span
                        className="flavour-dot"
                        style={{ backgroundColor: item.dotColor }}
                      />
                      <div>
                        <strong>
                          {item.flavourName} · {item.packSize} cans
                        </strong>
                        <span>${item.price} per pack</span>
                      </div>
                    </div>
                    <div className="cart-qty-controls">
                      <button
                        type="button"
                        onClick={() => updateCartQty(idx, -1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(idx, 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {cart.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="cart-summary-row">
                  <span>Delivery</span>
                  <span>{totalCans >= 24 ? 'Free' : 'Next-day Minsk'}</span>
                </div>
                <div className="cart-summary-row total">
                  <span>Total</span>
                  <span>${totalPrice}</span>
                </div>
                <button
                  type="button"
                  className="btn-add-cart"
                  onClick={() => {
                    setCart([]);
                    setCartOpen(false);
                  }}
                >
                  Place order — ${totalPrice}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
