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

  /* ripple from wherever a button is pressed (works for taps too) */
  const PRESSABLE =
    ".btn-primary, .btn-riot, .btn-ghost, .size-opts button, .qty-control button," +
    ".pv-pager button, .freq-fab, .search-close, .news-form button";
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest && e.target.closest(PRESSABLE);
    if (!btn || btn.disabled) return;
    const box = btn.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2;
    if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
    btn.style.overflow = "hidden";
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.setAttribute("aria-hidden", "true");
    dot.style.width = dot.style.height = size + "px";
    dot.style.left = e.clientX - box.left - size / 2 + "px";
    dot.style.top = e.clientY - box.top - size / 2 + "px";
    btn.appendChild(dot);
    dot.animate(
      [{ opacity: 0.35, transform: "scale(0)" }, { opacity: 0, transform: "scale(1)" }],
      { duration: 600, easing: "ease-out" }
    );
    setTimeout(() => dot.remove(), 620);
  });

  /* the big buttons lean toward the mouse */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const MAGNETIC = ".btn-primary, .btn-riot, .freq-fab";
    let current = null;
    document.addEventListener(
      "pointermove",
      (e) => {
        const btn = e.target.closest && e.target.closest(MAGNETIC);
        if (current && current !== btn) current.style.translate = "";
        current = btn;
        if (!btn || btn.disabled) return;
        const box = btn.getBoundingClientRect();
        const dx = (e.clientX - box.left - box.width / 2) / box.width;
        const dy = (e.clientY - box.top - box.height / 2) / box.height;
        btn.style.translate = `${dx * 10}px ${dy * 8}px`;
      },
      { passive: true }
    );
  }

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
