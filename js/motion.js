/* ============================================================
   IZI — motion
   Scroll and stagger effects. Everything is visible by default and only
   animated as it arrives, so nothing can get stuck hidden. Does nothing
   if the visitor prefers reduced motion.
   ============================================================ */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;

  const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
  const rise = (el, delay, distance) =>
    el.animate(
      [
        { opacity: 0, transform: `translateY(${distance}px) scale(0.97)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700, delay, easing: EASE, fill: "backwards" }
    );

  /* cards and headings rise as they scroll into view; neighbours follow each other */
  const io = new IntersectionObserver(
    (entries) => {
      let n = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        rise(entry.target, Math.min(n++, 7) * 70, 36);
      });
    },
    { threshold: 0.08 }
  );

  const SELECTOR = [
    ".pcard",
    ".search-hit",
    ".section-title",
    ".comm-card",
    ".faq-item",
    "#news h3",
    ".news-form",
    ".trust-item",
    ".manifesto-stats > div",
    ".foot-col",
  ].join(",");

  const watch = (root) => root.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
  watch(document);

  /* grids and results are re-rendered by the app, so watch for new cards */
  ["bentoGrid", "shopGrid", "searchResults"].forEach((id) => {
    const box = document.getElementById(id);
    if (box) new MutationObserver(() => watch(box)).observe(box, { childList: true });
  });

  /* bag items slide in from the right */
  const cart = document.getElementById("cartDrawer");
  if (cart) {
    new MutationObserver(() => {
      if (!cart.classList.contains("open")) return;
      cart.querySelectorAll(".cart-line, .cart-item").forEach((el, i) =>
        el.animate(
          [{ opacity: 0, transform: "translateX(28px)" }, { opacity: 1, transform: "none" }],
          { duration: 450, delay: 120 + i * 60, easing: EASE, fill: "backwards" }
        )
      );
    }).observe(cart, { attributes: true, attributeFilter: ["class"] });
  }

  /* bag count bumps when it changes */
  document.querySelectorAll(".bag-count, .bag-pill").forEach((el) => {
    new MutationObserver(() => {
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  /* product viewer: the details re-enter each time the product changes */
  const name = document.getElementById("mName");
  if (name) {
    new MutationObserver(() => {
      ["mCat", "mName", "mDesc", "mPrice", "mSizes"].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) rise(el, 90 + i * 55, 18);
      });
    }).observe(name, { childList: true });
  }

  /* the 3D logo only turns while the poster is on screen */
  const spinIo = new IntersectionObserver((entries) =>
    entries.forEach((entry) => entry.target.classList.toggle("is-away", !entry.isIntersecting))
  );
  document.querySelectorAll(".campaign").forEach((el) => spinIo.observe(el));

  /* the footer poster plays once as it comes into view */
  const posterIo = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        posterIo.unobserve(entry.target);
        entry.target.classList.add("in");
      }),
    { threshold: 0.3 }
  );
  document.querySelectorAll(".campaign").forEach((el) => {
    el.classList.add("will-play");
    posterIo.observe(el);
  });

  /* touch screens have no hover, so a tap plays the button effect */
  document.addEventListener(
    "pointerdown",
    (event) => {
      const btn = event.pointerType === "touch" && event.target.closest(".btn-primary, .btn-riot");
      if (!btn) return;
      btn.classList.add("is-tapped");
      setTimeout(() => btn.classList.remove("is-tapped"), 650);
    },
    { passive: true }
  );

  /* thin progress line along the top, and a gentle drift on the hero copy */
  const bar = document.createElement("div");
  bar.className = "scroll-bar";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const hero = document.querySelector("#hero .content");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = window.scrollY;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      if (hero && y < innerHeight) {
        hero.style.transform = `translateY(${y * 0.18}px)`;
        hero.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.75)));
      }
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
