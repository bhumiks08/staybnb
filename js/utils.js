/**
 * Staybnb Utility Helpers
 * Reusable formatting, date math, URL params, and toast notifications.
 */
(function (global) {
  'use strict';

  const CURRENCY_CONFIG = {
    USD: { symbol: '$', rate: 1, label: 'USD ($)' },
    EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
    GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' },
    INR: { symbol: '₹', rate: 84, label: 'INR (₹)' },
  };

  /**
   * Format a base USD amount into the user's selected currency.
   * @param {number} amountUsd
   * @param {string} [currency='USD']
   * @returns {string}
   */
  function formatCurrency(amountUsd, currency) {
    const code = currency && CURRENCY_CONFIG[currency] ? currency : 'USD';
    const { symbol, rate } = CURRENCY_CONFIG[code];
    const converted = Math.round(Number(amountUsd || 0) * rate);
    return symbol + converted.toLocaleString('en-US');
  }

  /**
   * Return today's date as YYYY-MM-DD in local time.
   * @returns {string}
   */
  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Add days to a YYYY-MM-DD string and return YYYY-MM-DD.
   * @param {string} isoDate
   * @param {number} days
   * @returns {string}
   */
  function addDaysISO(isoDate, days) {
    const parts = (isoDate || getTodayISO()).split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Calculate whole nights between two YYYY-MM-DD dates.
   * Returns 0 if dates are invalid or checkout <= checkin.
   * @param {string} checkIn
   * @param {string} checkOut
   * @returns {number}
   */
  function calculateNights(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    const [y1, m1, d1] = checkIn.split('-').map(Number);
    const [y2, m2, d2] = checkOut.split('-').map(Number);
    const start = new Date(y1, m1 - 1, d1);
    const end = new Date(y2, m2 - 1, d2);
    const diffMs = end.getTime() - start.getTime();
    if (!Number.isFinite(diffMs) || diffMs <= 0) return 0;
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  }

  /**
   * Format YYYY-MM-DD into a human-friendly date string (e.g., "18 Dec 2026").
   * @param {string} isoDate
   * @returns {string}
   */
  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  /**
   * Escape HTML special characters before inserting dynamic text into templates.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Read URL query parameters cleanly.
   * @returns {URLSearchParams}
   */
  function getQueryParams() {
    return new URLSearchParams(global.location.search);
  }

  /**
   * Show a non-intrusive pastel toast notification.
   * @param {string} message
   * @param {'info'|'success'|'error'} [variant='info']
   */
  function showToast(message, variant) {
    let container = document.getElementById('staybnb-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'staybnb-toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast--${variant || 'info'}`;
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 280);
    }, 2800);
  }

  global.StaybnbUtils = {
    CURRENCY_CONFIG,
    formatCurrency,
    getTodayISO,
    addDaysISO,
    calculateNights,
    formatDisplayDate,
    escapeHtml,
    getQueryParams,
    showToast,
  };
})(window);
