/*
 * Shared, framework-free components for every Lugo Barber Lounge page.
 * Content comes from data.js; each concept only changes markup around
 * [data-render="..."] slots and its own stylesheet.
 */
(function () {
  const D = window.LBL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = n => "$" + n;
  if (!D.svc) throw new Error("data.js must load before site.js");

  const flag = text => `<span class="flag" role="note">${esc(text)}</span>`;

  // Instagram + email links from data.js. Email renders only once the mailbox is verified (emailVerified).
  const socialLinks = (cls = "contact-social") => {
    const b = D.business, out = [];
    if (b.instagram) out.push(`<a class="link-ig" href="https://www.instagram.com/${encodeURIComponent(b.instagram)}/" target="_blank" rel="noopener"
        aria-label="Lugo Barber Lounge on Instagram, @${esc(b.instagram)} (opens in a new tab)">@${esc(b.instagram)}</a>`);
    if (b.email && b.emailVerified) out.push(`<a class="link-mail" href="mailto:${esc(b.email)}">${esc(b.email)}</a>`);
    return out.length ? `<p class="${cls}">${out.join('<span aria-hidden="true"> · </span>')}</p>` : "";
  };

  // External booking link for a service, or an honest pending label. Never a dead button.
  const bookLink = (s, label = "Book", cls = "btn btn-book") => s && s.bookingUrl
    ? `<a class="${cls}" href="${esc(s.bookingUrl)}" target="_blank" rel="noopener"
         aria-label="${esc(label)} ${esc(s.name)}${s.mins ? `, ${s.mins} minutes` : ""}, on Calendly (opens in a new tab)">${esc(label)}</a>`
    : `<span class="svc-pending">Booking coming soon</span>`;

  // Checkout and booking are separate controls.
  // Checkout (Join Membership) is live when the memberships are approved, the tier's switch is on and it
  // has a Square checkout link. Booking is independent: a Calendly service (bookService) or, when a tier
  // has no Calendly event, a "Message us to book" link to the shop's Instagram (bookVia: "instagram").
  const proposed = () => D.membershipStatus !== "approved";
  const statusTag = (text = "Proposed") => proposed() ? ` <span class="tier-status">${text}</span>` : "";
  const joinOpen = t => !proposed() && !!(D.site.enrollment || {})[t.id] && !!t.checkoutUrl;
  const igUrl = () => `https://www.instagram.com/${encodeURIComponent(D.business.instagram)}/`;
  // Member booking link for a tier: Calendly event, Instagram message link, or nothing.
  const memberBook = (t, label, cls = "link-arrow") => t.bookService
    ? bookLink(D.svc(t.bookService), label || `Book ${D.svc(t.bookService).name}`, cls)
    : t.bookVia === "instagram" && D.business.instagram
      ? `<a class="${cls} link-ig" href="${igUrl()}" target="_blank" rel="noopener"
           aria-label="Message us on Instagram to book your ${esc(t.name)} visit, @${esc(D.business.instagram)} (opens in a new tab)">Message us to book</a>`
      : "";
  const joinButton = t => joinOpen(t)
    ? `<a class="btn btn-tier btn-join" href="${esc(t.checkoutUrl)}" target="_blank" rel="noopener" aria-describedby="tier-terms-${t.id}"
         aria-label="Join Membership: ${esc(t.name)}, ${money(t.price)} per month, secure checkout on Square (opens in a new tab)">Join Membership</a>`
    : `<button type="button" class="btn btn-tier btn-join" disabled aria-describedby="tier-join-note-${t.id}">Join Membership <span class="sr-only">for ${esc(t.name)}</span></button>
       <p class="join-note" id="tier-join-note-${t.id}">${joinNote(t)}</p>`;
  // Why a Join button is disabled: before approval, in the review preview, or a plan paused on the live site.
  function joinNote() {
    if (proposed()) return "Enrollment opens once the shop approves this membership.";
    if (D.site.previewBuild) return "Online checkout is turned off on this page.";
    return "Online enrollment for this plan is temporarily paused.";
  }

  const R = {
    // Service menu: one row per service, each with its own Book link (or "Booking coming soon").
    services(el) {
      const items = D.services.map(s => `
        <li class="svc" id="svc-${s.id}">
          <span class="svc-name">${esc(s.name)}</span>
          <span class="svc-dots" aria-hidden="true"></span>
          <span class="svc-mins">${s.mins} min</span>
          ${typeof s.price === "number" ? `<span class="svc-price">${money(s.price)}</span>` : ""}
          <span class="svc-action">${bookLink(s)}</span>
        </li>`).join("");
      el.innerHTML = `<ol class="svc-list">${items}</ol>
        <p class="svc-note muted">Booking opens George's Calendly in a new tab.</p>`;
    },

    memberships(el) {
      const T = D.memberships;
      const tiers = T.map((t, i) => {
        const a = t.allowance, svc = D.svc(a.service), val = D.tierValue(t);
        return `
        <article class="tier${t.featured ? " is-featured" : ""}" aria-labelledby="tier-${t.id}">
          <p class="tier-index">${String(i + 1).padStart(2, "0")}${statusTag()}</p>
          <h3 class="tier-name" id="tier-${t.id}">${esc(t.name)}</h3>
          <p class="tier-line">${esc(t.line)}</p>
          <div class="tier-price">
            <p class="tier-price-amt"><span class="tier-amt">${money(t.price)}</span><span class="tier-per">per month</span></p>
            <p class="tier-freq"><span class="tier-freq-v">${esc(t.frequency)}</span><span class="tier-per">visit frequency</span></p>
          </div>
          <ul class="tier-includes">
            <li><span class="qty">${a.count}×</span> ${esc(svc.name)} per billing cycle</li>
            <li class="muted">Resets on your monthly renewal date · unused visits expire</li>
          </ul>
          ${val ? `<p class="tier-value">Standard value ${money(val)} per billing cycle at the shop's prices</p>` : ""}
          ${t.bookService
            ? `<p class="tier-book">Members book: <a class="link-arrow" href="#svc-${t.bookService}">${esc(D.svc(t.bookService).name)}</a></p>`
            : memberBook(t) ? `<p class="tier-book">${memberBook(t)}</p>` : ""}
          <div class="tier-join">
            ${joinButton(t)}
            <p class="tier-billing" id="tier-terms-${t.id}">Renews automatically at ${money(t.price)}/month until canceled.
              Visits count in the billing cycle when the appointment takes place. Unused visits expire at renewal and do not roll over.
              Extra visits are charged at the regular service price. Billing by Square.
              <a href="#membership-cancel">How to cancel</a></p>
          </div>
        </article>`;
      }).join("");

      // Comparison: one row per membership; monthly price and visit frequency side by side.
      // Standard value column appears only when every included service has a confirmed price.
      const showValue = T.every(t => D.tierValue(t));
      const rows = T.map(t => {
        const svc = D.svc(t.allowance.service), val = D.tierValue(t);
        return `<tr${t.featured ? ' class="is-featured"' : ""}>
          <th scope="row">${esc(t.name)}${statusTag()}</th>
          <td data-label="Monthly price"><strong>${money(t.price)}</strong> / month</td>
          <td data-label="Visit frequency">${esc(t.frequency)}</td>
          <td data-label="Included service">${esc(svc.name)}${typeof svc.price === "number" ? ` <span class="muted">${money(svc.price)}</span>` : ""}</td>
          ${showValue ? `<td data-label="Standard value / cycle">${money(val)}</td>` : ""}
          <td data-label="Members book">${t.bookService ? bookLink(D.svc(t.bookService), "Book", "link-arrow") : memberBook(t)}</td>
        </tr>`;
      }).join("");

      el.innerHTML = `
        <div class="tiers">${tiers}</div>
        <div class="compare-wrap" role="region" aria-label="Membership comparison" tabindex="0">
          <table class="compare compare-rows">
            <caption>Compare memberships
              <span class="muted">Renews monthly until canceled. Visits count in the billing cycle when the appointment takes place, and unused visits expire at renewal without rollover.</span></caption>
            <thead><tr><th scope="col">Membership</th><th scope="col">Monthly price</th><th scope="col">Visit frequency</th><th scope="col">Included service</th>${showValue ? `<th scope="col">Standard value / cycle</th>` : ""}<th scope="col">Members book</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="tier-terms" id="membership-terms">
          <div><p class="tier-terms-h">${proposed() ? "Proposed membership terms" : "Membership terms"}</p>
            <ul>${D.membershipTerms.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="tier-cancel" id="membership-cancel" tabindex="-1"><p class="tier-terms-h">How to cancel</p>
            <p>${esc(D.membershipCancel)}</p></div>
        </div>
        ${proposed() ? flag("Proposed — membership prices and terms require the barber's approval. Enrollment is not open yet.") : ""}`;
    },

    // Booking section: how booking works + member booking paths. Per-service links live in the menu.
    booking(el) {
      const live = D.services.filter(s => s.bookingUrl).length;
      const members = D.memberships.map(t => `
        <li><span class="bk-tier">${esc(t.name)}</span>
          ${memberBook(t)}</li>`).join("");
      el.innerHTML = `
        <div class="booking-how">
          <p class="booking-how-h">Choose your service, then pick a time.</p>
          <p>Each service on the menu has its own booking link. ${live} of ${D.services.length} services
          book online through George's Calendly, which opens in a new tab.</p>
          <a class="btn btn-primary btn-lg" href="#services">Choose a service</a>
        </div>
        <div class="booking-members">
          <p class="booking-members-h">Members${statusTag("Proposed memberships · enrollment not open yet")}</p>
          <ul>${members}</ul>
        </div>`;
    },

    hours(el) {
      const h = D.business.hours;
      el.innerHTML = h
        ? `<table class="hours"><tbody>${h.map(([d, t]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(t)}</td></tr>`).join("")}</tbody></table>`
        : "";
      // No hours on file: drop the whole Hours column rather than show a placeholder.
      if (!h) { const col = el.parentElement; (col && col.querySelector(".col-h") ? col : el).remove(); }
    },

    contact(el) {
      const b = D.business;
      const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.mapsQuery);
      el.innerHTML = `
        <address class="addr">${esc(b.street)}<br>${esc(b.city)}</address>
        <p><a class="link-arrow" href="${maps}" target="_blank" rel="noopener">Get directions</a></p>
        ${b.phone ? `<p class="muted"><a href="tel:${esc(b.phone.replace(/[^\d+]/g, ""))}">${esc(b.phone)}</a></p>` : ""}
        ${socialLinks()}`;
    },

    // Footer contact line: Instagram + email (same source as the contact section).
    footerContact(el) { el.innerHTML = socialLinks("footer-social"); },

    // Google Reviews: link to the public listing. Rating + count render only when BOTH are verified.
    reviews(el) {
      const r = D.reviews;
      if (r.url) {
        const both = typeof r.rating === "number" && typeof r.count === "number";
        el.innerHTML = `
          <div class="reviews-google">
            ${both ? `<p class="reviews-score"><span class="reviews-rating">${r.rating.toFixed(1)}</span>
                 <span class="reviews-stars" aria-hidden="true">★★★★★</span>
                 <span class="reviews-count">${r.count} Google reviews</span></p>` : ""}
            <p class="reviews-lead">See what clients say about Lugo Barber Lounge on its Google listing.</p>
            <a class="btn btn-primary btn-lg" href="${esc(r.url)}" target="_blank" rel="noopener"
               aria-label="Read reviews on Google (opens in a new tab)">Read reviews on Google</a>
          </div>`;
        return;
      }
      el.innerHTML = `
        <div class="reviews-pending">
          <p class="reviews-pending-h">Verified client reviews will appear here.</p>
          <p>We only display real reviews pulled from the shop's public profile (for example
          Google), with names and dates intact. Nothing is written for the shop.</p>
        </div>`;
    },

    gallery(el) {
      const shots = (el.dataset.shots || "").split("|").filter(Boolean);
      el.innerHTML = shots.map((s, i) => `
        <figure class="ph ph-${i + 1}">
          <div class="ph-frame" role="img" aria-label="Photo placeholder: ${esc(s)}">
            <span class="ph-no">${String(i + 1).padStart(2, "0")}</span>
          </div>
          <figcaption>${esc(s)}</figcaption>
        </figure>`).join("");
    },
  };

  function render() {
    $$("[data-render]").forEach(el => R[el.dataset.render] && R[el.dataset.render](el));
  }

  // Main Book CTAs (hero, header, mobile bar) jump to the service menu, where each service
  // has its own booking link.
  function wireBooking() {
    $$("[data-book]").forEach(a => { a.href = "#services"; a.removeAttribute("target"); });
  }

  function nav() {
    const btn = $(".nav-toggle"), menu = $("#site-menu");
    if (!btn || !menu) return;
    const set = open => {
      btn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach(a => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    const header = $(".site-header");
    const onScroll = () => header && header.classList.toggle("is-scrolled", scrollY > 24);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // Hide the sticky mobile booking bar while the hero CTA is visible (avoids duplicate CTAs).
  function mbar() {
    const cta = $(".hero [data-book]");
    if (!cta || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(([e]) => document.body.classList.toggle("hero-cta-visible", e.isIntersecting)).observe(cta);
  }

  function reveal() {
    const els = $$(".reveal");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach(e => e.classList.add("in")); return;
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(e => io.observe(e));
  }

  document.documentElement.classList.add("js");
  render(); wireBooking(); nav(); reveal(); mbar();
  $$("[data-year]").forEach(e => (e.textContent = new Date().getFullYear()));
})();
