#!/usr/bin/env node
/*
  IZI — build-time SEO pages
  --------------------------
  The storefront is a single-page app, so search engines only ever see the homepage.
  This script reads the catalog (SEED_PRODUCTS in js/app.js) and writes plain, crawlable
  HTML pages that Google can index and rank:

    /shop/                       all products
    /shop/<category>/            e.g. /shop/tops/
    /shop/<category>/<sub>/      e.g. /shop/tops/tees/
    /product/<slug>/             one page per visible product (with Product structured data)
    /sitemap.xml  /robots.txt

  Each page links into the app with a deep link (/?product=ID or /?shop=Tops&sub=Tees),
  so a shopper who lands from Google can add to bag straight away.

  Run:  node scripts/generate-seo.js      (Netlify runs it on every deploy — see netlify.toml)
  Env:  SITE_URL  override the canonical origin (default https://iziproductions.ng)

  Add or edit products in SEED_PRODUCTS and redeploy: the pages and sitemap update themselves.
  Note: products created only in the browser-based Studio (localStorage) are not visible to a
  build step, so they get no static page until they are added to SEED_PRODUCTS.
*/
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SITE = (process.env.SITE_URL || "https://iziproductions.ng").replace(/\/+$/, "");
const BRAND = "IZI";
const TAGLINE = "Go Izi Baby";
const MARKER = ".izi-generated";
const DEFAULT_OG = "/assets/hero.jpg";

/* ---------- helpers ---------- */

function slugify(s) {
  return String(s)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Emoji and stray symbols look bad in <title> and URLs
function cleanName(name) {
  return String(name)
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}️‍]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function naira(n) {
  return "₦" + Number(n).toLocaleString("en-NG");
}

function trunc(s, max) {
  s = String(s).replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:—–-]+$/, "") + "…";
}

const abs = (p) => SITE + p;
const imgPath = (p) => "/" + encodeURI(p.image);

function jsonLd(obj) {
  // "<" escaped so a product name can never close the script tag
  return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, "\\u003c") + "</script>";
}

/* ---------- load catalog ---------- */

function loadCatalog() {
  const src = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
  const m = src.match(/const SEED_PRODUCTS = (\[[\s\S]*?\n\]);/);
  if (!m) throw new Error("SEED_PRODUCTS not found in js/app.js");
  const list = vm.runInNewContext(m[1], {}, { timeout: 1000 });
  const seen = new Set();
  return list
    .filter((p) => p && p.visible !== false)
    .map((p) => {
      let slug = slugify(cleanName(p.name)) || slugify(p.id);
      if (seen.has(slug)) slug += "-" + slugify(p.id);
      seen.add(slug);
      return { ...p, clean: cleanName(p.name), slug, url: "/product/" + slug + "/" };
    });
}

/* ---------- page shell ---------- */

