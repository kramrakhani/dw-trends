/* Fashion Trends Digest — client logic.
 * 1) Lazy Instagram embeds: created ONLY on tap/click, or via IntersectionObserver.
 *    No instagram embed.js is ever loaded. No iframes exist on initial page load.
 * 2) Occasion filter: client-side card filtering.
 * 3) Mobile sidebar drawer.
 */
(function () {
  "use strict";

  /* ---------- 1. Lazy Instagram embeds ---------- */

  function loadEmbed(placeholder) {
    if (!placeholder || placeholder.dataset.loaded === "1") return;
    var src = placeholder.dataset.embed;
    if (!src) return;
    placeholder.dataset.loaded = "1";

    var iframe = document.createElement("iframe");
    iframe.className = "ig-frame";
    iframe.setAttribute("src", src);
    iframe.setAttribute("title", "Instagram post");
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("allowfullscreen", "true");
    iframe.setAttribute("loading", "lazy");

    placeholder.innerHTML = "";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.style.cursor = "default";
    placeholder.appendChild(iframe);
  }

  var placeholders = Array.prototype.slice.call(document.querySelectorAll(".ig-placeholder"));

  // Click / tap to load (primary). Links inside the placeholder open in a new
  // tab instead of triggering the embed load.
  document.addEventListener("click", function (e) {
    var ph = e.target.closest ? e.target.closest(".ig-placeholder") : null;
    if (!ph) return;
    if (e.target.closest("a")) return; // "Open on Instagram" — let the link win
    loadEmbed(ph);
  });

  // Keyboard: Enter/Space on a focused placeholder loads it.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var ph = e.target.closest ? e.target.closest(".ig-placeholder") : null;
    if (!ph || ph.classList.contains("ig-placeholder") === false) return;
    if (e.target.closest("a")) return;
    e.preventDefault();
    loadEmbed(ph);
  });

  // IntersectionObserver as progressive enhancement: load when scrolled into view.
  if ("IntersectionObserver" in window && placeholders.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadEmbed(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "400px 0px" } // start just before it enters the viewport
    );
    placeholders.forEach(function (ph) { io.observe(ph); });
  }

  /* ---------- 2. Occasion filter ---------- */

  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var editions = Array.prototype.slice.call(document.querySelectorAll(".edition"));

  function applyFilter(value) {
    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.filter === value ? "true" : "false");
    });
    cards.forEach(function (card) {
      var show = value === "All" || card.dataset.occasion === value;
      card.style.display = show ? "" : "none";
    });
    editions.forEach(function (ed) {
      var visible = ed.querySelectorAll('.card:not([style*="display: none"])').length;
      // Fallback for browsers without the attribute selector on inline style:
      if (!visible) {
        visible = Array.prototype.filter.call(ed.querySelectorAll(".card"), function (c) {
          return c.style.display !== "none";
        }).length;
      }
      ed.style.display = visible ? "" : "none";
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.dataset.filter);
    });
  });

  /* ---------- 3. Mobile drawer ---------- */

  var hamburger = document.getElementById("hamburger");
  var scrim = document.getElementById("scrim");

  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    scrim.hidden = !open;
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    hamburger.setAttribute("aria-label", open ? "Close sidebar" : "Open sidebar");
  }

  if (hamburger) {
    hamburger.addEventListener("click", function () {
      setDrawer(!document.body.classList.contains("drawer-open"));
    });
  }
  if (scrim) {
    scrim.addEventListener("click", function () { setDrawer(false); });
  }
  document.addEventListener("keydown", function (e) {
    if (e === null) return;
    if (e.key === "Escape" && document.body.classList.contains("drawer-open")) {
      setDrawer(false);
    }
  });
})();
