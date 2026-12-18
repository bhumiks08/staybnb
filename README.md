# Staybnb — Pastel Accommodation Discovery & Booking Platform

Staybnb is a modern, Airbnb-inspired accommodation discovery and demonstration booking web application built with **HTML5, CSS3, and vanilla JavaScript**. Designed with a signature **pastel coral-blush, sage mint, and warm porcelain** visual identity, it features a sleek top-center iPhone-camera-pill brand logo, interactive search and multi-criteria filtering, detailed property galleries, LocalStorage persistence, and a transparent demonstration booking flow.

> **Portfolio Disclaimer:** Staybnb is a frontend portfolio project created for demonstration purposes. It does **not** include real user authentication, live property availability, real reservations, or payment processing.

---

## Key Features

- **Signature Pastel UI & Top-Center Pill Logo:** Custom pastel design tokens (`#F3A69E` coral-blush, `#B9DDD3` sage mint, `#FCF9F7` porcelain), rounded cards, soft shadows, and a centered Dynamic-Island-inspired Staybnb pill badge in the sticky header.
- **Homepage Discovery & Smart Search (`index.html`):**
  - Search bar with destination autocomplete suggestions, check-in/check-out date validation, and an interactive guest stepper.
  - Clickable **Featured Destinations** strip that spotlights matching stays.
  - Multi-filter toolbar: filter by **property type**, **maximum nightly price** slider, **guest capacity**, and **sort order** (recommended, price low-to-high, price high-to-low, highest rating).
  - Friendly **empty states** with one-click filter reset when no listings match.
- **Property Details & Image Gallery (`property.html`):**
  - Interactive multi-photo gallery with thumbnail navigation and a click-to-enlarge **lightbox modal**.
  - Host overview, property specifications, amenities grid, neighbourhood highlights, and availability window.
- **Demonstration Booking System (`property.html`):**
  - Select check-in/check-out dates and guest count (validated against property capacity).
  - Live **estimated trip cost breakdown** (nightly subtotal, cleaning fee, and 8% demo service fee).
  - Generates a **Booking Confirmation Modal** with a reference code (`SBNB-XXXXXX`) and saves demo summaries to `localStorage`, while clearly stating no real booking or payment occurs.
- **Favourites & Travel Preferences (`favourites.html`):**
  - Save or remove favourite properties from any card or detail page using `localStorage`.
  - Persist display currency (`USD`, `EUR`, `GBP`, `INR`), default guest count, preferred property type, and default sort order.
  - View and manage saved demonstration booking summaries.

---

## Technologies Used

- **HTML5:** Semantic structure across three coordinated pages (`index.html`, `property.html`, `favourites.html`).
- **CSS3:** Modular design tokens (`css/variables.css`) and responsive Grid/Flexbox layouts (`css/styles.css`) for mobile, tablet, and desktop viewports.
- **Vanilla JavaScript (ES6+):** Clean, dependency-free modular IIFE scripts with reusable DOM components and state management.
- **Web Storage API (`localStorage`):** Client-side persistence for favourites, user preferences, last search state, and demonstration booking summaries.

---

## Folder Structure

```text
staybnb/
├── index.html               # Homepage discovery, search, destinations & filterable listings
├── property.html            # Individual property detail page, gallery & demo booking calculator
├── favourites.html          # Saved favourites, LocalStorage preferences & demo bookings
├── README.md                # Project documentation
├── assets/
│   └── images/              # Local architectural & interior property photography
├── css/
│   ├── variables.css        # Pastel color tokens, typography scale, radii & shadow variables
│   └── styles.css           # Global layout, top-center pill logo, components & responsive rules
└── js/
    ├── utils.js             # Currency formatting, date calculations, escaping & toast alerts
    ├── storage.js           # LocalStorage wrapper for favourites, preferences & demo bookings
    ├── data.js              # Curated sample dataset of destinations and properties
    ├── components.js        # Shared header, footer, property card & favourite toggle bindings
    ├── home.js              # Homepage search, destination cards, filtering & sorting logic
    ├── property.js          # Property detail rendering, gallery lightbox & booking calculator
    └── favourites.js        # Favourites grid, user preferences form & demo booking history
```

---

## Running the Project Locally

Because Staybnb uses standard HTML, CSS, and classic deferred JavaScript files with no build step or backend dependencies, you can run it in either of two ways:

1. **Open directly in your browser:**
   - Clone or download the repository.
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, Firefox, or Safari).

2. **Run with a local static server (recommended for clean URLs & dev workflow):**
   ```bash
   # Using VS Code Live Server extension, or Python:
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000` in your browser.

---

## Screenshots

> Add screenshots of the running application in `docs/screenshots/` after capturing or customize the links below:
>
> - **Homepage & Top-Center Pill Navigation:** `docs/screenshots/homepage.png`
> - **Property Detail & Demo Booking Calculator:** `docs/screenshots/property-detail.png`
> - **Favourites & Travel Preferences:** `docs/screenshots/favourites.png`

---

## Future Improvements

- Interactive availability calendar highlighting blocked vs. open date ranges per property.
- Map-based spatial discovery view using an open-source mapping library such as Leaflet + OpenStreetMap.
- Multi-step guest checkout preview with accessible keyboard focus trapping across all modals.
- Automated unit and end-to-end tests using Playwright for regression coverage.
