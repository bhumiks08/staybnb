/**
 * Staybnb Favourites, Travel Preferences & Demo Booking History Controller
 */
(function (global) {
  'use strict';

  const Utils = global.StaybnbUtils;
  const Storage = global.StaybnbStorage;
  const Data = global.StaybnbData;
  const Components = global.StaybnbComponents;

  function renderFavouritesGrid() {
    const grid = document.getElementById('favourites-grid');
    const emptyState = document.getElementById('favourites-empty-state');
    const countSpan = document.getElementById('fav-total-count');
    const clearBtn = document.getElementById('clear-all-favs-btn');
    if (!grid || !emptyState || !countSpan) return;

    const favIds = Storage.getFavourites();
    const savedProps = Data.PROPERTIES.filter((p) => favIds.includes(p.id));
    const currency = Storage.getPreferences().currency;

    countSpan.textContent = String(savedProps.length);
    if (clearBtn) clearBtn.hidden = savedProps.length === 0;

    if (savedProps.length === 0) {
      grid.innerHTML = '';
      grid.hidden = true;
      emptyState.hidden = false;
      return;
    }

    grid.hidden = false;
    emptyState.hidden = true;
    grid.innerHTML = savedProps
      .map((prop) => Components.createPropertyCardMarkup(prop, currency))
      .join('');

    Components.bindFavouriteButtons(grid, () => {
      renderFavouritesGrid();
    });
  }

  function initPreferencesForm() {
    const prefs = Storage.getPreferences();
    const currencySel = document.getElementById('pref-currency');
    const guestsSel = document.getElementById('pref-guests');
    const typeSel = document.getElementById('pref-type');
    const sortSel = document.getElementById('pref-sort');
    const statusPill = document.getElementById('prefs-status-pill');

    if (currencySel) currencySel.value = prefs.currency;
    if (guestsSel) guestsSel.value = String(prefs.defaultGuests);
    if (typeSel) typeSel.value = prefs.preferredType;
    if (sortSel) sortSel.value = prefs.preferredSort;

    function handlePrefChange() {
      const updated = Storage.updatePreferences({
        currency: currencySel.value,
        defaultGuests: Number(guestsSel.value),
        preferredType: typeSel.value,
        preferredSort: sortSel.value,
      });

      const headerSelect = document.getElementById('header-currency-select');
      if (headerSelect) headerSelect.value = updated.currency;

      if (statusPill) {
        statusPill.textContent = 'Saved just now';
        setTimeout(() => {
          statusPill.textContent = 'Auto-saved';
        }, 1800);
      }

      renderFavouritesGrid();
      renderDemoBookings();
      Utils.showToast('Preferences saved to LocalStorage', 'success');
    }

    [currencySel, guestsSel, typeSel, sortSel].forEach((el) => {
      if (el) el.addEventListener('change', handlePrefChange);
    });
  }

  function renderDemoBookings() {
    const listEl = document.getElementById('demo-bookings-list');
    const emptyEl = document.getElementById('bookings-empty-state');
    if (!listEl || !emptyEl) return;

    const bookings = Storage.getDemoBookings();
    const currency = Storage.getPreferences().currency;

    if (bookings.length === 0) {
      listEl.innerHTML = '';
      listEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    listEl.hidden = false;
    emptyEl.hidden = true;

    listEl.innerHTML = bookings
      .map(
        (b) => `
        <article class="booking-history-card">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
            <span class="pill-tag pill-tag--sage">Ref: ${Utils.escapeHtml(b.reference)}</span>
            <span class="pill-tag pill-tag--lavender">Demo Only</span>
          </div>
          <h3 style="margin: 4px 0 0; font-size: 1.08rem;">
            <a href="property.html?id=${encodeURIComponent(b.propertyId)}">${Utils.escapeHtml(b.propertyTitle)}</a>
          </h3>
          <p style="margin: 0; font-size: 0.88rem; color: var(--ink-secondary);">
            ${Utils.escapeHtml(b.location)} · ${Utils.escapeHtml(Utils.formatDisplayDate(b.checkIn))} → ${Utils.escapeHtml(Utils.formatDisplayDate(b.checkOut))} (${b.nights} nights)
          </p>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
            <div>
              <strong style="font-size: 1rem;">${Utils.escapeHtml(Utils.formatCurrency(b.totalUsd, currency))}</strong>
              <span style="font-size: 0.84rem; color: var(--ink-secondary);"> · ${b.guests} ${b.guests === 1 ? 'guest' : 'guests'} (${Utils.escapeHtml(b.guestName)})</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-remove-booking="${Utils.escapeHtml(b.reference)}">
              Remove
            </button>
          </div>
        </article>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-remove-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ref = btn.getAttribute('data-remove-booking');
        Storage.removeDemoBooking(ref);
        renderDemoBookings();
        Utils.showToast('Removed demo booking summary', 'info');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    Components.renderHeader('favourites');
    Components.renderFooter();
    renderFavouritesGrid();
    initPreferencesForm();
    renderDemoBookings();

    const clearAllBtn = document.getElementById('clear-all-favs-btn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        Storage.clearFavourites();
        Components.updateHeaderFavCount();
        renderFavouritesGrid();
        Utils.showToast('All favourites cleared', 'info');
      });
    }

    global.addEventListener('staybnb:currency-changed', () => {
      const prefCurr = document.getElementById('pref-currency');
      if (prefCurr) prefCurr.value = Storage.getPreferences().currency;
      renderFavouritesGrid();
      renderDemoBookings();
    });
  });
})(window);
