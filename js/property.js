/**
 * Staybnb Property Detail, Image Gallery & Demo Booking System Controller
 */
(function (global) {
  'use strict';

  const Utils = global.StaybnbUtils;
  const Storage = global.StaybnbStorage;
  const Data = global.StaybnbData;
  const Components = global.StaybnbComponents;

  let currentProperty = null;
  let activeImageIndex = 0;

  function resolvePropertyFromUrl() {
    const params = Utils.getQueryParams();
    const id = params.get('id');
    return Data.getPropertyById(id) || Data.PROPERTIES[0];
  }

  function renderPropertyDetail() {
    const root = document.getElementById('property-detail-root');
    if (!root || !currentProperty) return;

    const currency = Storage.getPreferences().currency;
    const isSaved = Storage.isFavourite(currentProperty.id);
    const today = Utils.getTodayISO();
    const lastSearch = Storage.getLastSearch();

    const initialCheckIn =
      lastSearch.checkIn && lastSearch.checkIn >= today
        ? lastSearch.checkIn
        : Utils.addDaysISO(today, 7);
    const initialCheckOut =
      lastSearch.checkOut && lastSearch.checkOut > initialCheckIn
        ? lastSearch.checkOut
        : Utils.addDaysISO(initialCheckIn, 3);
    const initialGuests = Math.min(
      Math.max(1, Number(lastSearch.guests || 2)),
      currentProperty.maxGuests
    );

    document.title = `${currentProperty.title} — Staybnb`;

    const guestOptions = Array.from({ length: currentProperty.maxGuests }, (_, idx) => {
      const n = idx + 1;
      return `<option value="${n}" ${n === initialGuests ? 'selected' : ''}>${n} ${n === 1 ? 'guest' : 'guests'}</option>`;
    }).join('');

    const getImageAlt = (idx) =>
      Array.isArray(currentProperty.imageAlts) && currentProperty.imageAlts[idx]
        ? currentProperty.imageAlts[idx]
        : `${currentProperty.title} photo ${idx + 1}`;

    root.innerHTML = `
      <div class="detail-hero-header">
        <div>
          <h1 class="detail-title">${Utils.escapeHtml(currentProperty.title)}</h1>
          <div class="detail-meta-row">
            <span class="rating-badge">${Components.SVG_ICONS.star} ${currentProperty.rating.toFixed(2)} (${currentProperty.reviewCount} reviews)</span>
            <span>·</span>
            <span>${Utils.escapeHtml(currentProperty.location)}</span>
            <span>·</span>
            <span class="pill-tag pill-tag--blush">${Utils.escapeHtml(currentProperty.type)}</span>
          </div>
        </div>

        <button
          type="button"
          class="btn btn-secondary"
          id="detail-fav-btn"
          data-fav-toggle="${Utils.escapeHtml(currentProperty.id)}"
          aria-pressed="${isSaved ? 'true' : 'false'}"
        >
          ${Components.SVG_ICONS.heart}
          <span id="detail-fav-label">${isSaved ? 'Saved to Favourites' : 'Save to Favourites'}</span>
        </button>
      </div>

      <!-- Image Gallery -->
      <section class="gallery-layout" aria-label="Property photo gallery">
        <div class="gallery-main">
          <img
            id="gallery-main-img"
            src="${Utils.escapeHtml(currentProperty.images[0])}"
            alt="${Utils.escapeHtml(getImageAlt(0))}"
          />
          <button type="button" class="gallery-nav-btn gallery-nav-btn--prev" id="gallery-prev" aria-label="Previous photo">‹</button>
          <button type="button" class="gallery-nav-btn gallery-nav-btn--next" id="gallery-next" aria-label="Next photo">›</button>
        </div>

        <div class="gallery-thumbs">
          ${currentProperty.images
            .slice(0, 3)
            .map(
              (src, idx) => `
              <button
                type="button"
                class="gallery-thumb-btn ${idx === 0 ? 'is-active' : ''}"
                data-thumb-index="${idx}"
                aria-label="View photo ${idx + 1}"
              >
                <img src="${Utils.escapeHtml(src)}" alt="${Utils.escapeHtml(getImageAlt(idx))}" />
              </button>
            `
            )
            .join('')}
        </div>
      </section>

      <!-- Main Details & Booking Grid -->
      <div class="detail-grid">
        <div>
          <article class="detail-card">
            <div class="host-strip">
              <div class="host-info">
                <div class="host-avatar" aria-hidden="true">${Utils.escapeHtml(currentProperty.hostInitials)}</div>
                <div>
                  <h2 style="margin: 0 0 2px; font-size: 1.12rem;">Hosted by ${Utils.escapeHtml(currentProperty.hostName)}</h2>
                  <p style="margin: 0; font-size: 0.86rem; color: var(--ink-secondary);">${Utils.escapeHtml(currentProperty.hostTagline)}</p>
                </div>
              </div>
              <span class="pill-tag pill-tag--sage">Available: ${Utils.escapeHtml(currentProperty.availabilityWindow)}</span>
            </div>

            <div class="specs-pills">
              <span class="pill-tag pill-tag--blush">${currentProperty.maxGuests} max guests</span>
              <span class="pill-tag pill-tag--blush">${currentProperty.bedrooms} ${currentProperty.bedrooms === 1 ? 'bedroom' : 'bedrooms'}</span>
              <span class="pill-tag pill-tag--blush">${currentProperty.beds} ${currentProperty.beds === 1 ? 'bed' : 'beds'}</span>
              <span class="pill-tag pill-tag--blush">${currentProperty.baths} ${currentProperty.baths === 1 ? 'bath' : 'baths'}</span>
            </div>
          </article>

          <article class="detail-card">
            <h2>About this stay</h2>
            <p style="margin: 0; color: var(--ink-secondary);">${Utils.escapeHtml(currentProperty.description)}</p>
          </article>

          <article class="detail-card">
            <h2>What this place offers</h2>
            <div class="amenities-grid">
              ${currentProperty.amenities
                .map(
                  (item) => `
                  <div class="amenity-item">
                    <span class="amenity-dot" aria-hidden="true"></span>
                    <span>${Utils.escapeHtml(item)}</span>
                  </div>
                `
                )
                .join('')}
            </div>
          </article>

          <article class="detail-card">
            <h2>Location &amp; Neighbourhood</h2>
            <div class="location-box">
              <strong style="display: block; margin-bottom: 6px;">${Utils.escapeHtml(currentProperty.location)}</strong>
              <p style="margin: 0; font-size: 0.92rem; color: var(--ink-secondary);">
                ${Utils.escapeHtml(currentProperty.neighbourhoodNote)}
              </p>
              <div class="location-highlights">
                ${currentProperty.locationHighlights
                  .map((h) => `<span class="pill-tag pill-tag--sage">${Utils.escapeHtml(h)}</span>`)
                  .join('')}
              </div>
            </div>
          </article>
        </div>

        <!-- Sticky Booking Calculator -->
        <aside class="booking-card" aria-label="Booking calculator">
          <div class="booking-card__header">
            <div>
              <span class="booking-price-large" id="booking-nightly-rate">${Utils.escapeHtml(Utils.formatCurrency(currentProperty.pricePerNight, currency))}</span>
              <span style="color: var(--ink-secondary); font-size: 0.92rem;">/ night</span>
            </div>
            <span class="rating-badge">${Components.SVG_ICONS.star} ${currentProperty.rating.toFixed(2)}</span>
          </div>

          <div class="booking-demo-notice">
            <strong>Demo Booking System:</strong> Estimate trip totals and preview a booking confirmation screen. No real payment or live booking is made.
          </div>

          <form id="booking-form" novalidate>
            <div class="booking-fields-grid">
              <div class="form-field" style="margin-bottom: 0;">
                <label for="booking-checkin">Check-in</label>
                <input type="date" id="booking-checkin" class="form-input" min="${today}" value="${initialCheckIn}" required />
              </div>

              <div class="form-field" style="margin-bottom: 0;">
                <label for="booking-checkout">Check-out</label>
                <input type="date" id="booking-checkout" class="form-input" min="${Utils.addDaysISO(today, 1)}" value="${initialCheckOut}" required />
              </div>
            </div>

            <div class="form-field">
              <label for="booking-guests">Guests (max ${currentProperty.maxGuests})</label>
              <select id="booking-guests" class="form-input">${guestOptions}</select>
            </div>

            <div class="form-field">
              <label for="booking-guest-name">Guest name (for demo summary)</label>
              <input type="text" id="booking-guest-name" class="form-input" placeholder="e.g. Aarav Sharma" maxlength="60" />
            </div>

            <div id="booking-error" class="form-feedback form-feedback--error" role="alert"></div>

            <div class="price-breakdown" id="booking-price-breakdown"></div>

            <button type="submit" class="btn btn-primary" style="width: 100%;">
              Reserve Stay (Demo)
            </button>
          </form>
        </aside>
      </div>
    `;

    bindGalleryControls();
    bindFavouriteDetailButton();
    bindBookingCalculator();
  }

  function getPropertyImageAlt(index) {
    if (!currentProperty) return 'Property photo';
    if (Array.isArray(currentProperty.imageAlts) && currentProperty.imageAlts[index]) {
      return currentProperty.imageAlts[index];
    }
    return `${currentProperty.title} photo ${index + 1}`;
  }

  function setActiveImage(index) {
    if (!currentProperty) return;
    const total = currentProperty.images.length;
    activeImageIndex = ((index % total) + total) % total;

    const mainImg = document.getElementById('gallery-main-img');
    if (mainImg) {
      mainImg.src = currentProperty.images[activeImageIndex];
      mainImg.alt = getPropertyImageAlt(activeImageIndex);
    }

    document.querySelectorAll('[data-thumb-index]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-thumb-index'));
      btn.classList.toggle('is-active', idx === activeImageIndex);
    });
  }

  function bindGalleryControls() {
    const prevBtn = document.getElementById('gallery-prev');
    const nextBtn = document.getElementById('gallery-next');
    const mainImg = document.getElementById('gallery-main-img');
    const lightbox = document.getElementById('gallery-lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxClose = document.getElementById('lightbox-close');

    if (prevBtn) prevBtn.addEventListener('click', () => setActiveImage(activeImageIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => setActiveImage(activeImageIndex + 1));

    document.querySelectorAll('[data-thumb-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveImage(Number(btn.getAttribute('data-thumb-index')));
      });
    });

    if (lightboxImg && currentProperty) {
      lightboxImg.src = currentProperty.images[activeImageIndex];
      lightboxImg.alt = getPropertyImageAlt(activeImageIndex);
    }

    if (mainImg && lightbox && lightboxImg) {
      mainImg.addEventListener('click', () => {
        lightboxImg.src = currentProperty.images[activeImageIndex];
        lightboxImg.alt = getPropertyImageAlt(activeImageIndex);
        lightbox.classList.add('is-open');
      });
    }

    if (lightboxClose && lightbox) {
      lightboxClose.addEventListener('click', () => lightbox.classList.remove('is-open'));
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('is-open');
      });
    }

    document.addEventListener('keydown', (e) => {
      const confirmModal = document.getElementById('booking-confirm-modal');
      if (e.key === 'Escape') {
        if (lightbox && lightbox.classList.contains('is-open')) {
          lightbox.classList.remove('is-open');
        }
        if (confirmModal && confirmModal.classList.contains('is-open')) {
          confirmModal.classList.remove('is-open');
        }
      } else if (lightbox && lightbox.classList.contains('is-open') && lightboxImg) {
        if (e.key === 'ArrowRight') {
          setActiveImage(activeImageIndex + 1);
          lightboxImg.src = currentProperty.images[activeImageIndex];
          lightboxImg.alt = getPropertyImageAlt(activeImageIndex);
        } else if (e.key === 'ArrowLeft') {
          setActiveImage(activeImageIndex - 1);
          lightboxImg.src = currentProperty.images[activeImageIndex];
          lightboxImg.alt = getPropertyImageAlt(activeImageIndex);
        }
      }
    });
  }

  function bindFavouriteDetailButton() {
    const root = document.getElementById('property-detail-root');
    Components.bindFavouriteButtons(root, (_id, saved) => {
      const label = document.getElementById('detail-fav-label');
      if (label) {
        label.textContent = saved ? 'Saved to Favourites' : 'Save to Favourites';
      }
    });
  }

  function computePriceBreakdown(checkIn, checkOut) {
    const nights = Utils.calculateNights(checkIn, checkOut);
    if (nights <= 0) {
      return { nights: 0, nightlyTotal: 0, cleaningFee: 0, serviceFee: 0, grandTotal: 0 };
    }
    const nightlyTotal = nights * currentProperty.pricePerNight;
    const cleaningFee = currentProperty.cleaningFee;
    const serviceFee = Math.round(nightlyTotal * 0.08);
    const grandTotal = nightlyTotal + cleaningFee + serviceFee;
    return { nights, nightlyTotal, cleaningFee, serviceFee, grandTotal };
  }

  function updatePriceDisplay() {
    const checkIn = document.getElementById('booking-checkin').value;
    const checkOut = document.getElementById('booking-checkout').value;
    const breakdownEl = document.getElementById('booking-price-breakdown');
    const nightlyRateEl = document.getElementById('booking-nightly-rate');
    const errorEl = document.getElementById('booking-error');
    const currency = Storage.getPreferences().currency;

    if (nightlyRateEl) {
      nightlyRateEl.textContent = Utils.formatCurrency(currentProperty.pricePerNight, currency);
    }

    const calc = computePriceBreakdown(checkIn, checkOut);

    if (calc.nights <= 0) {
      breakdownEl.innerHTML = `<p style="margin: 0; font-size: 0.88rem; color: var(--ink-secondary);">Select valid check-in and check-out dates to see your estimated trip total.</p>`;
      return calc;
    }

    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }

    breakdownEl.innerHTML = `
      <div class="breakdown-row">
        <span>${Utils.formatCurrency(currentProperty.pricePerNight, currency)} × ${calc.nights} ${calc.nights === 1 ? 'night' : 'nights'}</span>
        <span>${Utils.formatCurrency(calc.nightlyTotal, currency)}</span>
      </div>
      <div class="breakdown-row">
        <span>Cleaning &amp; preparation</span>
        <span>${Utils.formatCurrency(calc.cleaningFee, currency)}</span>
      </div>
      <div class="breakdown-row">
        <span>Staybnb demo service fee (8%)</span>
        <span>${Utils.formatCurrency(calc.serviceFee, currency)}</span>
      </div>
      <div class="breakdown-row breakdown-row--total">
        <span>Estimated total</span>
        <span>${Utils.formatCurrency(calc.grandTotal, currency)}</span>
      </div>
    `;
    return calc;
  }

  function bindBookingCalculator() {
    const form = document.getElementById('booking-form');
    const checkInInput = document.getElementById('booking-checkin');
    const checkOutInput = document.getElementById('booking-checkout');
    const guestsSelect = document.getElementById('booking-guests');
    const guestNameInput = document.getElementById('booking-guest-name');
    const errorEl = document.getElementById('booking-error');
    const confirmModal = document.getElementById('booking-confirm-modal');
    const confirmBody = document.getElementById('confirm-modal-body');
    const confirmClose = document.getElementById('confirm-modal-close');
    const confirmDone = document.getElementById('confirm-modal-done');

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.classList.add('is-visible');
    }

    checkInInput.addEventListener('change', () => {
      if (checkInInput.value) {
        checkOutInput.min = Utils.addDaysISO(checkInInput.value, 1);
        if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
          checkOutInput.value = Utils.addDaysISO(checkInInput.value, 2);
        }
      }
      updatePriceDisplay();
    });

    checkOutInput.addEventListener('change', updatePriceDisplay);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const today = Utils.getTodayISO();
      const checkIn = checkInInput.value;
      const checkOut = checkOutInput.value;
      const guests = Number(guestsSelect.value);
      const guestName = (guestNameInput.value || '').trim() || 'Guest Traveller';

      if (!checkIn || !checkOut) {
        showError('Please choose both check-in and check-out dates.');
        return;
      }
      if (checkIn < today) {
        showError('Check-in date cannot be in the past.');
        return;
      }
      const calc = computePriceBreakdown(checkIn, checkOut);
      if (calc.nights <= 0) {
        showError('Check-out date must be after check-in date.');
        return;
      }
      if (guests < 1 || guests > currentProperty.maxGuests) {
        showError(`This stay accommodates between 1 and ${currentProperty.maxGuests} guests.`);
        return;
      }

      errorEl.classList.remove('is-visible');
      const currency = Storage.getPreferences().currency;
      const reference = 'SBNB-' + Math.random().toString(36).substring(2, 8).toUpperCase();

      const bookingRecord = {
        reference,
        propertyId: currentProperty.id,
        propertyTitle: currentProperty.title,
        location: currentProperty.location,
        checkIn,
        checkOut,
        nights: calc.nights,
        guests,
        guestName,
        totalUsd: calc.grandTotal,
        createdAt: new Date().toISOString(),
      };

      Storage.addDemoBooking(bookingRecord);

      confirmBody.innerHTML = `
        <div class="price-breakdown" style="margin: 0;">
          <div class="breakdown-row">
            <span>Demo Reference</span>
            <strong>${Utils.escapeHtml(reference)}</strong>
          </div>
          <div class="breakdown-row">
            <span>Property</span>
            <strong>${Utils.escapeHtml(currentProperty.title)}</strong>
          </div>
          <div class="breakdown-row">
            <span>Guest</span>
            <span>${Utils.escapeHtml(guestName)} (${guests} ${guests === 1 ? 'guest' : 'guests'})</span>
          </div>
          <div class="breakdown-row">
            <span>Dates</span>
            <span>${Utils.escapeHtml(Utils.formatDisplayDate(checkIn))} → ${Utils.escapeHtml(Utils.formatDisplayDate(checkOut))} (${calc.nights} nights)</span>
          </div>
          <div class="breakdown-row breakdown-row--total">
            <span>Estimated Total</span>
            <span>${Utils.escapeHtml(Utils.formatCurrency(calc.grandTotal, currency))}</span>
          </div>
        </div>
      `;

      confirmModal.classList.add('is-open');
      Utils.showToast('Demo booking summary created', 'success');
    });

    const closeConfirm = () => confirmModal.classList.remove('is-open');
    if (confirmClose) confirmClose.addEventListener('click', closeConfirm);
    if (confirmDone) confirmDone.addEventListener('click', closeConfirm);
    if (confirmModal) {
      confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirm();
      });
    }

    updatePriceDisplay();
  }

  document.addEventListener('DOMContentLoaded', () => {
    Components.renderHeader('property');
    Components.renderFooter();
    currentProperty = resolvePropertyFromUrl();
    renderPropertyDetail();

    global.addEventListener('staybnb:currency-changed', () => {
      updatePriceDisplay();
    });
  });
})(window);
