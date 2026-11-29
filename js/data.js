/*
 * Lugo Barber Lounge — single source of truth for site content.
 *
 * CONFIRMED: business name, street address, service names + durations + Calendly booking URLs
 *            (supplied by George, 2026-11-28; links verified signed-out by scripts/check-booking-links.mjs).
 * NOT CONFIRMED (flagged in the UI, never invented):
 *   - service prices: `price: null` until confirmed -> shown as "Price on booking page"
 *   - phone/hours; email hidden until the mailbox is verified to receive mail
 *   - memberships: APPROVED; Square links stored; Join buttons stay off until each switch is enabled
 *   - reviews: none shown until a verified source is connected
 */
window.LBL = {
  // Production domain (confirmed by DeniStack 2026-11-28). NOT live: no DNS change or publish without approval.
  // Canonical + social-sharing URLs use this origin at launch (see docs/LAUNCH.md). Local preview is unaffected.
  site: {
    productionOrigin: "https://lblounge.com",
    launchStatus: "live", // live on https://lblounge.com since 2026-11-29 (Netlify Free, DNS approved)
    // Per-tier switch for the "Join Membership" button (opens that tier's Square checkout).
    // A button is live when membershipStatus === "approved", the switch below is true and the tier has a
    // checkoutUrl. Booking is a separate control (bookService / bookVia). The review preview build forces
    // every switch off and strips the checkout URLs (scripts/build.mjs).
    // 2026-11-29: Biweekly + Weekly enabled on lblounge.com after DNS + HTTPS verified (DeniStack approval).
    // 2026-11-29: Signature enabled (George approved all three; booking via Instagram message).
    // 2026-11-29: prices raised to $65 / $80 / $140 (no members at old prices). Weekly paused until its Square
    // description says "Renews automatically at $140 per month until canceled" (scripts/wait-weekly-square.mjs).
    previewBuild: true, enrollment: { biweekly: false, weekly: false, signature: false },
  },

  business: {
    name: "Lugo Barber Lounge",
    street: "31 Central St, Store 1",
    city: "Peabody, MA 01960",
    mapsQuery: "31 Central St, Store 1, Peabody, MA 01960",
    phone: null,
    email: null,   // supplied 2026-11-28. lblounge.com has no MX records (checked 2026-11-29): mail does not deliver yet
    emailVerified: false,           // hidden on every page until a test message is confirmed received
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

  // Tiers APPROVED by George 2026-11-29 (prices + terms). Enrollment switches below are still off.
  // Billing: Square subscriptions. Each tier's checkoutUrl was opened signed-out on 2026-11-29 and shows
  // the matching plan name and monthly price (scripts/check-square-links.mjs). George tracks redemptions.
  // Rules (see public/js/eligibility.js): billed monthly; `allowance.count` visits of `allowance.service`
  // per billing cycle; visits counted by appointment date; allowance resets on the monthly renewal
  // date; unused visits expire (no rollover).
  // `bookService` = the Calendly service members book; `bookVia: "instagram"` = members message the shop to book.
  membershipStatus: "approved", // George approved prices and terms (confirmed by DeniStack 2026-11-29)
  memberships: [
    {
      id: "biweekly", name: "Biweekly Cut", price: 65, checkoutUrl: null,
      line: "Two regular haircuts every billing cycle.",
      allowance: { service: "regular", count: 2 },
      frequency: "2 haircuts per billing cycle",
      bookService: "regular",
    },
    {
      id: "signature", name: "Signature", price: 80, checkoutUrl: null,
      line: "Fade and beard, kept sharp.",
      allowance: { service: "fadebeard", count: 2 },
      frequency: "2 fade & beard visits per billing cycle",
      bookService: null, // no Calendly event documented for Bald Fade with Beard
      bookVia: "instagram", // members message @lugobarberlounge to book (approved 2026-11-29)
    },
    {
      id: "weekly", name: "Weekly Cut", price: 140, featured: true, checkoutUrl: null,
      line: "Four regular haircuts every billing cycle.",
      allowance: { service: "regular", count: 4 },
      frequency: "4 haircuts per billing cycle",
      bookService: "regular",
    },
  ],
  membershipTerms: [
    "Memberships renew automatically each month until canceled. Billing is handled securely by Square.",
    "Visits count in the billing cycle when the appointment takes place.",
    "Unused visits expire at renewal and do not roll over.",
    "Extra visits are charged at the regular service price.",
    "Member-only and non-transferable. Gratuity not included.",
  ],
  // Shown before checkout (linked from every Join Membership button). Approved by George 2026-11-29.
  membershipCancel: "Cancel any time before your next renewal date: tell George at the shop or message @lugobarberlounge on Instagram, and he will cancel the subscription in Square so you are not charged again. Your current paid billing cycle stays active until it ends.",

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
