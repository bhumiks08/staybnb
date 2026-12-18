/**
 * Staybnb Homepage Discovery, Search & Filtering Controller
 */
(function (global) {
  'use strict';

  const Utils = global.StaybnbUtils;
  const Storage = global.StaybnbStorage;
  const Data = global.StaybnbData;
  const Components = global.StaybnbComponents;

  const state = {
    destination: '',
    checkIn: '',
    checkOut: '',
    guests: 2,
    type: 'All',
    maxPrice: 600,
    minGuests: 1,
    sortBy: 'recommended',
  };

  function initDatesAndSearchState() {
    const today = Utils.getTodayISO();
    const lastSearch = Storage.getLastSearch();
    const prefs = Storage.getPreferences();

    const checkInInput = document.getElementById('search-checkin');
    const checkOutInput = document.getElementById('search-checkout');
    const destInput = document.getElementById('search-destination');

    checkInInput.min = today;
    checkOutInput.min = Utils.addDaysISO(today, 1);

    state.destination = lastSearch.destination || '';
    state.checkIn = lastSearch.checkIn && lastSearch.checkIn >= today ? lastSearch.checkIn : Utils.addDaysISO(today, 7);
    state.checkOut =
      lastSearch.checkOut && lastSearch.checkOut > state.checkIn
        ? lastSearch.checkOut
        : Utils.addDaysISO(state.checkIn, 3);
    state.guests = Number(lastSearch.guests || prefs.defaultGuests || 2);

    state.type = prefs.preferredType || 'All';
    state.sortBy = prefs.preferredSort || 'recommended';
    state.minGuests = Math.min(state.guests, 6) >= 6 ? 6 : state.guests >= 4 ? 4 : state.guests >= 2 ? 2 : 1;

    destInput.value = state.destination;
    checkInInput.value = state.checkIn;
    checkOutInput.value = state.checkOut;

    updateGuestStepperDisplay();
    syncFilterControlsToState();
  }

  function updateGuestStepperDisplay() {
    const display = document.getElementById('guests-display');
    const decBtn = document.getElementById('guests-dec');
    const incBtn = document.getElementById('guests-inc');

    if (display) {
      display.textContent = `${state.guests} ${state.guests === 1 ? 'guest' : 'guests'}`;
    }
    if (decBtn) decBtn.disabled = state.guests <= 1;
    if (incBtn) incBtn.disabled = state.guests >= 10;
  }

  function syncFilterControlsToState() {
    const maxPriceInput = document.getElementById('filter-max-price');
    const maxPriceReadout = document.getElementById('max-price-readout');
    const minGuestsSelect = document.getElementById('filter-min-guests');
    const sortSelect = document.getElementById('sort-properties');
    const prefs = Storage.getPreferences();

    if (maxPriceInput) maxPriceInput.value = String(state.maxPrice);
    if (maxPriceReadout) {
      maxPriceReadout.textContent = `${Utils.formatCurrency(state.maxPrice, prefs.currency)} / night`;
    }
    if (minGuestsSelect) minGuestsSelect.value = String(state.minGuests);
    if (sortSelect) sortSelect.value = state.sortBy;
  }

  function showSearchFeedback(message) {
    const feedback = document.getElementById('search-feedback');
    if (!feedback) return;
    if (!message) {
      feedback.textContent = '';
      feedback.classList.remove('is-visible');
      return;
    }
    feedback.textContent = message;
    feedback.classList.add('is-visible');
  }

  function renderDestinations() {
    const grid = document.getElementById('destinations-grid');
    const clearBtn = document.getElementById('clear-destination-btn');
    if (!grid) return;

    const normalizedDest = state.destination.trim().toLowerCase();
    let hasSelected = false;

    grid.innerHTML = Data.DESTINATIONS.map((dest) => {
      const isSelected =
        normalizedDest !== '' &&
        (dest.city.toLowerCase() === normalizedDest ||
          dest.country.toLowerCase() === normalizedDest ||
          `${dest.city}, ${dest.country}`.toLowerCase() === normalizedDest);

      if (isSelected) hasSelected = true;

      return `
        <button
          type="button"
          class="destination-card ${isSelected ? 'is-selected' : ''}"
          data-destination-city="${Utils.escapeHtml(dest.city)}"
        >
          <div class="destination-card__media">
            <img src="${Utils.escapeHtml(dest.image)}" alt="${Utils.escapeHtml(dest.imageAlt || `${dest.city}, ${dest.country}`)}" loading="lazy" />
          </div>
          <h3 class="destination-card__city">${Utils.escapeHtml(dest.city)}</h3>
          <p class="destination-card__country">${Utils.escapeHtml(dest.country)}</p>
        </button>
      `;
    }).join('');

    if (clearBtn) {
      clearBtn.hidden = !hasSelected && !normalizedDest;
    }

    grid.querySelectorAll('[data-destination-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-destination-city');
        const destInput = document.getElementById('search-destination');
        const isAlready = state.destination.trim().toLowerCase() === city.toLowerCase();
        state.destination = isAlready ? '' : city;
        if (destInput) destInput.value = state.destination;
        persistSearch();
        renderDestinations();
        renderProperties();
        if (!isAlready) {
          document.getElementById('listings').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function renderPropertyTypeChips() {
    const container = document.getElementById('property-type-chips');
    if (!container) return;

    container.innerHTML = Data.PROPERTY_TYPES.map((type) => {
      const isActive = state.type === type;
      return `
        <button
          type="button"
          class="filter-chip ${isActive ? 'is-active' : ''}"
          role="tab"
          aria-selected="${isActive}"
          data-type-chip="${Utils.escapeHtml(type)}"
        >
          ${Utils.escapeHtml(type)}
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-type-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.type = chip.getAttribute('data-type-chip');
        renderPropertyTypeChips();
        renderProperties();
      });
    });
  }

  function getFilteredAndSortedProperties() {
    const query = state.destination.trim().toLowerCase();

    const filtered = Data.PROPERTIES.filter((prop) => {
      const matchesDest =
        !query ||
        prop.city.toLowerCase().includes(query) ||
        prop.country.toLowerCase().includes(query) ||
        prop.location.toLowerCase().includes(query) ||
        prop.title.toLowerCase().includes(query);

      const matchesType = state.type === 'All' || prop.type === state.type;
      const matchesPrice = prop.pricePerNight <= state.maxPrice;
      const matchesGuests = prop.maxGuests >= Math.max(state.minGuests, state.guests);

      return matchesDest && matchesType && matchesPrice && matchesGuests;
    });

    const sorted = [...filtered];
    if (state.sortBy === 'price-asc') {
      sorted.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (state.sortBy === 'price-desc') {
      sorted.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (state.sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }

    return sorted;
  }

  function renderActiveFilterPills() {
    const container = document.getElementById('active-filter-pills');
    if (!container) return;

    const pills = [];
    const currency = Storage.getPreferences().currency;

    if (state.destination.trim()) {
      pills.push(`Destination: ${state.destination.trim()}`);
    }
    if (state.type !== 'All') {
      pills.push(`Type: ${state.type}`);
    }
    if (state.maxPrice < 600) {
      pills.push(`Max ${Utils.formatCurrency(state.maxPrice, currency)}/night`);
    }
    if (Math.max(state.minGuests, state.guests) > 1) {
      pills.push(`${Math.max(state.minGuests, state.guests)}+ guests`);
    }

    container.innerHTML = pills
      .map((label) => `<span class="pill-tag pill-tag--blush">${Utils.escapeHtml(label)}</span>`)
      .join('');
  }

  function renderProperties() {
    const grid = document.getElementById('properties-grid');
    const emptyState = document.getElementById('empty-results-state');
    const countLabel = document.getElementById('results-count');
    if (!grid || !emptyState || !countLabel) return;

    const currency = Storage.getPreferences().currency;
    const results = getFilteredAndSortedProperties();

    countLabel.textContent = `Showing ${results.length} of ${Data.PROPERTIES.length} curated stays`;
    renderActiveFilterPills();

    if (results.length === 0) {
      grid.innerHTML = '';
      grid.hidden = true;
      emptyState.hidden = false;
      return;
    }

    grid.hidden = false;
    emptyState.hidden = true;
    grid.innerHTML = results
      .map((prop) => Components.createPropertyCardMarkup(prop, currency))
      .join('');

    Components.bindFavouriteButtons(grid);
  }

  function persistSearch() {
    Storage.saveLastSearch({
      destination: state.destination.trim(),
      checkIn: state.checkIn,
      checkOut: state.checkOut,
      guests: state.guests,
    });
  }

  function resetAllFilters() {
    const destInput = document.getElementById('search-destination');
    state.destination = '';
    state.type = 'All';
    state.maxPrice = 600;
    state.minGuests = 1;
    state.guests = 1;
    state.sortBy = 'recommended';

    if (destInput) destInput.value = '';
    showSearchFeedback('');
    updateGuestStepperDisplay();
    syncFilterControlsToState();
    persistSearch();
    renderDestinations();
    renderPropertyTypeChips();
    renderProperties();
  }

  function bindDestinationAutocomplete() {
    const input = document.getElementById('search-destination');
    const dropdown = document.getElementById('destination-suggestions');
    if (!input || !dropdown) return;

    function updateDropdown(filterText) {
      const q = (filterText || '').trim().toLowerCase();
      const matches = Data.DESTINATIONS.filter(
        (d) =>
          !q ||
          d.city.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        dropdown.classList.remove('is-open');
        return;
      }

      dropdown.innerHTML = matches
        .map(
          (d) => `
            <button type="button" class="suggestion-item" role="option" data-suggest-city="${Utils.escapeHtml(d.city)}">
              <span class="suggestion-item__name">${Utils.escapeHtml(d.city)}</span>
              <span class="suggestion-item__meta">${Utils.escapeHtml(d.country)}</span>
            </button>
          `
        )
        .join('');

      dropdown.classList.add('is-open');
      dropdown.querySelectorAll('[data-suggest-city]').forEach((item) => {
        item.addEventListener('click', () => {
          const city = item.getAttribute('data-suggest-city');
          input.value = city;
          state.destination = city;
          dropdown.classList.remove('is-open');
          persistSearch();
          renderDestinations();
          renderProperties();
        });
      });
    }

    input.addEventListener('focus', () => updateDropdown(input.value));
    input.addEventListener('input', () => {
      state.destination = input.value;
      updateDropdown(input.value);
      renderDestinations();
      renderProperties();
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-field')) {
        dropdown.classList.remove('is-open');
      }
    });
  }

  function bindEvents() {
    const form = document.getElementById('hero-search-form');
    const checkInInput = document.getElementById('search-checkin');
    const checkOutInput = document.getElementById('search-checkout');
    const decBtn = document.getElementById('guests-dec');
    const incBtn = document.getElementById('guests-inc');
    const maxPriceInput = document.getElementById('filter-max-price');
    const minGuestsSelect = document.getElementById('filter-min-guests');
    const sortSelect = document.getElementById('sort-properties');
    const resetBtn = document.getElementById('reset-filters-btn');
    const emptyResetBtn = document.getElementById('empty-reset-btn');
    const clearDestBtn = document.getElementById('clear-destination-btn');

    if (checkInInput) {
      checkInInput.addEventListener('change', () => {
        state.checkIn = checkInInput.value;
        if (state.checkIn) {
          checkOutInput.min = Utils.addDaysISO(state.checkIn, 1);
          if (!state.checkOut || state.checkOut <= state.checkIn) {
            state.checkOut = Utils.addDaysISO(state.checkIn, 2);
            checkOutInput.value = state.checkOut;
          }
        }
        showSearchFeedback('');
        persistSearch();
      });
    }

    if (checkOutInput) {
      checkOutInput.addEventListener('change', () => {
        state.checkOut = checkOutInput.value;
        showSearchFeedback('');
        persistSearch();
      });
    }

    if (decBtn) {
      decBtn.addEventListener('click', () => {
        if (state.guests > 1) {
          state.guests -= 1;
          updateGuestStepperDisplay();
          persistSearch();
          renderProperties();
        }
      });
    }

    if (incBtn) {
      incBtn.addEventListener('click', () => {
        if (state.guests < 10) {
          state.guests += 1;
          updateGuestStepperDisplay();
          persistSearch();
          renderProperties();
        }
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const today = Utils.getTodayISO();
        const destInput = document.getElementById('search-destination');
        state.destination = (destInput ? destInput.value : '').trim();

        if (state.checkIn && state.checkIn < today) {
          showSearchFeedback('Check-in date cannot be in the past.');
          return;
        }
        if (state.checkIn && state.checkOut && Utils.calculateNights(state.checkIn, state.checkOut) <= 0) {
          showSearchFeedback('Check-out date must be at least one night after check-in.');
          return;
        }

        showSearchFeedback('');
        persistSearch();
        renderDestinations();
        renderProperties();
        document.getElementById('listings').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (maxPriceInput) {
      maxPriceInput.addEventListener('input', () => {
        state.maxPrice = Number(maxPriceInput.value);
        syncFilterControlsToState();
        renderProperties();
      });
    }

    if (minGuestsSelect) {
      minGuestsSelect.addEventListener('change', () => {
        state.minGuests = Number(minGuestsSelect.value);
        renderProperties();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sortBy = sortSelect.value;
        Storage.updatePreferences({ preferredSort: state.sortBy });
        renderProperties();
      });
    }

    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

    if (clearDestBtn) {
      clearDestBtn.addEventListener('click', () => {
        const destInput = document.getElementById('search-destination');
        state.destination = '';
        if (destInput) destInput.value = '';
        persistSearch();
        renderDestinations();
        renderProperties();
      });
    }

    global.addEventListener('staybnb:currency-changed', () => {
      syncFilterControlsToState();
      renderProperties();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    Components.renderHeader('home');
    Components.renderFooter();
    initDatesAndSearchState();
    bindDestinationAutocomplete();
    bindEvents();
    renderDestinations();
    renderPropertyTypeChips();
    renderProperties();
  });
})(window);