const CSS = `
:root{--bg:#0a0a09;--bg2:#141311;--fg:#f5f2ea;--dim:#8c877c;--riot:#e0233c;--line:rgba(245,242,234,.14)}
*{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg)}
body{background:var(--bg);color:var(--fg);font-family:"General Sans",-apple-system,"Segoe UI",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:inherit}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 20px;border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(10,10,9,.92);backdrop-filter:blur(8px);z-index:5}
.top img{height:34px;width:auto;display:block}
.top nav{display:flex;gap:18px;flex-wrap:wrap;font-size:14px}
.top nav a{text-decoration:none;color:var(--dim)}
.top nav a:hover{color:var(--fg)}
main{max-width:1100px;margin:0 auto;padding:24px 20px 64px}
.crumbs{font-size:13px;color:var(--dim);margin-bottom:22px}
.crumbs a{text-decoration:none}
.crumbs a:hover{color:var(--fg)}
.crumbs span[aria-hidden]{margin:0 6px}
h1{font-family:"Clash Display","Arial Narrow",sans-serif;font-weight:600;font-size:clamp(28px,5vw,46px);line-height:1.05;letter-spacing:-.01em;text-transform:uppercase}
h2{font-family:"Clash Display","Arial Narrow",sans-serif;font-weight:600;font-size:20px;text-transform:uppercase;margin:48px 0 16px}
.pdp{display:grid;grid-template-columns:1fr;gap:28px}
@media(min-width:760px){.pdp{grid-template-columns:1.1fr 1fr;gap:48px}}
.pdp-img{background:var(--bg2);border:1px solid var(--line);border-radius:14px;aspect-ratio:4/5;display:flex;align-items:center;justify-content:center;overflow:hidden}
.pdp-img img{width:100%;height:100%;object-fit:contain}
.price{font-size:26px;margin:14px 0 4px}
.price s{color:var(--dim);font-size:18px;margin-left:8px}
.stock{font-size:13px;color:#3fbf6a;margin-bottom:16px}
.stock.out{color:var(--riot)}
.desc{color:#cfcabd;max-width:52ch;margin-bottom:16px}
.meta{font-size:14px;color:var(--dim);margin-bottom:6px}
.meta b{color:var(--fg);font-weight:500}
.cta{display:inline-block;margin-top:22px;background:var(--riot);color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-weight:600;letter-spacing:.02em}
.cta:hover{filter:brightness(1.1)}
.intro{color:#cfcabd;max-width:60ch;margin:14px 0 6px}
.grid{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
@media(min-width:760px){.grid{grid-template-columns:repeat(3,1fr);gap:22px}}
.card{display:block;text-decoration:none;background:var(--bg2);border:1px solid var(--line);border-radius:14px;overflow:hidden;height:100%}
.card:hover{border-color:rgba(245,242,234,.35)}
.card .im{aspect-ratio:4/5;display:flex;align-items:center;justify-content:center}
.card img{width:100%;height:100%;object-fit:contain}
.card .tx{padding:12px 14px 16px}
.card .nm{font-size:15px;font-weight:500}
.card .pr{color:var(--dim);font-size:14px;margin-top:2px}
.chips{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 6px}
.chips a{border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-size:13px;text-decoration:none;color:var(--dim)}
.chips a:hover,.chips a[aria-current]{color:var(--fg);border-color:var(--fg)}
footer{border-top:1px solid var(--line);padding:28px 20px;text-align:center;font-size:13px;color:var(--dim)}
footer a{margin:0 8px;text-decoration:none}
footer a:hover{color:var(--fg)}
`;

