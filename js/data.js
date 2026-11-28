/*
 * Lugo Barber Lounge — single source of truth for site content.
 *
 * CONFIRMED: business name, street address, service names + durations + Calendly booking URLs
 *            (supplied by George, 2026-11-28; links verified signed-out by scripts/check-booking-links.mjs).
 * NOT CONFIRMED (flagged in the UI, never invented):
 *   - service prices: `price: null` until confirmed -> shown as "Price on booking page"
 *   - phone/email/hours
 *   - memberships: PROPOSED; enrollment is demo-only
 *   - reviews: none shown until a verified source is connected
 */
window.LBL = {
  // Production domain (confirmed by DeniStack 2026-11-28). NOT live: no DNS change or publish without approval.
  // Canonical + social-sharing URLs use this origin at launch (see docs/LAUNCH.md). Local preview is unaffected.
  site: {
    productionOrigin: "https://lblounge.com",
    launchStatus: "pre-launch", // "pre-launch" | "live" — only switched after explicit approval
  },

  business: {
    name: "Lugo Barber Lounge",
    street: "31 Central St, Store 1",
    city: "Peabody, MA 01960",
    mapsQuery: "31 Central St, Store 1, Peabody, MA 01960",
    phone: null,
    email: "hello@lblounge.com",   // supplied 2026-11-28. NOTE: lblounge.com has no MX records yet — mail will not deliver until email is set up
    instagram: "lugobarberlounge", // verified 2026-11-28: instagram.com/lugobarberlounge = Lugo Barber Lounge, 31 Central St
    hours: null,
  },

  // Service menu, in the order supplied. `bookingUrl: null` => shown with "Booking link pending".
  // `price` stays null until the owner confirms it; no sample prices are displayed.
  // Line Up URL is intentionally "line-uup" exactly as supplied.
  services: [
    { id: "shave-haircut", name: "Hot Towel Shave with Haircut", mins: 70, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/hot-towel-shave-with-haircut" },
    { id: "shave", name: "Hot Towel Shave", mins: 45, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/hot-towel-shave" },
    { id: "same-length-lineup", name: "Same Length All Over with Line Up", mins: 30, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/same-length-all-over-with-line-up" },
    { id: "lineup", name: "Line Up", mins: 30, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/line-uup" },
    { id: "regular", name: "Regular Men’s Haircut, No Facial Hair", mins: 45, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/haircut-mens-regular-no-facial-hair" },
    { id: "kids", name: "Kids Cut", mins: 50, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/kids-cut" },
    { id: "vip", name: "VIP Services", mins: 90, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/vip-services" },
    // "/30min" slug verified 2026-11-28: public page shows "Haircut with Beard and black Mask Peal", 1 hr 5 min.
    { id: "beard-mask", name: "Haircut with Beard and Black Mask Peel", mins: 65, price: null,
      bookingUrl: "https://calendly.com/georgelugo43/30min" },
  ],

  // Unverified links go here first; scripts/check-booking-links.mjs checks them before assignment.
  bookingCandidates: [],

  // Services referenced by memberships that are not on the public menu.
  memberServices: [
    { id: "fadebeard", name: "Bald Fade with Beard", mins: null, price: null, bookingUrl: null },
  ],

  // PROPOSED tiers (revised 2026-11-28). Provisional — require barber approval. Enrollment is demo-only.
  // Rules (see public/js/eligibility.js): billed monthly; `allowance.count` visits of `allowance.service`
  // per billing cycle; visits counted by appointment date; allowance resets on the monthly renewal
  // date; unused visits expire (no rollover).
  // `bookService` = the service whose booking link members use (null => pending).
  membershipStatus: "proposed",
  memberships: [
    {
      id: "biweekly", name: "Biweekly Cut", price: 59, stripePriceEnv: "STRIPE_PRICE_BIWEEKLY",
      line: "Two regular haircuts every billing cycle.",
      allowance: { service: "regular", count: 2 },
      frequency: "2 haircuts per billing cycle",
      bookService: "regular",
    },
    {
      id: "signature", name: "Signature", price: 75, stripePriceEnv: "STRIPE_PRICE_SIGNATURE",
      line: "Fade and beard, kept sharp.",
      allowance: { service: "fadebeard", count: 2 },
      frequency: "2 fade & beard visits per billing cycle",
      bookService: null, // pending: George to confirm which event covers Bald Fade with Beard
    },
    {
      id: "weekly", name: "Weekly Cut", price: 119, featured: true, stripePriceEnv: "STRIPE_PRICE_WEEKLY",
      line: "Four regular haircuts every billing cycle.",
      allowance: { service: "regular", count: 4 },
      frequency: "4 haircuts per billing cycle",
      bookService: "regular",
    },
  ],
  membershipTerms: [
    "Billed monthly from the day your membership is activated. Cancel any time, effective at the end of the paid billing cycle.",
    "Each membership includes a set number of visits per billing cycle. Visits count by appointment date.",
    "Your visit allowance resets on your monthly renewal date. Unused visits expire and do not roll over.",
    "Member-only and non-transferable. Gratuity not included.",
  ],

  // Google listing supplied by DeniStack (2026-11-28). Verified signed-out: the share link resolves to
  // Google entity /g/11sdsmwk5z = "Lugo barber Lounge", 31 Central St, Peabody, MA 01960 (Google Maps).
  // Rating/count are shown ONLY when both are verified directly on Google. On 2026-11-28 Maps showed a
  // 5.0 rating but no review count (limited signed-out view; Search returned a CAPTCHA), so both stay null.
  // No widget or Places API is used. No testimonials are written for the shop.
  reviews: {
    source: "Google",
    url: "https://share.google/NCVqatBsMU74FSiag",
    googleEntity: "/g/11sdsmwk5z",
    verified: { listing: "2026-11-28", numbers: null },
    rating: null,
    count: null,
    items: [],
  },
};

// Derived helpers (kept here so every page computes values identically).
window.LBL.svc = id => window.LBL.services.find(s => s.id === id) || window.LBL.memberServices.find(s => s.id === id);
window.LBL.pricesConfirmed = () => window.LBL.services.every(s => typeof s.price === "number");
// Standard (non-member) value of a tier's included visits per cycle, or null if the price is unconfirmed.
window.LBL.tierValue = t => {
  const p = window.LBL.svc(t.allowance.service).price;
  return typeof p === "number" ? p * t.allowance.count : null;
};
