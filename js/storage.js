/**
 * Staybnb LocalStorage Manager
 * Handles favourites, user preferences, last search filters, and demo bookings.
 */
(function (global) {
  'use strict';

  const KEYS = {
    FAVOURITES: 'staybnb_favourites_v1',
    PREFERENCES: 'staybnb_preferences_v1',
    DEMO_BOOKINGS: 'staybnb_demo_bookings_v1',
    LAST_SEARCH: 'staybnb_last_search_v1',
  };

  const DEFAULT_PREFERENCES = {
    currency: 'USD',
    defaultGuests: 2,
    preferredSort: 'recommended',
    preferredType: 'All',
  };

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      console.warn('Staybnb storage read warning:', err);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('Staybnb storage write warning:', err);
      return false;
    }
  }

  /* ---------- Favourites ---------- */

  function getFavourites() {
    const list = safeRead(KEYS.FAVOURITES, []);
    return Array.isArray(list) ? list : [];
  }

  function isFavourite(propertyId) {
    return getFavourites().includes(propertyId);
  }

  function toggleFavourite(propertyId) {
    const current = getFavourites();
    const exists = current.includes(propertyId);
    const updated = exists
      ? current.filter((id) => id !== propertyId)
      : [...current, propertyId];
    safeWrite(KEYS.FAVOURITES, updated);
    return { saved: !exists, favourites: updated };
  }

  function removeFavourite(propertyId) {
    const updated = getFavourites().filter((id) => id !== propertyId);
    safeWrite(KEYS.FAVOURITES, updated);
    return updated;
  }

  function clearFavourites() {
    safeWrite(KEYS.FAVOURITES, []);
    return [];
  }

  /* ---------- User Preferences ---------- */

  function getPreferences() {
    const saved = safeRead(KEYS.PREFERENCES, {});
    return { ...DEFAULT_PREFERENCES, ...(saved && typeof saved === 'object' ? saved : {}) };
  }

  function updatePreferences(partial) {
    const merged = { ...getPreferences(), ...partial };
    safeWrite(KEYS.PREFERENCES, merged);
    return merged;
  }

  /* ---------- Last Search State ---------- */

  function getLastSearch() {
    return safeRead(KEYS.LAST_SEARCH, {
      destination: '',
      checkIn: '',
      checkOut: '',
      guests: null,
    });
  }

  function saveLastSearch(searchState) {
    safeWrite(KEYS.LAST_SEARCH, searchState);
  }

  /* ---------- Demo Bookings (Non-transactional portfolio demos) ---------- */

  function getDemoBookings() {
    const bookings = safeRead(KEYS.DEMO_BOOKINGS, []);
    return Array.isArray(bookings) ? bookings : [];
  }

  function addDemoBooking(booking) {
    const current = getDemoBookings();
    const updated = [booking, ...current].slice(0, 15);
    safeWrite(KEYS.DEMO_BOOKINGS, updated);
    return updated;
  }

  function removeDemoBooking(referenceCode) {
    const updated = getDemoBookings().filter((b) => b.reference !== referenceCode);
    safeWrite(KEYS.DEMO_BOOKINGS, updated);
    return updated;
  }

  global.StaybnbStorage = {
    getFavourites,
    isFavourite,
    toggleFavourite,
    removeFavourite,
    clearFavourites,
    getPreferences,
    updatePreferences,
    getLastSearch,
    saveLastSearch,
    getDemoBookings,
    addDemoBooking,
    removeDemoBooking,
  };
})(window);