function shell({ title, desc, path: urlPath, image, ogType, ld, nav, body }) {
  const url = abs(urlPath);
  const ogImg = abs(image || DEFAULT_OG);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#000000">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:type" content="${ogType || "website"}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(ogImg)}">
<meta property="og:locale" content="en_NG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(ogImg)}">
<link rel="icon" href="/assets/logo.png">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="stylesheet" media="print" onload="this.media='all'" href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&display=swap">
<link rel="stylesheet" media="print" onload="this.media='all'" href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap">
<style>${CSS}</style>
${ld.map(jsonLd).join("\n")}
</head>
<body>
<header class="top">
  <a href="/" aria-label="${BRAND} home"><img src="/assets/logo.png" alt="${BRAND}" height="34"></a>
  <nav aria-label="Main">${nav}</nav>
</header>
<main>
${body}
</main>
<footer>
  <p>${BRAND} — ${TAGLINE}</p>
  <p style="margin-top:8px">${nav}</p>
</footer>
</body>
</html>
`;
}

/* ---------- build ---------- */

function main() {
  const products = loadCatalog();
  if (!products.length) throw new Error("No visible products found; refusing to write empty SEO pages");

  // Group: category -> sub -> products (preserve catalog order)
  const cats = new Map();
  for (const p of products) {
    const c = p.category || "Other";
    if (!cats.has(c)) cats.set(c, new Map());
    const subs = cats.get(c);
    const s = p.subcategory || "";
    if (!subs.has(s)) subs.set(s, []);
    subs.get(s).push(p);
  }
  const catUrl = (c) => "/shop/" + slugify(c) + "/";
  const subUrl = (c, s) => "/shop/" + slugify(c) + "/" + slugify(s) + "/";
  const catProducts = (c) => [].concat(...cats.get(c).values());

  const nav =
    `<a href="/shop/">Shop all</a>` +
    [...cats.keys()].map((c) => `<a href="${catUrl(c)}">${esc(c)}</a>`).join("") +
    `<a href="/">Home</a>`;

  const crumbs = (items) =>
    `<nav class="crumbs" aria-label="Breadcrumb">` +
    items
      .map((it, i) =>
        i === items.length - 1
          ? `<span aria-current="page">${esc(it.name)}</span>`
          : `<a href="${it.url}">${esc(it.name)}</a><span aria-hidden="true">/</span>`
      )
      .join("") +
    `</nav>`;

  const crumbLd = (items) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.url),
    })),
  });

  const card = (p) => `<li><a class="card" href="${p.url}">
  <div class="im"><img src="${imgPath(p)}" alt="${esc(p.clean)} — ${BRAND} streetwear" loading="lazy" decoding="async"></div>
  <div class="tx"><div class="nm">${esc(p.clean)}</div><div class="pr">${naira(p.price)}</div></div>
</a></li>`;

  const pages = []; // { url, file, html }

  /* --- product pages --- */
  for (const p of products) {
    const crumbItems = [{ name: "Home", url: "/" }, { name: "Shop", url: "/shop/" }, { name: p.category, url: catUrl(p.category) }];
    if (p.subcategory) crumbItems.push({ name: p.subcategory, url: subUrl(p.category, p.subcategory) });
    crumbItems.push({ name: p.clean, url: p.url });

    const inStock = p.inStock !== false;
    const sizes = Array.isArray(p.sizes) ? p.sizes.filter((s) => s && s !== "OS") : [];
    const related = (p.subcategory ? cats.get(p.category).get(p.subcategory) : catProducts(p.category))
      .filter((x) => x.id !== p.id)
      .slice(0, 6);
    const relatedAll = related.length ? related : products.filter((x) => x.id !== p.id).slice(0, 6);

    const title = trunc(`${p.clean} | ${BRAND} ${p.subcategory || p.category}`, 70);
    const desc = trunc(`${p.clean}, ${naira(p.price)}. ${p.description || ""}`, 158);

    const ld = [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": abs(p.url) + "#product",
        name: p.clean,
        description: p.description || p.clean,
        image: [abs(imgPath(p))],
        sku: p.id,
        brand: { "@type": "Brand", name: BRAND },
        category: [p.category, p.subcategory].filter(Boolean).join(" > "),
        ...(p.shade ? { color: p.shade } : {}),
        offers: {
          "@type": "Offer",
          url: abs(p.url),
          priceCurrency: "NGN",
          price: String(p.price),
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: BRAND },
        },
      },
      crumbLd(crumbItems),
    ];

    const body = `${crumbs(crumbItems)}
<article class="pdp">
  <div class="pdp-img"><img src="${imgPath(p)}" alt="${esc(p.clean)} — ${BRAND} streetwear" fetchpriority="high" decoding="async"></div>
  <div>
    <h1>${esc(p.clean)}</h1>
    <p class="price">${naira(p.price)}${p.compareAt ? `<s>${naira(p.compareAt)}</s>` : ""}</p>
    <p class="stock${inStock ? "" : " out"}">${inStock ? "In stock" : "Out of stock"}</p>
    <p class="desc">${esc(p.description || "")}</p>
    <p class="meta"><b>Category:</b> ${esc([p.category, p.subcategory].filter(Boolean).join(" · "))}</p>
    ${p.shade ? `<p class="meta"><b>Colour:</b> ${esc(p.shade)}</p>` : ""}
    ${sizes.length ? `<p class="meta"><b>Sizes:</b> ${esc(sizes.join(", "))}</p>` : ""}
    <a class="cta" href="/?product=${encodeURIComponent(p.id)}">${inStock ? "Choose size &amp; add to bag →" : "View in the shop →"}</a>
  </div>
</article>
<h2>More from ${esc(p.subcategory || p.category)}</h2>
<ul class="grid">
${relatedAll.map(card).join("\n")}
</ul>`;

    pages.push({
      url: p.url,
      file: path.join("product", p.slug, "index.html"),
      html: shell({ title, desc, path: p.url, image: imgPath(p), ogType: "product", ld, nav, body }),
    });
  }

  /* --- listing pages --- */
  function listing({ url, h1, title, desc, intro, items, crumbItems, chips, shopQuery }) {
    const ld = [
      crumbLd(crumbItems),
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        url: abs(url),
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: abs(p.url),
            name: p.clean,
          })),
        },
      },
    ];
    const body = `${crumbs(crumbItems)}
<h1>${esc(h1)}</h1>
<p class="intro">${esc(intro)}</p>
${chips ? `<div class="chips" aria-label="Browse by type">${chips}</div>` : ""}
<ul class="grid" style="margin-top:22px">
${items.map(card).join("\n")}
</ul>
<p style="margin-top:32px"><a class="cta" href="/?${shopQuery}">Filter &amp; sort in the shop →</a></p>`;
    pages.push({
      url,
      file: path.join(...url.replace(/^\/|\/$/g, "").split("/"), "index.html"),
      html: shell({ title, desc, path: url, image: imgPath(items[0]), ld, nav, body }),
    });
  }

  const range = (items) => {
    const ps = items.map((p) => p.price);
    return `${naira(Math.min(...ps))}–${naira(Math.max(...ps))}`;
  };

  // /shop/
  listing({
    url: "/shop/",
    h1: "Shop all",
    title: `Shop ${BRAND} streetwear — tees, hoodies, caps & more | ${TAGLINE}`,
    desc: trunc(`Shop ${products.length} ${BRAND} pieces (${range(products)}): graphic tees, hoodies, shorts, caps and beanies. ${TAGLINE}.`, 158),
    intro: `${products.length} pieces from ${BRAND} — graphic tees, layers, shorts and headwear, ${range(products)}.`,
    items: products,
    crumbItems: [{ name: "Home", url: "/" }, { name: "Shop", url: "/shop/" }],
    chips: [...cats.keys()].map((c) => `<a href="${catUrl(c)}">${esc(c)}</a>`).join(""),
    shopQuery: "shop=All",
  });

  // /shop/<category>/ and /shop/<category>/<sub>/
  for (const [c, subs] of cats) {
    const items = catProducts(c);
    const subChips = [...subs.keys()]
      .filter(Boolean)
      .map((s) => `<a href="${subUrl(c, s)}">${esc(s)}</a>`)
      .join("");
    listing({
      url: catUrl(c),
      h1: c,
      title: `${c} — ${BRAND} streetwear | ${TAGLINE}`,
      desc: trunc(`Shop ${items.length} ${BRAND} ${c.toLowerCase()} (${range(items)}). Streetwear with the iZi attitude. ${TAGLINE}.`, 158),
      intro: `${items.length} ${BRAND} ${c.toLowerCase()} pieces, ${range(items)}.`,
      items,
      crumbItems: [{ name: "Home", url: "/" }, { name: "Shop", url: "/shop/" }, { name: c, url: catUrl(c) }],
      chips: subChips,
      shopQuery: "shop=" + encodeURIComponent(c),
    });
    for (const [s, list] of subs) {
      if (!s) continue;
      listing({
        url: subUrl(c, s),
        h1: s,
        title: `${s} — ${c} | ${BRAND} streetwear`,
        desc: trunc(`Shop ${list.length} ${BRAND} ${s.toLowerCase()} (${range(list)}). ${c} with the iZi attitude. ${TAGLINE}.`, 158),
        intro: `${list.length} ${BRAND} ${s.toLowerCase()}, ${range(list)}.`,
        items: list,
        crumbItems: [
          { name: "Home", url: "/" },
          { name: "Shop", url: "/shop/" },
          { name: c, url: catUrl(c) },
          { name: s, url: subUrl(c, s) },
        ],
        chips: [...subs.keys()]
          .filter(Boolean)
          .map((x) => `<a href="${subUrl(c, x)}"${x === s ? ' aria-current="page"' : ""}>${esc(x)}</a>`)
          .join(""),
        shopQuery: "shop=" + encodeURIComponent(c) + "&sub=" + encodeURIComponent(s),
      });
    }
  }

  /* --- write files (only the folders this script owns) --- */
  for (const dir of ["product", "shop"]) {
    const full = path.join(ROOT, dir);
    if (fs.existsSync(full)) {
      if (!fs.existsSync(path.join(full, MARKER))) {
        throw new Error(`${dir}/ exists but was not created by this script (no ${MARKER}); refusing to overwrite it`);
      }
      fs.rmSync(full, { recursive: true, force: true });
    }
    fs.mkdirSync(full, { recursive: true });
    fs.writeFileSync(path.join(full, MARKER), "Generated by scripts/generate-seo.js — safe to delete; rebuilt on every deploy.\n");
  }
  for (const pg of pages) {
    const out = path.join(ROOT, pg.file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, pg.html);
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = [{ url: "/", pri: "1.0" }].concat(
    pages.map((p) => ({ url: p.url, pri: p.url.startsWith("/product/") ? "0.7" : p.url === "/shop/" ? "0.9" : "0.8" }))
  );
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map((u) => `  <url><loc>${esc(abs(u.url))}</loc><lastmod>${today}</lastmod><priority>${u.pri}</priority></url>`)
      .join("\n") +
    `\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);

  fs.writeFileSync(
    path.join(ROOT, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /server/\nDisallow: /scripts/\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`
  );

  console.log(
    `[seo] ${pages.length} pages (${products.length} products, ${pages.length - products.length} listings) + sitemap.xml + robots.txt -> ${SITE}`
  );
}

main();
