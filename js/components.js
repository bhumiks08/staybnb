/**
 * Staybnb Shared UI Components
 * Reusable header (with top-center iPhone-pill logo), footer, and property cards.
 */
(function (global) {
  'use strict';

  const { escapeHtml, formatCurrency } = global.StaybnbUtils;
  const Storage = global.StaybnbStorage;

  const SVG_ICONS = {
    logoMark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5"></path>
      <path d="M6.5 9.5V20a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9.5"></path>
      <circle cx="12" cy="14" r="2.2"></circle>
    </svg>`,
    heart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>`,
    star: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
    </svg>`,
    menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
      <line x1="4" y1="7" x2="20" y2="7"></line>
      <line x1="4" y1="12" x2="20" y2="12"></line>
      <line x1="4" y1="17" x2="20" y2="17"></line>
    </svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>`,
  };

  /**
   * Render the shared sticky navigation bar with top-center iPhone-camera-pill Staybnb logo.
   * @param {string} activePage - 'home' | 'property' | 'favourites'
   */
  function renderHeader(activePage) {
    const mount = document.getElementById('site-header');
    if (!mount) return;

    const favCount = Storage.getFavourites().length;
    const prefs = Storage.getPreferences();

    mount.className = 'site-header';
    mount.innerHTML = `
      <div class="container header-inner">
        <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
          ${SVG_ICONS.menu}
        </button>

        <nav class="header-nav" aria-label="Primary navigation">
          <a href="index.html" class="nav-link ${activePage === 'home' ? 'is-active' : ''}">Explore</a>
          <a href="index.html#destinations" class="nav-link">Destinations</a>
          <a href="index.html#listings" class="nav-link">Stays</a>
        </nav>

        <div class="brand-pill-wrap">
          <a href="index.html" class="brand-pill" aria-label="Staybnb home">
            <span class="brand-pill__lens">${SVG_ICONS.logoMark}</span>
            <span class="brand-pill__text">Staybnb</span>
            <span class="brand-pill__dot" aria-hidden="true"></span>
          </a>
        </div>

        <div class="header-actions">
          <label for="header-currency-select" class="sr-only">Preferred currency</label>
          <select id="header-currency-select" class="currency-select" aria-label="Preferred currency">
            <option value="USD" ${prefs.currency === 'USD' ? 'selected' : ''}>USD ($)</option>
            <option value="EUR" ${prefs.currency === 'EUR' ? 'selected' : ''}>EUR (€)</option>
            <option value="GBP" ${prefs.currency === 'GBP' ? 'selected' : ''}>GBP (£)</option>
            <option value="INR" ${prefs.currency === 'INR' ? 'selected' : ''}>INR (₹)</option>
          </select>

          <a href="favourites.html" class="header-fav-btn ${activePage === 'favourites' ? 'is-active' : ''}" aria-label="Saved favourites and trips">
            ${SVG_ICONS.heart}
            <span class="fav-label">Favourites</span>
            <span class="fav-count-badge" id="header-fav-count">${favCount}</span>
          </a>
        </div>
      </div>

      <div class="mobile-drawer" id="mobile-drawer">
        <div class="mobile-drawer__links">
          <a href="index.html" class="nav-link ${activePage === 'home' ? 'is-active' : ''}">Explore Stays</a>
          <a href="index.html#destinations" class="nav-link">Featured Destinations</a>
          <a href="index.html#listings" class="nav-link">Popular Listings</a>
          <a href="favourites.html" class="nav-link ${activePage === 'favourites' ? 'is-active' : ''}">Saved Favourites &amp; Preferences (${favCount})</a>
        </div>
      </div>
    `;

    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const currencySelect = document.getElementById('header-currency-select');
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        Storage.updatePreferences({ currency: e.target.value });
        global.dispatchEvent(new CustomEvent('staybnb:currency-changed', { detail: e.target.value }));
        global.StaybnbUtils.showToast(`Display currency updated to ${e.target.value}`, 'info');
      });
    }
  }

  /**
   * Update the header favourite counter badge across pages.
   */
  function updateHeaderFavCount() {
    const badge = document.getElementById('header-fav-count');
    if (badge) {
      badge.textContent = String(Storage.getFavourites().length);
    }
  }

  /**
   * Render the shared footer with portfolio & demonstration disclaimer.
   */
  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;

    mount.className = 'site-footer';
    mount.innerHTML = `
      <div class="container footer-inner">
        <div>
          <span class="pill-tag pill-tag--blush">Staybnb Portfolio Showcase</span>
          <p class="footer-disclaimer">
            Demonstration accommodation discovery and booking UI built with HTML, CSS, JavaScript, and LocalStorage.
            No real accounts, live availability, reservations, or payments are processed.
          </p>
        </div>
        <div class="footer-links">
          <a href="index.html">Explore</a>
          <a href="index.html#destinations">Destinations</a>
          <a href="favourites.html">Favourites &amp; Preferences</a>
        </div>
      </div>
    `;
  }

  /**
   * Build HTML markup for a single property card.
   * @param {Object} property
   * @param {string} currency
   * @returns {string}
   */
  function createPropertyCardMarkup(property, currency) {
    const isSaved = Storage.isFavourite(property.id);
    const priceFormatted = formatCurrency(property.pricePerNight, currency);
    const primaryAlt =
      Array.isArray(property.imageAlts) && property.imageAlts[0]
        ? property.imageAlts[0]
        : `${property.title} in ${property.location}`;

    return `
      <article class="property-card" data-property-id="${escapeHtml(property.id)}">
        <div class="property-card__media">
          <img
            src="${escapeHtml(property.images[0])}"
            alt="${escapeHtml(primaryAlt)}"
            loading="lazy"
          />
          <span class="property-card__type">${escapeHtml(property.type)}</span>
          <button
            type="button"
            class="fav-heart-btn ${isSaved ? 'is-saved' : ''}"
            data-fav-toggle="${escapeHtml(property.id)}"
            aria-label="${isSaved ? 'Remove from favourites' : 'Save to favourites'}"
            aria-pressed="${isSaved ? 'true' : 'false'}"
          >
            ${SVG_ICONS.heart}
          </button>
        </div>

        <div class="property-card__body">
          <div class="property-card__top-row">
            <span class="property-card__location">${escapeHtml(property.location)}</span>
            <span class="rating-badge" aria-label="Rated ${property.rating} out of 5">
              ${SVG_ICONS.star} ${property.rating.toFixed(2)}
            </span>
          </div>

          <h3 class="property-card__title">
            <a href="property.html?id=${encodeURIComponent(property.id)}">
              ${escapeHtml(property.title)}
            </a>
          </h3>

          <p class="property-card__specs">
            Up to ${property.maxGuests} guests · ${property.bedrooms} ${property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · ${property.baths} ${property.baths === 1 ? 'bath' : 'baths'}
          </p>

          <div class="property-card__footer">
            <div class="price-block">
              <strong>${escapeHtml(priceFormatted)}</strong>
              <span>/ night</span>
            </div>
            <span class="card-cta-label">View stay</span>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Bind click events on all [data-fav-toggle] buttons within a root element.
   * @param {HTMLElement} rootEl
   * @param {Function} [onChange]
   */
  function bindFavouriteButtons(rootEl, onChange) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const propId = btn.getAttribute('data-fav-toggle');
        const result = Storage.toggleFavourite(propId);
        btn.classList.toggle('is-saved', result.saved);
        btn.setAttribute('aria-pressed', String(result.saved));
        btn.setAttribute(
          'aria-label',
          result.saved ? 'Remove from favourites' : 'Save to favourites'
        );
        updateHeaderFavCount();
        global.StaybnbUtils.showToast(
          result.saved ? 'Saved to Favourites' : 'Removed from Favourites',
          result.saved ? 'success' : 'info'
        );
        if (typeof onChange === 'function') {
          onChange(propId, result.saved);
        }
      });
    });
  }

  global.StaybnbComponents = {
    SVG_ICONS,
    renderHeader,
    renderFooter,
    updateHeaderFavCount,
    createPropertyCardMarkup,
    bindFavouriteButtons,
  };
})(window);
