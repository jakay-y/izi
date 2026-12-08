/* ============================================================
   IZI — storefront logic
   Catalog, cart, checkout, search, account, frequency, studio
   ============================================================ */

const STORAGE_KEY = "izi-catalog-v21";
const CART_KEY = "izi-cart-v1";
const ORDERS_KEY = "izi-orders-v1";
const ACCOUNT_KEY = "izi-account-v1";
const NEWS_KEY = "izi-newsletter-v1";
const GATE_CODE = "IZI2026";
const FREE_SHIP_AT = 75000;
/** Fallback size list when a product has no sizes[] */
const SIZES = ["S", "M", "L", "XL", "XXL"];

let catalog = [];
let cart = [];
let orders = [];
let account = null;
let subscribers = [];
let pendingImageData = null;
let editingId = null;
let modalProduct = null;
let modalSize = "M";
let modalQty = 1;
let freqMatchId = null;

/** Encode path segments so merch filenames with spaces load correctly */
function productImageSrc(path) {
  if (!path) return "";
  return String(path)
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

/*
  Catalog sourced from /merch (do not touch: craizi girl, go izi baby, izi boys, izi white craizi tee)
*/
const SEED_PRODUCTS = [
  {
    id: "p2",
    name: "FVCK LOVE Tee – Black",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "tall",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A bold iZi statement piece featuring the FVCK LOVE / LIFE AIN'T iZi graphic. Clean, rebellious streetwear built around the iZi attitude.",
    image: "merch/FVCK LOVE Black Tee.png",
  },
  {
    id: "p4",
    name: "FVCK LOVE Side-Slit Sleeveless",
    price: 40000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A statement sleeveless piece featuring the FVCK LOVE / LIFE AIN'T iZi graphic, finished with side slits for a relaxed, edgy fit.",
    image: "merch/FVCK LOVE Side Slit Sleeveless.png",
  },
  {
    id: "p5",
    name: "iZi iZ MAD Trucker",
    price: 15000,
    compareAt: null,
    category: "Headwear",
    subcategory: "Caps",
    tag: "New",
    size: "normal",
    sizes: ["OS"],
    shade: "Pink/White",
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A statement iZi trucker combining the iZi identity with the MAD aesthetic. Designed to finish any fit with effortless steeze.",
    image: "merch/iZi iZ MAD Trucker.png",
  },
  {
    id: "p6",
    name: "iZi X The Journey Romper",
    price: 40000,
    compareAt: null,
    category: "Tops",
    subcategory: "Onesies",
    tag: "New",
    size: "normal",
    sizes: ["L", "XL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A fitted iZi romper combining comfort and attitude with the signature iZi X The Journey aesthetic. Made for a standout casual look.",
    image: "merch/iZi X The Journey Romper.png",
  },
  {
    id: "p7",
    name: "iZiPlayer Ash Short",
    price: 25000,
    compareAt: null,
    category: "Bottoms",
    subcategory: "Shorts",
    tag: "",
    size: "normal",
    sizes: ["Free Size"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Ash grey iZiPlayer shorts featuring signature iZi branding and 23 detailing. A clean everyday streetwear essential.",
    image: "merch/iZiPlayer Ash Short.png",
  },
  {
    id: "p8",
    name: "iZiPlayer Black Short",
    price: 25000,
    compareAt: null,
    category: "Bottoms",
    subcategory: "Shorts",
    tag: "",
    size: "normal",
    sizes: ["Free Size"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Classic black iZiPlayer shorts featuring signature iZi branding and 23 detailing. Minimal, versatile and easy to style.",
    image: "merch/iZiPlayer Black Short.png",
  },
  {
    id: "p9",
    name: "iZiPlayer Brown Short",
    price: 25000,
    compareAt: null,
    category: "Bottoms",
    subcategory: "Shorts",
    tag: "",
    size: "normal",
    sizes: ["Free Size"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Brown iZiPlayer shorts featuring signature iZi branding and 23 detailing for a different take on the iZiPlayer aesthetic.",
    image: "merch/iZiPlayer Brown Short.png",
  },
  {
    id: "p10",
    name: "iZiPlayer Raglan Longsleeve",
    price: 55000,
    compareAt: null,
    category: "Tops",
    subcategory: "Long Sleeves",
    tag: "New",
    size: "normal",
    sizes: ["XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A statement raglan longsleeve featuring the iconic 23 / iZiPlayer graphic. Classic athletic styling reworked with the iZi identity.",
    image: "merch/iZiPlayer Raglan Longsleeve.png",
  },
  {
    id: "p11",
    name: "NEED 4 STEEZE Zip-Up Hoodie",
    price: 65000,
    compareAt: null,
    category: "Tops",
    subcategory: "Hoodies",
    tag: "New",
    size: "normal",
    sizes: ["XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A statement zip-up hoodie built around the NEED 4 STEEZE mentality. Bold graphics and iZi details designed for maximum steeze.",
    image: "merch/NEED 4 STEEZE Zip Up Hoodie.png",
  },
  {
    id: "p12",
    name: "WHATZ FUNNY Snapback – Black",
    price: 15000,
    compareAt: null,
    category: "Headwear",
    subcategory: "Caps",
    tag: "",
    size: "normal",
    sizes: ["OS"],
    shade: "Black",
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A playful statement snapback featuring the WHATZ FUNNY aesthetic. A versatile accessory with plenty personality.",
    image: "merch/WHATZ FUNNY Snapback.png",
  },
  {
    id: "p13",
    name: "WHATZ FUNNY Snapback – Red",
    price: 15000,
    compareAt: null,
    category: "Headwear",
    subcategory: "Caps",
    tag: "",
    size: "normal",
    sizes: ["OS"],
    shade: "Red",
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The red colourway of the WHATZ FUNNY snapback, bringing a louder pop of colour to the iZi aesthetic.",
    image: "merch/Red WHATZ FUNNY Snapback - Copy.png",
  },
  {
    id: "p14",
    name: "WE THE FRIENDZ Tee – Army Green",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Army green WE THE FRIENDZ tee featuring the signature WE THE FRIENDZ / MAMA WARNED YOU ABOUT graphic.",
    image: "merch/WTFMWYA Army Green Tee.png",
  },
  {
    id: "p15",
    name: "WE THE FRIENDZ Tee – Baby Pink",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A softer colourway of the WE THE FRIENDZ statement, pairing baby pink with the collection's signature graphic and playful attitude.",
    image: "merch/WTFMWYA Baby Pink Tee.png",
  },
  {
    id: "p16",
    name: "WE THE FRIENDZ Tee – Black",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A bold black WE THE FRIENDZ tee featuring the signature MAMA WARNED YOU ABOUT graphic.",
    image: "merch/WTFMWYA Black Tee.png",
  },
  {
    id: "p17",
    name: "WE THE FRIENDZ Tee – Sky Blue",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Sky blue WE THE FRIENDZ tee featuring the signature collection graphic. Bright, playful and unmistakably iZi.",
    image: "merch/WTFMWYA Sky Blue Tee.png",
  },
  {
    id: "p18",
    name: "DISTRESSED TELE Tee",
    price: 40000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Distressed TELE tee with raw iZi energy. A bold graphic essential built for everyday streetwear.",
    image: "merch/DISTRESSED TELE TEE.png",
  },
  {
    id: "p19",
    name: "WE THE FRIENDZ Tee – White",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Clean white WE THE FRIENDZ tee featuring the signature WE THE FRIENDZ / MAMA WARNED YOU ABOUT graphic.",
    image: "merch/WE THE FRIENDZ Tee White.png",
  },
  {
    id: "p20",
    name: "Red iZi Flag Sleeveless — NOT YOUR TYPE 🚩",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The Red iZi Flag Sleeveless features the bold “NOT YOUR TYPE” graphic, paired with a red flag carrying the white iZi logo at its centre. The design plays with the symbolism of the red flag, turning a familiar sign into a statement of attitude and individuality. It’s expressive, unapologetic and made for those who aren’t interested in fitting everybody’s expectations.",
    image: "merch/Red iZi Flag Sleeveless.png",
  },
  {
    id: "p21",
    name: "iZiLifestyle Hoodie & Sweatpant Combo",
    price: 70000,
    compareAt: null,
    category: "Tops",
    subcategory: "Sets",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The iZiLifestyle Hoodie & Sweatpant Combo brings together everyday comfort and unapologetic streetwear aesthetics. Featuring a black hoodie and matching sweatpants, both detailed with the signature white iZi graphic, this coordinated set delivers a clean, unified look without doing too much.",
    image: "merch/iZiLifestyle Hoodie Sweatpant Combo.png",
  },
  {
    id: "p22",
    name: "iZiLifestyle Hoodie",
    price: 50000,
    compareAt: null,
    category: "Tops",
    subcategory: "Hoodies",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The iZiLifestyle Hoodie brings together a classic black base and a distinctive white sleeve graphic for a statement that doesn’t need excessive detailing. Its clean front keeps the overall look minimal, while the graphic along the sleeve introduces movement and visual character. It’s a versatile streetwear piece that can stand on its own or become part of a coordinated iZi set.",
    image: "merch/iZiLifestyle Hoodie.png",
  },
  {
    id: "p23",
    name: "iZiLifestyle Sweatpant",
    price: 30000,
    compareAt: null,
    category: "Bottoms",
    subcategory: "Sweatpants",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The iZiLifestyle Sweatpant brings a clean streetwear aesthetic to your everyday rotation. Its black base keeps the look versatile, while the white iZi graphic adds a distinctive finish that ties the piece into the brand’s visual identity.",
    image: "merch/iZiLifestyle Sweatpant.png",
  },
  {
    id: "p24",
    name: "iZiLifestyle Three-Quarter",
    price: 30000,
    compareAt: null,
    category: "Bottoms",
    subcategory: "Three-Quarters",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The iZiLifestyle Three-Quarter brings the signature iZi graphic into a different form. Featuring the same distinctive white graphic as the iZiLifestyle Sweatpant against a black base, this piece keeps the collection visually connected while offering a different way to wear the iZi identity.",
    image: "merch/iZiLifestyle Three-Quarter.png",
  },
  {
    id: "p25",
    name: "iZi “Zibra” Beanie",
    price: 15000,
    compareAt: null,
    category: "Headwear",
    subcategory: "Beanies",
    tag: "New",
    size: "normal",
    sizes: ["OS"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "Introducing the iZi “Zibra”, a distinctive beanie built around the contrast of black and white, the very colours that form the foundation of iZi. Its distressed zebra-inspired pattern embraces irregularity, making imperfection part of the design rather than something to hide. With no loud logo or unnecessary additions, the piece allows its pattern and silhouette to speak for themselves. Inspired by individuality and the creative vision behind iZi, the Zibra is designed for those who understand that personal style doesn’t always need to announce itself.",
    image: "merch/iZi Zibra Beanie.jpg",
  },
  {
    id: "p26",
    name: "STEP UR SHiT UP Tee",
    price: 40000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A bold black graphic tee featuring striking neon-green graffiti lettering and an intense eye illustration.\n\nThe iZi STEP UR SHiT UP Tee brings attitude and street culture together in one bold design. Built around a strong visual statement. Featuring a striking eye graphic framed by graffiti-inspired lettering in vibrant neon green, this piece makes its presence known.",
    image: "merch/STEP UR SHiT UP Tee.png",
  },
  {
    id: "p27",
    name: "iZi by Nature Logo Tee",
    price: 35000,
    compareAt: null,
    category: "Tops",
    subcategory: "Tees",
    tag: "New",
    size: "normal",
    sizes: ["M", "L", "XL", "XXL"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "The first-ever official iZi Logo Tee. Clean, minimal and unmistakably iZi.\n\nIntroducing iZi by Nature, a return to the identity behind the brand.\n\nThe iZi Logo Tee marks the first-ever release of an official minimalist iZi logo design. Made for those who appreciate simplicity and understand that making a statement doesn\u2019t always require doing too much.\n\nFeaturing a clean white base with a distinctive green iZi logo placed on the chest, this tee keeps things simple while staying true to the iZi identity.",
    image: "merch/iZi by Nature Logo Tee.png",
  },
  {
    id: "p28",
    name: "iZi Signature Tie",
    price: 10000,
    compareAt: null,
    category: "Accessories",
    subcategory: "Ties",
    tag: "New",
    size: "normal",
    sizes: ["OS"],
    shade: null,
    visible: true,
    inStock: true,
    colors: 1,
    description:
      "A clean black tie finished with the white iZi logo at the tip. Simple, sharp and unmistakably iZi, made for those who know a statement doesn\u2019t have to be loud.",
    image: "merch/iZi Signature Tie.png",
  },
];

/* ---------- utils ---------- */
function formatNGN(n) {
  const num = Number(n) || 0;
  return (
    "₦" +
    num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function priceLine(p) {
  if (p.compareAt && p.compareAt > p.price) {
    return `<span class="was">${formatNGN(p.compareAt)}</span>${formatNGN(p.price)}`;
  }
  if (p.colors && p.colors > 1) {
    return `FROM ${formatNGN(p.price)}`;
  }
  return formatNGN(p.price);
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : String(str);
  return d.innerHTML;
}

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/* ---------- storage / boot ---------- */
function loadAll() {
  const stored = lsGet(STORAGE_KEY, null);
  catalog = Array.isArray(stored) && stored.length ? stored : SEED_PRODUCTS.slice();
  if (!stored) lsSet(STORAGE_KEY, catalog);
  normalizeCatalogImages();

  cart = lsGet(CART_KEY, []) || [];
  orders = lsGet(ORDERS_KEY, []) || [];
  account = lsGet(ACCOUNT_KEY, null);
  subscribers = lsGet(NEWS_KEY, []) || [];

  renderBento();
  renderCart();
  updateBagCount();
  setManifestoBackground();
}

function saveCatalog() {
  if (!lsSet(STORAGE_KEY, catalog)) {
    showToast("Could not save — storage full or blocked.", true);
    return false;
  }
  return true;
}

function saveCart() {
  lsSet(CART_KEY, cart);
  updateBagCount();
  renderCart();
}

function saveOrders() {
  lsSet(ORDERS_KEY, orders);
}

/* Keep known seed products on the correct images (fixes stale localStorage) */
const SEED_IMAGE_BY_ID = Object.fromEntries(
  SEED_PRODUCTS.map((p) => [p.id, p.image])
);

function normalizeCatalogImages() {
  let changed = false;
  catalog = catalog.map((p) => {
    const seedImg = SEED_IMAGE_BY_ID[p.id];
    if (seedImg && p.image !== seedImg) {
      changed = true;
      return { ...p, image: seedImg };
    }
    // Fix old wrong filenames from earlier builds
    if (p.image && /product-craft-red\.jpg|product-go-izi\.jpg|product-marked\.jpg|product-craft-white\.jpg/.test(p.image)) {
      const byName = SEED_PRODUCTS.find((s) => s.id === p.id || s.name === p.name);
      if (byName) {
        changed = true;
        return { ...p, image: byName.image };
      }
    }
    return p;
  });
  if (changed) lsSet(STORAGE_KEY, catalog);
}

/* ---------- storefront render ---------- */
function renderBento() {
  const grid = document.getElementById("bentoGrid");
  if (!grid) return;
  normalizeCatalogImages();

  // Stable id order (p1, p2, …) then any extras
  const visible = catalog
    .filter((p) => p.visible)
    .slice()
    .sort((a, b) => {
      const na = parseInt(String(a.id).replace(/\D/g, ""), 10) || 0;
      const nb = parseInt(String(b.id).replace(/\D/g, ""), 10) || 0;
      return na - nb;
    });

  const stat = document.getElementById("statCount");
  if (stat) stat.textContent = String(visible.length).padStart(2, "0");

  if (!visible.length) {
    grid.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1;">No drops live right now — check back soon.</div>';
    return;
  }

  grid.innerHTML = visible
    .map((p) => {
      const src = productImageSrc(p.image);
      const imgHtml = src
        ? `<img src="${src}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">`
        : `<div class="sc-img ph" style="position:absolute;inset:0;margin:0;border:none;border-radius:0;"><span class="ph-label">Coming Soon</span></div>`;
      return `
    <div class="bento-item" data-product="${escapeHtml(p.id)}" data-size="${p.size || "normal"}" onclick="openModal('${p.id}')"
         onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openModal('${p.id}');}"
         role="button" tabindex="0" aria-label="View ${escapeHtml(p.name)}">
      ${imgHtml}
      <div class="shade"></div>
      ${p.tag ? `<span class="badge">${escapeHtml(p.tag)}</span>` : ""}
      <div class="info">
        <div class="cat">${escapeHtml(p.category)}${p.shade ? " · " + escapeHtml(p.shade) : ""}</div>
        <div class="name">${escapeHtml(p.name)}</div>
        <div class="price">${priceLine(p)}</div>
      </div>
    </div>`;
    })
    .join("");
}

/* ---------- product modal ---------- */
/* openModal() and closeModal() live in js/product-viewer.js (full-screen showcase). */

function selectModalSize(s) {
  modalSize = s;
  document.querySelectorAll("#mSizes button").forEach((btn) => {
    btn.classList.toggle("active", btn.textContent === s);
  });
}

function changeModalQty(delta) {
  modalQty = Math.max(1, Math.min(10, modalQty + delta));
  document.getElementById("mQty").textContent = String(modalQty);
}

function addModalToBag() {
  if (!modalProduct || modalProduct.inStock === false) return;
  addToCart(modalProduct.id, modalSize, modalQty);
  closeModal();
  openCart();
  showToast("Added to bag");
}

/* ---------- cart ---------- */
function cartKey(id, size) {
  return id + "::" + size;
}

function addToCart(productId, size, qty) {
  const p = catalog.find((x) => x.id === productId);
  if (!p) return;
  const key = cartKey(productId, size || "M");
  const existing = cart.find((c) => c.key === key);
  if (existing) {
    existing.qty = Math.min(10, existing.qty + (qty || 1));
  } else {
    cart.push({
      key,
      productId,
      size: size || "M",
      qty: qty || 1,
      name: p.name,
      price: p.price,
      image: p.image,
    });
  }
  saveCart();
}

function updateCartQty(key, delta) {
  const line = cart.find((c) => c.key === key);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((c) => c.key !== key);
  saveCart();
}

function removeFromCart(key) {
  cart = cart.filter((c) => c.key !== key);
  saveCart();
  showToast("Removed from bag");
}

function cartCount() {
  return cart.reduce((s, c) => s + c.qty, 0);
}

function cartSubtotal() {
  return cart.reduce((s, c) => s + c.price * c.qty, 0);
}

function updateBagCount() {
  const n = cartCount();
  document.querySelectorAll(".bag-count").forEach((el) => {
    el.textContent = String(n);
  });
}

function renderCart() {
  const body = document.getElementById("cartBody");
  const foot = document.getElementById("cartFoot");
  if (!body) return;

  if (!cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p>Your bag is empty</p>
        <button type="button" class="btn-primary" onclick="closeCart();goShop('All');">Shop the Drop →</button>
      </div>`;
    if (foot) foot.hidden = true;
    return;
  }

  body.innerHTML = cart
    .map(
      (line) => `
    <div class="cart-line">
      <img src="${productImageSrc(line.image)}" alt="">
      <div>
        <div class="cl-name">${escapeHtml(line.name)}</div>
        <div class="cl-meta">Size ${escapeHtml(line.size)}</div>
        <div class="qty-control">
          <button type="button" onclick="updateCartQty('${line.key}',-1)" aria-label="Decrease">−</button>
          <span>${line.qty}</span>
          <button type="button" onclick="updateCartQty('${line.key}',1)" aria-label="Increase">+</button>
        </div>
        <button type="button" class="cl-remove" onclick="removeFromCart('${line.key}')">Remove</button>
      </div>
      <div class="cl-price">${formatNGN(line.price * line.qty)}</div>
    </div>`
    )
    .join("");

  if (foot) {
    foot.hidden = false;
    const sub = cartSubtotal();
    document.getElementById("cartSubtotal").textContent = formatNGN(sub);
    const note = document.getElementById("cartShipNote");
    if (sub >= FREE_SHIP_AT) {
      note.textContent = "You qualify for free shipping.";
    } else {
      note.textContent =
        "Free shipping on orders over ₦75,000 — " +
        formatNGN(FREE_SHIP_AT - sub) +
        " away.";
    }
  }
}

function openCart() {
  closeAccount();
  closeSearch();
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartScrim").classList.add("open");
  renderCart();
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartScrim").classList.remove("open");
}

/* ---------- checkout ---------- */
function hideAllMainViews() {
  document.getElementById("view-site").style.display = "none";
  document.getElementById("view-shop").style.display = "none";
  document.getElementById("view-admin").classList.remove("active");
  document.getElementById("view-checkout").classList.remove("active");
  document.getElementById("view-success").classList.remove("active");
  closeCart();
  closeAccount();
  closeSearch();
  closeFrequency();
  closeModal();
  closeMobileMenu();
}

function goCheckout() {
  if (!cart.length) {
    showToast("Your bag is empty.", true);
    return;
  }
  hideAllMainViews();
  document.getElementById("view-checkout").classList.add("active");
  document.body.classList.remove("lock-scroll");

  if (account) {
    if (account.name) document.getElementById("coName").value = account.name;
    if (account.email) document.getElementById("coEmail").value = account.email;
  }

  renderCheckoutSummary();
  window.scrollTo(0, 0);
}

function closeCheckout() {
  document.getElementById("view-checkout").classList.remove("active");
  document.getElementById("view-site").style.display = "";
  openCart();
}

function renderCheckoutSummary() {
  const lines = document.getElementById("checkoutLines");
  const totals = document.getElementById("checkoutTotals");
  if (!lines) return;

  lines.innerHTML = cart
    .map(
      (line) => `
    <div class="order-summary-line">
      <img src="${productImageSrc(line.image)}" alt="">
      <div style="flex:1;">
        <div class="os-name">${escapeHtml(line.name)}</div>
        <div class="os-meta">Size ${escapeHtml(line.size)} · Qty ${line.qty}</div>
      </div>
      <div class="os-meta">${formatNGN(line.price * line.qty)}</div>
    </div>`
    )
    .join("");

  const sub = cartSubtotal();
  const ship = sub >= FREE_SHIP_AT ? 0 : 3500;
  const total = sub + ship;

  totals.innerHTML = `
    <div class="row"><span>Subtotal</span><span>${formatNGN(sub)}</span></div>
    <div class="row"><span>Shipping</span><span>${ship === 0 ? "Free" : formatNGN(ship)}</span></div>
    <div class="row total"><span>Total</span><span>${formatNGN(total)}</span></div>`;
}

function selectPay(input) {
  document.querySelectorAll(".pay-opt").forEach((el) => el.classList.remove("active"));
  input.closest(".pay-opt").classList.add("active");
}

/** Live backend base URL (Render) */
const API_BASE = "https://izi-backend-zggj.onrender.com";

function placeOrder(e) {
  e.preventDefault();
  if (!cart.length) {
    showToast("Your bag is empty.", true);
    return false;
  }

  const name = document.getElementById("coName").value.trim();
  const email = document.getElementById("coEmail").value.trim();
  const phone = document.getElementById("coPhone").value.trim();
  const address = document.getElementById("coAddress").value.trim();
  const city = document.getElementById("coCity").value.trim();
  const state = document.getElementById("coState").value.trim();
  const notes = document.getElementById("coNotes").value.trim();
  const payMethod =
    (document.querySelector('input[name="payMethod"]:checked') || {}).value || "card";

  if (!name || !email || !phone || !address || !city || !state) {
    showToast("Fill in all required fields.", true);
    return false;
  }

  const sub = cartSubtotal();
  const ship = sub >= FREE_SHIP_AT ? 0 : 3500;
  const total = sub + ship;
  const ref = "IZI-" + Date.now().toString(36).toUpperCase();
  const amountKobo = Math.round(total * 100);
  const deliveryAddress = [address, city, state, notes]
    .filter(Boolean)
    .join(", ");

  // Snapshot cart + order fields before payment (cart must not clear if user cancels)
  const orderDraft = {
    id: uid("ord_"),
    ref,
    createdAt: new Date().toISOString(),
    status: "pending",
    payMethod,
    paystack_reference: null,
    order_number: null,
    customer: { name, email, phone, address, city, state, notes },
    items: cart.map((c) => ({ ...c })),
    subtotal: sub,
    shipping: ship,
    total,
  };

  if (typeof PaystackPop === "undefined") {
    showToast("Payment is unavailable right now. Please try again.", true);
    return false;
  }

  const paystackKey =
    (typeof window !== "undefined" &&
      window.__ENV &&
      window.__ENV.NEXT_PUBLIC_PAYSTACK_KEY) ||
    "";

  if (!paystackKey) {
    console.error(
      "Paystack public key missing. Set NEXT_PUBLIC_PAYSTACK_KEY in Netlify env and redeploy (builds js/env.js)."
    );
    showToast(
      "Payment key missing. Set NEXT_PUBLIC_PAYSTACK_KEY on Netlify and redeploy.",
      true
    );
    return false;
  }

  // 1) Create Pending order in Airtable BEFORE opening Paystack
  //    Soft-fail: if Airtable/API is down, still open Paystack with a local order number
  (async function startCheckoutWithOrder() {
    let orderNumber = null;
    try {
      const orderRes = await fetch(API_BASE + "/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          customerEmail: email,
          phoneNumber: phone,
          deliveryAddress: deliveryAddress,
          items: orderDraft.items,
          totalAmount: total,
        }),
      });
      const orderJson = await orderRes.json().catch(() => null);
      if (orderRes.ok && orderJson && orderJson.orderNumber) {
        orderNumber = orderJson.orderNumber;
        orderDraft.order_number = orderNumber;
        console.log("Airtable order created:", orderNumber);
      } else {
        console.warn("Create order API failed — continuing to Paystack:", orderJson);
        orderNumber =
          "ORD-" + Date.now().toString(36).toUpperCase();
        orderDraft.order_number = orderNumber;
        showToast("Order sync delayed — continuing to payment…", true);
      }
    } catch (err) {
      console.error("Create order failed — continuing to Paystack:", err);
      orderNumber = "ORD-" + Date.now().toString(36).toUpperCase();
      orderDraft.order_number = orderNumber;
      showToast("Order sync delayed — continuing to payment…", true);
    }

    // 2) Open Paystack with order_number in metadata (used by webhook)
    const handler = PaystackPop.setup({
      key: paystackKey,
      email: email,
      amount: amountKobo,
      currency: "NGN",
      // Do NOT pass our internal IZI-… as Paystack ref — let Paystack generate it
      metadata: {
        order_number: orderNumber,
        order_id: orderDraft.id,
        order_ref: ref,
        customer_name: name,
        customer_email: email,
        phone: phone,
        delivery_address: deliveryAddress,
        items: JSON.stringify(
          orderDraft.items.map((c) => ({
            name: c.name,
            size: c.size,
            qty: c.qty,
            price: c.price,
          }))
        ),
        custom_fields: [
          {
            display_name: "Customer Name",
            variable_name: "customer_name",
            value: name,
          },
          {
            display_name: "Phone",
            variable_name: "phone",
            value: phone,
          },
          {
            display_name: "Order Number",
            variable_name: "order_number",
            value: orderNumber,
          },
        ],
      },
    // Fires only after a successful payment (Paystack's success callback)
    callback: function (response) {
      // ONLY Paystack's own reference field — never our internal IZI-… order id
      const paystackReference =
        response && typeof response.reference === "string"
          ? response.reference
          : null;

      console.log("Paystack callback response:", response);
      console.log("Sending to /verify-payment reference:", paystackReference);
      console.log("Internal order ref (not sent to verify):", orderDraft.ref);

      if (!paystackReference) {
        showToast(
          "Payment could not be verified. Please contact support.",
          true
        );
        return;
      }

      // Verify on our server before trusting the payment
      (async function completeVerifiedOrder() {
        try {
          const verifyRes = await fetch(API_BASE + "/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reference: paystackReference, // Paystack callback response.reference only
              amount: amountKobo,
              orderNumber: orderNumber,
              customerName: name,
              customerEmail: email,
              phoneNumber: phone,
              deliveryAddress: deliveryAddress,
              items: orderDraft.items.map((c) => ({
                name: c.name,
                size: c.size,
                qty: c.qty,
                price: c.price,
              })),
            }),
          });

          let result = null;
          try {
            result = await verifyRes.json();
          } catch (_) {
            result = null;
          }

          if (!verifyRes.ok || !result || result.verified !== true) {
            showToast(
              "Payment could not be verified. Please contact support.",
              true
            );
            return;
          }

          const order = {
            ...orderDraft,
            status: "paid",
            paystack_reference: paystackReference,
            order_number: orderNumber,
            // keep our internal order reference for records/display
            ref: orderDraft.ref,
          };

          orders.unshift(order);
          saveOrders();

          account = { name, email };
          lsSet(ACCOUNT_KEY, account);

          cart = [];
          saveCart();

          hideAllMainViews();
          document.getElementById("view-success").classList.add("active");
          document.getElementById("successRef").textContent =
            "Order " +
            orderNumber +
            " · " +
            paystackReference +
            " · " +
            formatNGN(total);
          document.getElementById("checkoutForm").reset();
          showToast("Order placed");
        } catch (err) {
          console.error("Payment verification failed:", err);
          showToast(
            "Verify error: " + (err && err.message ? err.message : String(err)),
            true
          );
        }
      })();
    },
    // User closed popup without paying — do nothing (keep cart + form)
    onClose: function () {
      console.log("Paystack popup closed without completing payment");
    },
  });

    handler.openIframe();
  })();

  return false;
}

/* ---------- search ---------- */
function openSearch() {
  closeCart();
  closeAccount();
  const el = document.getElementById("searchOverlay");
  el.classList.add("open");
  document.body.classList.add("lock-scroll");
  const input = document.getElementById("searchInput");
  input.value = "";
  onSearchInput();
  setTimeout(() => input.focus(), 50);
}

function closeSearch() {
  document.getElementById("searchOverlay").classList.remove("open");
  if (!document.getElementById("mobileMenu").classList.contains("open")) {
    document.body.classList.remove("lock-scroll");
  }
}

function onSearchInput() {
  const q = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const results = document.getElementById("searchResults");
  const hint = document.getElementById("searchHint");
  let items = catalog.filter((p) => p.visible);

  if (q) {
    items = items.filter((p) => {
      const hay = [p.name, p.category, p.subcategory, p.tag, p.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    hint.textContent =
      items.length + (items.length === 1 ? " result" : " results") + " for “" + q + "”";
  } else {
    hint.textContent = "Type a name, category, or tag";
    items = items.slice(0, 6);
  }

  if (!items.length) {
    results.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1;">No pieces match — try another word.</div>';
    return;
  }

  results.innerHTML = items
    .map(
      (p) => `
    <div class="search-hit" onclick="closeSearch();openModal('${p.id}');" role="button" tabindex="0"
         onkeydown="if(event.key==='Enter'){closeSearch();openModal('${p.id}');}">
      <img src="${productImageSrc(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
      <div class="sh-body">
        <div class="sh-name">${escapeHtml(p.name)}</div>
        <div class="sh-price">${priceLine(p)}</div>
      </div>
    </div>`
    )
    .join("");
}

/* ---------- account (removed from UI — guest checkout only) ---------- */
function openAccount() {
  /* no customer account UI */
}
function closeAccount() {
  /* no-op */
}

/* ---------- newsletter ---------- */
function submitNewsletter(e) {
  e.preventDefault();
  const form = e.target;
  const input = form.querySelector('input[type="email"]');
  const note = form.parentElement.querySelector(".news-note");
  const email = (input.value || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    showToast("Enter a valid email.", true);
    return false;
  }
  if (!subscribers.includes(email)) {
    subscribers.push(email);
    lsSet(NEWS_KEY, subscribers);
  }
  input.value = "";
  if (note) note.textContent = "You're on the list. Next drop hits your inbox first.";
  showToast("You're on the list");
  return false;
}

/* ---------- boot: logo loader → onboarding film → site ---------- */
const BOOT_MIN_LOGO_MS = 2000; // the logo always gets its moment
const BOOT_MAX_WAIT_MS = 5000; // ...but a slow connection never traps anyone behind it
/* Which cut each screen gets (vertical for portrait, a widescreen reframe for landscape)
   is decided by the inline `window.IZI_INTRO` script in #view-intro, which also starts
   the download at parse time — before this file, and Paystack's script ahead of it, load. */

/* Rotating a phone/tablet while the intro is up: swap to the matching cut */
function onIntroOrientationChange() {
  const intro = document.getElementById("view-intro");
  const film = document.getElementById("introVideo");
  if (!intro || !film || intro.classList.contains("leaving") || intro.classList.contains("hidden")) return;
  if (film.dataset.kind === IZI_INTRO.kind()) return;
  const hadVideo = !!film.getAttribute("src");
  const wasPlaying = intro.dataset.film === "on";
  IZI_INTRO.set(film, hadVideo);
  if (hadVideo && wasPlaying) film.play().catch(() => {});
}

/* Starts the film muted behind the loader so the browser buffers it (iOS ignores
   `preload`), then rewinds to frame 0 and holds there. Resolves "ready", "blocked"
   (autoplay refused) or "timeout" — never rejects, so the boot can't hang. */
function warmUpIntroFilm(film, maxMs) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (state) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      film.removeEventListener("canplaythrough", onReady);
      film.removeEventListener("error", onError);
      resolve(state);
    };
    const onReady = () => {
      film.pause();
      film.currentTime = 0;
      finish("ready");
    };
    const onError = () => finish("blocked");
    const timer = setTimeout(() => {
      // Too slow to start cleanly. Don't reveal a half-buffered, stuttering film:
      // rewind and hold on frame 0 (identical to the poster) while it keeps loading.
      film.pause();
      film.currentTime = 0;
      finish("timeout");
    }, maxMs);

    film.muted = true;
    film.addEventListener("canplaythrough", onReady, { once: true });
    film.addEventListener("error", onError, { once: true });
    if (film.readyState >= 4) return onReady();

    const attempt = film.play();
    if (attempt && attempt.catch) {
      // AbortError just means our own pause() interrupted it; only a refusal matters.
      attempt.catch((err) => {
        if (err && err.name === "NotAllowedError") finish("blocked");
      });
    }
  });
}

function beginIntroFilm() {
  const intro = document.getElementById("view-intro");
  const film = document.getElementById("introVideo");
  // Guard: on a slow connection this can fire after the visitor has already entered
  if (!intro || !film || intro.classList.contains("leaving") || intro.classList.contains("hidden")) return;
  intro.dataset.film = "on";
  film.play().catch(() => {}); // refused => the poster (its exact first frame) stays up
}

function revealIntro(filmState) {
  const intro = document.getElementById("view-intro");
  const film = document.getElementById("introVideo");
  if (!intro) return;
  intro.classList.add("live"); // starts the staged text entrance + the film's settle

  if (film && filmState === "ready") {
    beginIntroFilm();
  } else if (film && filmState === "timeout") {
    // Slow connection: they already have the poster and the CTA. The film is short, so
    // rather than trust the browser's "can play through" estimate (optimistic on slow
    // links — it can stall near the end of the first pass), wait until it is fully
    // buffered. The poster holds the screen perfectly in the meantime.
    const startWhenBuffered = () => {
      const end = film.buffered.length ? film.buffered.end(film.buffered.length - 1) : 0;
      if (Number.isFinite(film.duration) && end >= film.duration - 0.1) {
        film.removeEventListener("progress", startWhenBuffered);
        beginIntroFilm();
      }
    };
    film.addEventListener("progress", startWhenBuffered);
    startWhenBuffered();
  } else if (film && filmState === "blocked") {
    // e.g. iOS Low Power Mode: let the first tap anywhere start the film
    intro.addEventListener("pointerdown", () => film.play().catch(() => {}), { once: true });
  }
}

/* Drops the decoder and cancels any download still in flight. The poster stays up. */
function unloadVideo(video) {
  video.pause();
  video.removeAttribute("src");
  video.querySelectorAll("source").forEach((s) => s.remove());
  video.load();
}

/* Resolves once the logo is genuinely in front of the visitor: the tab is visible (a link
   opened in a background tab used to burn the whole hold unseen, landing them straight on
   the video) and the logo image has loaded + decoded (on a slow first load the hold used
   to start before the logo had painted). The 2.5s cap means a broken image never traps. */
function logoOnScreen(loader) {
  const visible = document.hidden
    ? new Promise((resolve) => {
        const onShow = () => {
          if (document.hidden) return;
          document.removeEventListener("visibilitychange", onShow);
          resolve();
        };
        document.addEventListener("visibilitychange", onShow);
      })
    : Promise.resolve();
  const img = loader.querySelector(".loader-logo");
  const painted =
    img && img.decode
      ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))])
      : Promise.resolve();
  return Promise.all([visible, painted]);
}

function runBootSequence() {
  const loader = document.getElementById("view-loader");
  if (!loader) return;
  const film = document.getElementById("introVideo");

  // The inline script already set the poster and, unless reduced-motion / Data Saver / 2G,
  // the film's src — so a film exists only when it is wanted and no bytes are wasted.
  if (film && !film.dataset.kind) IZI_INTRO.set(film, IZI_INTRO.allowed()); // safety net
  const filmOk = !!(film && film.getAttribute("src"));
  if (film) {
    window.matchMedia(IZI_INTRO.query).addEventListener("change", onIntroOrientationChange);
  }

  // The logo's moment starts only once it is actually on screen, not at page load
  const logoHold = logoOnScreen(loader).then(
    () => new Promise((resolve) => setTimeout(resolve, BOOT_MIN_LOGO_MS))
  );
  const filmReady = filmOk
    ? warmUpIntroFilm(film, BOOT_MAX_WAIT_MS)
    : Promise.resolve("off");

  // Leave the loader only when the logo has had its moment AND the film can start cleanly
  Promise.all([logoHold, filmReady]).then(([, filmState]) => {
    revealIntro(filmState);
    loader.classList.add("leave");
    setTimeout(() => {
      loader.classList.add("hidden");
      loader.setAttribute("aria-hidden", "true");
    }, 800);
  });
}

/* Save battery: a backgrounded tab shouldn't keep decoding video */
document.addEventListener("visibilitychange", () => {
  const intro = document.getElementById("view-intro");
  if (!intro || intro.classList.contains("hidden") || intro.dataset.film !== "on") return;
  const film = document.getElementById("introVideo");
  if (document.hidden) film.pause();
  else film.play().catch(() => {});
});

/* Free the decoder and buffers once the film is no longer on screen */
function releaseIntroFilm() {
  window.matchMedia(IZI_INTRO.query).removeEventListener("change", onIntroOrientationChange);
  const film = document.getElementById("introVideo");
  if (!film) return;
  film.removeAttribute("poster");
  unloadVideo(film);
}

/* ---------- intro ---------- */
function enterSite() {
  const intro = document.getElementById("view-intro");
  intro.classList.add("leaving");
  document.body.classList.remove("lock-scroll");
  setTimeout(() => {
    document.querySelectorAll(".hero-reveal").forEach((el) => el.classList.add("in"));
  }, 220);
  setTimeout(() => {
    intro.classList.add("hidden");
    intro.setAttribute("aria-hidden", "true");
    releaseIntroFilm();
  }, 1150);
}

/* ---------- studio ---------- */
function openAdmin() {
  hideAllMainViews();
  document.getElementById("view-admin").classList.add("active");
  document.getElementById("studioGate").style.display = "flex";
  document.getElementById("studioDashboard").style.display = "none";
  document.getElementById("gateInput").value = "";
  document.getElementById("gateErr").textContent = "";
  document.body.classList.remove("lock-scroll");
  window.scrollTo(0, 0);
}

function closeAdmin() {
  document.getElementById("view-admin").classList.remove("active");
  document.getElementById("view-site").style.display = "";
  document.getElementById("view-shop").style.display = "none";
  renderBento();
  window.scrollTo(0, 0);
}

function checkGate() {
  const val = document.getElementById("gateInput").value;
  if (val === GATE_CODE) {
    document.getElementById("studioGate").style.display = "none";
    document.getElementById("studioDashboard").style.display = "block";
    renderStudioList();
    renderStudioOrders();
    renderStudioSubs();
  } else {
    document.getElementById("gateErr").textContent = "Incorrect code — try again.";
  }
}

function switchStudioTab(tab) {
  document.querySelectorAll(".studio-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === tab);
  });
  document.getElementById("studioProducts").classList.toggle("active", tab === "products");
  document.getElementById("studioOrders").classList.toggle("active", tab === "orders");
  document.getElementById("studioSubscribers").classList.toggle("active", tab === "subscribers");
  if (tab === "orders") renderStudioOrders();
  if (tab === "subscribers") renderStudioSubs();
}

function renderStudioList() {
  const list = document.getElementById("studioList");
  if (!list) return;
  if (!catalog.length) {
    list.innerHTML =
      '<div class="empty-state">No drops yet — add your first one above.</div>';
    return;
  }
  list.innerHTML = catalog
    .map(
      (p) => `
    <div class="studio-row ${p.visible ? "" : "hidden-item"}">
      <img class="thumb" src="${productImageSrc(p.image)}" alt="">
      <div class="r-name">${escapeHtml(p.name)}${
        p.tag ? `<span class="tag-chip">${escapeHtml(p.tag)}</span>` : ""
      }${
        p.inStock === false
          ? `<span class="tag-chip" style="color:var(--fg-dim);">Out of Stock</span>`
          : ""
      }</div>
      <div class="r-cat">${escapeHtml(p.category)}${
        p.subcategory ? " · " + escapeHtml(p.subcategory) : ""
      }</div>
      <div class="r-price">${formatNGN(p.price)}</div>
      <div class="r-actions">
        <button type="button" class="toggle ${p.visible ? "on" : ""}" role="switch" aria-checked="${p.visible}" onclick="toggleVisible('${p.id}')"><span class="knob"></span></button>
        <button class="icon-btn" onclick="openForm('${p.id}')" title="Edit" aria-label="Edit">✎</button>
        <button class="icon-btn danger" onclick="deleteProduct('${p.id}')" title="Delete" aria-label="Delete">🗑</button>
      </div>
    </div>`
    )
    .join("");
}

function renderStudioOrders() {
  const list = document.getElementById("studioOrderList");
  if (!list) return;
  if (!orders.length) {
    list.innerHTML = '<div class="empty-state">No orders yet.</div>';
    return;
  }
  list.innerHTML = orders
    .map((o) => {
      const items = (o.items || [])
        .map((i) => escapeHtml(i.name) + " ×" + i.qty)
        .join(", ");
      return `
      <div class="studio-row">
        <div class="r-name" style="grid-column:1/-1;">
          <strong>${escapeHtml(o.ref)}</strong>
          <span class="tag-chip">${escapeHtml(o.status)}</span>
          <div style="margin-top:8px;font-weight:400;color:var(--fg-dim);font-size:13px;">
            ${escapeHtml(o.customer?.name || "")} · ${escapeHtml(o.customer?.email || "")}<br>
            ${items}<br>
            ${formatNGN(o.total)} · ${escapeHtml(o.payMethod || "card")}
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function renderStudioSubs() {
  const list = document.getElementById("studioSubList");
  if (!list) return;
  if (!subscribers.length) {
    list.innerHTML = '<div class="empty-state">No subscribers yet.</div>';
    return;
  }
  list.innerHTML = subscribers
    .map(
      (email) => `
    <div class="studio-row">
      <div class="r-name" style="grid-column:1/-1;">${escapeHtml(email)}</div>
    </div>`
    )
    .join("");
}

function toggleVisible(id) {
  const p = catalog.find((x) => x.id === id);
  if (!p) return;
  p.visible = !p.visible;
  renderStudioList();
  if (saveCatalog()) showToast(p.visible ? "Now live on site" : "Hidden from site");
}

function deleteProduct(id) {
  if (!confirm("Delete this drop permanently? This cannot be undone.")) return;
  catalog = catalog.filter((x) => x.id !== id);
  renderStudioList();
  if (saveCatalog()) showToast("Drop deleted");
}

function openForm(id) {
  editingId = id || null;
  pendingImageData = null;
  const form = document.getElementById("studioForm");
  form.classList.add("open");
  document.getElementById("formTitle").textContent = id ? "Edit Drop" : "Add New Drop";

  if (id) {
    const p = catalog.find((x) => x.id === id);
    document.getElementById("fName").value = p.name;
    document.getElementById("fPrice").value = p.price;
    document.getElementById("fCompareAt").value = p.compareAt || "";
    document.getElementById("fCategory").value = p.category;
    document.getElementById("fSubcategory").value = p.subcategory || "";
    document.getElementById("fTag").value = p.tag || "";
    document.getElementById("fColors").value = p.colors || 1;
    document.getElementById("fSize").value = p.size || "normal";
    document.getElementById("fVisible").value = String(!!p.visible);
    document.getElementById("fInStock").value = String(p.inStock !== false);
    document.getElementById("fDesc").value = p.description || "";
    const preview = document.getElementById("fImgPreview");
    preview.src = p.image;
    preview.style.display = "block";
    pendingImageData = p.image;
  } else {
    document.getElementById("fName").value = "";
    document.getElementById("fPrice").value = "";
    document.getElementById("fCompareAt").value = "";
    document.getElementById("fCategory").value = "Tops";
    document.getElementById("fSubcategory").value = "";
    document.getElementById("fTag").value = "";
    document.getElementById("fColors").value = 1;
    document.getElementById("fSize").value = "normal";
    document.getElementById("fVisible").value = "true";
    document.getElementById("fInStock").value = "true";
    document.getElementById("fDesc").value = "";
    const preview = document.getElementById("fImgPreview");
    preview.src = "";
    preview.style.display = "none";
  }
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeForm() {
  document.getElementById("studioForm").classList.remove("open");
  editingId = null;
  pendingImageData = null;
}

function handleImageUpload(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 1000;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      pendingImageData = dataUrl;
      const preview = document.getElementById("fImgPreview");
      preview.src = dataUrl;
      preview.style.display = "block";
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveForm() {
  const name = document.getElementById("fName").value.trim();
  const price = parseFloat(document.getElementById("fPrice").value);
  if (!name || isNaN(price)) {
    showToast("Add a name and a valid price before saving.", true);
    return;
  }
  if (!pendingImageData) {
    showToast("Add a product image before saving.", true);
    return;
  }
  const compareAtRaw = document.getElementById("fCompareAt").value;
  const data = {
    name,
    price,
    compareAt: compareAtRaw ? parseFloat(compareAtRaw) : null,
    category: document.getElementById("fCategory").value,
    subcategory: document.getElementById("fSubcategory").value.trim(),
    tag: document.getElementById("fTag").value,
    colors: parseInt(document.getElementById("fColors").value) || 1,
    size: document.getElementById("fSize").value,
    visible: document.getElementById("fVisible").value === "true",
    inStock: document.getElementById("fInStock").value === "true",
    description: document.getElementById("fDesc").value.trim(),
    image: pendingImageData,
  };

  if (editingId) {
    const idx = catalog.findIndex((x) => x.id === editingId);
    if (idx > -1) catalog[idx] = { ...catalog[idx], ...data };
  } else {
    catalog.push({ id: "p" + Date.now(), ...data });
  }

  closeForm();
  renderStudioList();
  if (saveCatalog()) showToast("Saved — now live on the site.");
}

/* ---------- toast ---------- */
let toastTimer = null;
function showToast(msg, isErr) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.toggle("err", !!isErr);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- nav / mega / mobile ---------- */
document.querySelectorAll(".site-nav").forEach((navEl) => {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 12) navEl.classList.add("scrolled");
    else navEl.classList.remove("scrolled");
  });
});

const revealTargets = document.querySelectorAll(".reveal");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
);
revealTargets.forEach((el) => io.observe(el));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeFrequency();
    closeAllMegaMenus();
    closeMobileMenu();
    closeCart();
    closeAccount();
    closeSearch();
  }
});

function openMobileMenu() {
  document.getElementById("mobileMenu").classList.add("open");
  document.getElementById("mobileMenu").setAttribute("aria-hidden", "false");
  document.body.classList.add("lock-scroll");
}

function closeMobileMenu() {
  const menu = document.getElementById("mobileMenu");
  if (!menu.classList.contains("open")) return;
  menu.classList.remove("open");
  menu.setAttribute("aria-hidden", "true");
  const intro = document.getElementById("view-intro");
  const introActive =
    intro &&
    !intro.classList.contains("hidden") &&
    !intro.classList.contains("leaving");
  const searchOpen = document
    .getElementById("searchOverlay")
    .classList.contains("open");
  if (!introActive && !searchOpen) {
    document.body.classList.remove("lock-scroll");
  }
}

function toggleMobileSub(btn) {
  btn.nextElementSibling.classList.toggle("open");
}

function toggleMegaMenu(btn) {
  const item = btn.closest(".nav-item");
  const isOpen = item.classList.contains("open");
  closeAllMegaMenus();
  if (!isOpen) {
    item.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
  }
}

function closeAllMegaMenus() {
  document.querySelectorAll(".nav-item.open").forEach((el) => {
    el.classList.remove("open");
    const btn = el.querySelector(".nav-link");
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
}

function showFlyout(triggerEl, key) {
  const menu = triggerEl.closest(".mega-menu");
  menu.querySelectorAll(".mega-sub").forEach((el) => el.classList.remove("active"));
  triggerEl.classList.add("active");
  menu.querySelectorAll(".mega-flyout").forEach((el) => el.classList.remove("active"));
  const flyout = menu.querySelector(`.mega-flyout[data-key="${key}"]`);
  if (flyout) flyout.classList.add("active");
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav-item.has-dropdown")) closeAllMegaMenus();
});

/* ---------- page navigation ---------- */
function showSite() {
  document.getElementById("view-site").style.display = "";
  document.getElementById("view-shop").style.display = "none";
  document.getElementById("view-admin").classList.remove("active");
  document.getElementById("view-checkout").classList.remove("active");
  document.getElementById("view-success").classList.remove("active");
}

function goHome() {
  showSite();
  closeAllMegaMenus();
  closeCart();
  closeAccount();
  closeSearch();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToSection(id) {
  showSite();
  closeAllMegaMenus();
  closeCart();
  closeAccount();
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, 50);
}

function goShop(category, subcategory) {
  document.getElementById("view-site").style.display = "none";
  document.getElementById("view-shop").style.display = "block";
  document.getElementById("view-admin").classList.remove("active");
  document.getElementById("view-checkout").classList.remove("active");
  document.getElementById("view-success").classList.remove("active");
  closeAllMegaMenus();
  closeCart();
  closeAccount();
  shopFilters.category = category && category !== "All" ? category : null;
  shopFilters.subcategory = subcategory || null;
  shopFilters.sizes = [];
  shopFilters.page = 1;
  initShopUI();
  toggleShopFilters(false);
  updateShopHeading();
  window.scrollTo(0, 0);
  initPriceFilterBounds();
  renderShopGrid();
}

/* ---------- shop filters ---------- */
const SHOP_PAGE_SIZE = 9;
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "OS", "Free Size"];
const CATEGORY_ORDER = ["Tops", "Bottoms", "Headwear", "Accessories"];

let shopFilters = {
  inStockOnly: false,
  minPrice: 0,
  maxPrice: null,
  sort: "date-new",
  category: null,
  subcategory: null,
  sizes: [],
  page: 1,
};
let maxCatalogPrice = 100000;

function initPriceFilterBounds() {
  maxCatalogPrice = Math.max(...catalog.map((p) => p.price), 1000);
  const minRange = document.getElementById("priceMinRange");
  const maxRange = document.getElementById("priceMaxRange");
  minRange.max = maxCatalogPrice;
  maxRange.max = maxCatalogPrice;
  minRange.value = 0;
  maxRange.value = maxCatalogPrice;
  document.getElementById("priceMinNum").value = 0;
  document.getElementById("priceMaxNum").value = maxCatalogPrice;
  document.getElementById("priceHint").textContent =
    "The highest price is " + formatNGN(maxCatalogPrice);
  shopFilters.minPrice = 0;
  shopFilters.maxPrice = maxCatalogPrice;
  updatePriceFill();
}

function updatePriceFill() {
  const min = parseFloat(document.getElementById("priceMinRange").value);
  const max = parseFloat(document.getElementById("priceMaxRange").value);
  const pctMin = (min / maxCatalogPrice) * 100;
  const pctMax = (max / maxCatalogPrice) * 100;
  const fill = document.getElementById("priceFill");
  fill.style.left = pctMin + "%";
  fill.style.width = Math.max(0, pctMax - pctMin) + "%";
}

/* Any filter change goes back to page 1 */
function shopChanged() {
  shopFilters.page = 1;
  renderShopGrid();
}

function onPriceRangeInput() {
  let minV = parseFloat(document.getElementById("priceMinRange").value);
  let maxV = parseFloat(document.getElementById("priceMaxRange").value);
  if (minV > maxV) {
    const t = minV;
    minV = maxV;
    maxV = t;
  }
  document.getElementById("priceMinNum").value = minV;
  document.getElementById("priceMaxNum").value = maxV;
  shopFilters.minPrice = minV;
  shopFilters.maxPrice = maxV;
  updatePriceFill();
  shopChanged();
}

function onPriceNumInput() {
  let minV = parseFloat(document.getElementById("priceMinNum").value) || 0;
  let maxV = parseFloat(document.getElementById("priceMaxNum").value) || maxCatalogPrice;
  document.getElementById("priceMinRange").value = minV;
  document.getElementById("priceMaxRange").value = maxV;
  shopFilters.minPrice = minV;
  shopFilters.maxPrice = maxV;
  updatePriceFill();
  shopChanged();
}

function setStockFilterUI(on) {
  const btn = document.getElementById("stockToggle");
  btn.classList.toggle("on", on);
  btn.setAttribute("aria-checked", String(on));
}

function toggleStockFilter() {
  const on = !document.getElementById("stockToggle").classList.contains("on");
  setStockFilterUI(on);
  shopFilters.inStockOnly = on;
  shopChanged();
}

function onSortChange() {
  shopFilters.sort = document.getElementById("sortSelect").value;
  shopChanged();
}

function toggleFilterGroup(btn) {
  btn.closest(".filter-group").classList.toggle("collapsed");
}

/* Mobile: filters live behind a button instead of a long always-open panel */
function toggleShopFilters(force) {
  const panel = document.getElementById("shopFilters");
  const btn = document.getElementById("shopFilterBtn");
  if (!panel || !btn) return;
  const open = typeof force === "boolean" ? force : !panel.classList.contains("open");
  panel.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
}

function sizesOf(p) {
  return Array.isArray(p.sizes) && p.sizes.length ? p.sizes : SIZES;
}

function shopPriceActive() {
  return (
    shopFilters.maxPrice != null &&
    (shopFilters.minPrice > 0 || shopFilters.maxPrice < maxCatalogPrice)
  );
}

/* Does a product pass every active filter? `skip` leaves one facet out, so that facet's
   own counts show what you would get by changing it (category tree, size chips). */
function passesShopFilters(p, skip) {
  if (!p.visible) return false;
  if (skip !== "stock" && shopFilters.inStockOnly && p.inStock === false) return false;
  if (
    skip !== "price" &&
    shopFilters.maxPrice != null &&
    (p.price < shopFilters.minPrice || p.price > shopFilters.maxPrice)
  )
    return false;
  if (skip !== "category") {
    if (shopFilters.category && p.category !== shopFilters.category) return false;
    if (shopFilters.subcategory && p.subcategory !== shopFilters.subcategory) return false;
  }
  if (skip !== "size" && shopFilters.sizes.length) {
    const have = sizesOf(p);
    if (!shopFilters.sizes.some((s) => have.includes(s))) return false;
  }
  return true;
}

function compactNGN(n) {
  return "₦" + Math.round(Number(n) || 0).toLocaleString("en-US");
}

function updateShopHeading() {
  const { category, subcategory } = shopFilters;
  document.getElementById("shopTitle").textContent = subcategory || category || "All Products";
  const tail = document.getElementById("crumbTail");
  let html = "";
  if (category) {
    html +=
      `<span aria-hidden="true">›</span> ` +
      (subcategory
        ? `<button type="button" class="crumb-btn" data-cat="${escapeHtml(category)}">${escapeHtml(category)}</button> <span aria-hidden="true">›</span> <span aria-current="page">${escapeHtml(subcategory)}</span>`
        : `<span aria-current="page">${escapeHtml(category)}</span>`);
  }
  tail.innerHTML = html;
}

function setShopCategory(cat, sub) {
  shopFilters.category = cat || null;
  shopFilters.subcategory = cat && sub ? sub : null;
  updateShopHeading();
  shopChanged();
}

function toggleShopSize(size) {
  const i = shopFilters.sizes.indexOf(size);
  if (i >= 0) shopFilters.sizes.splice(i, 1);
  else shopFilters.sizes.push(size);
  shopChanged();
}

function removeShopFilter(kind, value) {
  if (kind === "category") {
    shopFilters.category = null;
    shopFilters.subcategory = null;
  } else if (kind === "subcategory") {
    shopFilters.subcategory = null;
  } else if (kind === "size") {
    shopFilters.sizes = shopFilters.sizes.filter((s) => s !== value);
  } else if (kind === "price") {
    initPriceFilterBounds();
  } else if (kind === "stock") {
    shopFilters.inStockOnly = false;
    setStockFilterUI(false);
  } else if (kind === "all") {
    shopFilters.category = null;
    shopFilters.subcategory = null;
    shopFilters.sizes = [];
    shopFilters.inStockOnly = false;
    setStockFilterUI(false);
    initPriceFilterBounds();
  }
  updateShopHeading();
  shopChanged();
}

function goToShopPage(n) {
  shopFilters.page = n;
  renderShopGrid();
  const top = document.querySelector(".shop-main");
  if (top)
    window.scrollTo({
      top: top.getBoundingClientRect().top + window.scrollY - 96,
      behavior: "smooth",
    });
}

/* One set of delegated listeners, attached the first time the shop opens */
let shopUiReady = false;
function initShopUI() {
  if (shopUiReady) return;
  shopUiReady = true;
  const on = (id, sel, fn) =>
    document.getElementById(id).addEventListener("click", (e) => {
      const el = e.target.closest(sel);
      if (el && !el.disabled) fn(el);
    });
  on("categoryTree", ".cat-row", (b) => setShopCategory(b.dataset.cat, b.dataset.sub));
  on("sizeChips", ".size-chip", (b) => toggleShopSize(b.dataset.size));
  on("activeFilters", "[data-kind]", (b) => removeShopFilter(b.dataset.kind, b.dataset.value));
  on("shopPager", "[data-page]", (b) => goToShopPage(parseInt(b.dataset.page, 10)));
  on("crumbTail", "[data-cat]", (b) => setShopCategory(b.dataset.cat, null));
}

function renderCategoryTree() {
  const pool = catalog.filter((p) => passesShopFilters(p, "category"));
  const visible = catalog.filter((p) => p.visible);
  const names = [...new Set(visible.map((p) => p.category).filter(Boolean))].sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  const row = (label, count, cat, sub, active, depth) =>
    `<button type="button" class="cat-row${depth ? " sub" : ""}${active ? " active" : ""}" data-cat="${escapeHtml(cat || "")}" data-sub="${escapeHtml(sub || "")}" aria-pressed="${active}"${count === 0 && !active ? " disabled" : ""}><span>${escapeHtml(label)}</span><span class="cat-count">${count}</span></button>`;

  let html = row("All products", pool.length, "", "", !shopFilters.category, 0);
  names.forEach((cat) => {
    const inCat = pool.filter((p) => p.category === cat);
    html += row(cat, inCat.length, cat, "", shopFilters.category === cat && !shopFilters.subcategory, 0);
    if (shopFilters.category === cat) {
      const subs = [
        ...new Set(visible.filter((p) => p.category === cat).map((p) => p.subcategory).filter(Boolean)),
      ];
      subs.forEach((sub) => {
        const n = inCat.filter((p) => p.subcategory === sub).length;
        html += row(sub, n, cat, sub, shopFilters.subcategory === sub, 1);
      });
    }
  });
  document.getElementById("categoryTree").innerHTML = html;
}

function renderSizeChips() {
  const pool = catalog.filter((p) => passesShopFilters(p, "size"));
  const all = new Set();
  catalog.filter((p) => p.visible).forEach((p) => sizesOf(p).forEach((s) => all.add(s)));
  const sizes = [...all].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  document.getElementById("sizeChips").innerHTML = sizes
    .map((s) => {
      const on = shopFilters.sizes.includes(s);
      const n = pool.filter((p) => sizesOf(p).includes(s)).length;
      return `<button type="button" class="size-chip${on ? " on" : ""}" data-size="${escapeHtml(s)}" aria-pressed="${on}"${n === 0 && !on ? " disabled" : ""}>${escapeHtml(s)}<em>${n}</em></button>`;
    })
    .join("");
}

/* Returns how many filters are active (also drives the mobile Filters badge) */
function renderActiveFilters() {
  const chips = [];
  if (shopFilters.category) chips.push({ kind: "category", label: shopFilters.category });
  if (shopFilters.subcategory) chips.push({ kind: "subcategory", label: shopFilters.subcategory });
  shopFilters.sizes.forEach((s) => chips.push({ kind: "size", value: s, label: "Size " + s }));
  if (shopPriceActive())
    chips.push({
      kind: "price",
      label: compactNGN(shopFilters.minPrice) + " – " + compactNGN(shopFilters.maxPrice),
    });
  if (shopFilters.inStockOnly) chips.push({ kind: "stock", label: "In stock" });

  const wrap = document.getElementById("activeFilters");
  wrap.hidden = chips.length === 0;
  wrap.innerHTML = chips.length
    ? chips
        .map(
          (c) =>
            `<button type="button" class="f-chip" data-kind="${c.kind}" data-value="${escapeHtml(c.value || "")}" aria-label="Remove filter: ${escapeHtml(c.label)}">${escapeHtml(c.label)}<span aria-hidden="true">✕</span></button>`
        )
        .join("") + `<button type="button" class="f-clear" data-kind="all">Clear all</button>`
    : "";

  const badge = document.getElementById("filterBadge");
  badge.hidden = chips.length === 0;
  badge.textContent = chips.length;
  return chips.length;
}

function pageWindow(cur, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, cur - 1, cur, cur + 1]);
  const pages = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  pages.forEach((n, i) => {
    if (i && n - pages[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

function renderPager(totalPages) {
  const nav = document.getElementById("shopPager");
  if (totalPages <= 1) {
    nav.hidden = true;
    nav.innerHTML = "";
    return;
  }
  const cur = shopFilters.page;
  const btn = (label, page, extra, disabled, aria) =>
    `<button type="button" class="pg${extra || ""}" data-page="${page}"${disabled ? " disabled" : ""}${aria || ""}>${label}</button>`;
  nav.innerHTML =
    btn("Previous", cur - 1, " pg-nav", cur === 1) +
    pageWindow(cur, totalPages)
      .map((n) =>
        n === "…"
          ? `<span class="pg-gap" aria-hidden="true">…</span>`
          : btn(n, n, n === cur ? " on" : "", false, ` aria-label="Page ${n}"${n === cur ? ' aria-current="page"' : ""}`)
      )
      .join("") +
    btn("Next", cur + 1, " pg-nav", cur === totalPages);
  nav.hidden = false;
}

function renderShopGrid() {
  let items = catalog.filter((p) => passesShopFilters(p));

  switch (shopFilters.sort) {
    case "price-asc":
      items = items.slice().sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      items = items.slice().sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      items = items.slice().sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      items = items.slice().reverse();
  }

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / SHOP_PAGE_SIZE));
  shopFilters.page = Math.min(Math.max(1, shopFilters.page), totalPages);
  const start = (shopFilters.page - 1) * SHOP_PAGE_SIZE;
  const pageItems = items.slice(start, start + SHOP_PAGE_SIZE);

  const grid = document.getElementById("shopGrid");
  let cardsHtml = pageItems
    .map((p) => {
      const src = productImageSrc(p.image);
      const media = src
        ? `<img src="${src}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">`
        : `<span class="ph-label">Coming Soon</span>`;
      const onSale = p.compareAt && p.compareAt > p.price;
      const badges =
        (onSale ? `<span class="badge sale">Sale</span>` : "") +
        (p.tag ? `<span class="badge">${escapeHtml(p.tag)}</span>` : "");
      return `
    <article class="shop-card" data-product="${escapeHtml(p.id)}" onclick="openModal('${p.id}')"
         onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openModal('${p.id}');}"
         role="button" tabindex="0" aria-label="View ${escapeHtml(p.name)}">
      <div class="sc-img${src ? "" : " ph"}">
        ${media}
        ${badges ? `<div class="sc-badges">${badges}</div>` : ""}
      </div>
      <div class="sc-meta">
        <div class="sc-name">${escapeHtml(p.name)}</div>
        <div class="sc-price">${priceLine(p)}</div>
        ${p.shade ? `<div class="sc-colors">${escapeHtml(p.shade)}</div>` : ""}
        ${
          Array.isArray(p.sizes) && p.sizes.length
            ? `<div class="sc-colors">${escapeHtml(p.sizes.join(" / "))}</div>`
            : ""
        }
      </div>
    </article>`;
    })
    .join("");

  const filterCount = renderActiveFilters();
  renderCategoryTree();
  renderSizeChips();
  renderPager(totalPages);

  if (!total) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No pieces match these filters yet — try widening your search, or check back soon.${
      filterCount
        ? ` <button type="button" class="btn-ghost" onclick="removeShopFilter('all')">Clear filters</button>`
        : ""
    }</div>`;
  } else {
    if (!filterCount && total < 6) {
      for (let i = 0; i < 6 - total; i++) {
        cardsHtml += `<div class="shop-card"><div class="sc-img ph"><span class="ph-label">Coming Soon</span></div><div class="sc-name" style="color:var(--fg-dim);">New Drop</div></div>`;
      }
    }
    grid.innerHTML = cardsHtml;
  }

  const all = catalog.filter((p) => p.visible).length;
  document.getElementById("shopCount").innerHTML = total
    ? `Showing <b>${start + 1}–${start + pageItems.length}</b> of <b>${total}</b> ${total === 1 ? "product" : "products"}${
        total < all ? ` <span class="dim">· ${all} in total</span>` : ""
      }`
    : "0 products";
}

/* ---------- FAQ ---------- */
function toggleFaq(btn) {
  const item = btn.closest(".faq-item");
  const willOpen = !item.classList.contains("open");
  item.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(willOpen));
}

/* ---------- Frequency (original discovery — replaces AI stylist) ---------- */
const FREQUENCIES = {
  riot: {
    code: "01 · RIOT",
    title: "Riot frequency",
    line: "You don't enter quiet. FVCK LOVE black is the volume you already run at.",
    productId: "p2",
  },
  clean: {
    code: "02 · CLEAN",
    title: "Clean frequency",
    line: "High contrast, zero noise. WE THE FRIENDZ white holds the line.",
    productId: "p19",
  },
  signal: {
    code: "03 · SIGNAL",
    title: "Signal frequency",
    line: "The lip graphic that started the broadcast. Go Izi Baby — white base, pink optional.",
    productId: "p3",
  },
  static: {
    code: "04 · STATIC",
    title: "Static frequency",
    line: "NEED 4 STEEZE — maximum steeze, limited patience.",
    productId: "p11",
  },
};

function openFrequency() {
  resetFrequency();
  document.getElementById("freqOverlay").classList.add("open");
  document.getElementById("freqClose").focus();
}

function closeFrequency() {
  document.getElementById("freqOverlay").classList.remove("open");
}

function resetFrequency() {
  freqMatchId = null;
  document.getElementById("freqPick").hidden = false;
  document.getElementById("freqResult").hidden = true;
  document.querySelectorAll(".freq-tile").forEach((t) => t.classList.remove("active"));
}

function pickFrequency(key) {
  const freq = FREQUENCIES[key];
  if (!freq) return;
  const product =
    catalog.find((p) => p.id === freq.productId && p.visible) ||
    catalog.find((p) => p.id === freq.productId);
  if (!product) {
    showToast("That drop isn't live right now.", true);
    return;
  }

  freqMatchId = product.id;
  document.querySelectorAll(".freq-tile").forEach((t) => {
    t.classList.toggle("active", t.dataset.freq === key);
  });

  document.getElementById("freqPick").hidden = true;
  document.getElementById("freqResult").hidden = false;
  document.getElementById("freqResultCode").textContent = freq.code;
  document.getElementById("freqResultTitle").textContent = freq.title;
  document.getElementById("freqResultLine").textContent = freq.line;

  document.getElementById("freqMatchCard").innerHTML = `
    <button type="button" class="freq-product" onclick="closeFrequency(); openModal('${product.id}');">
      <div class="fp-img"><img src="${productImageSrc(product.image)}" alt="${escapeHtml(product.name)}"></div>
      <div class="fp-body">
        <div class="fp-cat">${escapeHtml(product.category)}${
          product.subcategory ? " · " + escapeHtml(product.subcategory) : ""
        }</div>
        <div class="fp-name">${escapeHtml(product.name)}</div>
        <div class="fp-price">${priceLine(product)}</div>
        <div class="fp-hint">Tap for details</div>
      </div>
    </button>`;

  const addBtn = document.getElementById("freqAddBtn");
  if (product.inStock === false) {
    addBtn.disabled = true;
    addBtn.textContent = "Out of Stock";
  } else {
    addBtn.disabled = false;
    addBtn.textContent = "Add to Bag →";
  }
}

function addFrequencyToBag() {
  if (!freqMatchId) return;
  const p = catalog.find((x) => x.id === freqMatchId);
  if (!p || p.inStock === false) return;
  addToCart(p.id, "M", 1);
  closeFrequency();
  openCart();
  showToast("Frequency locked — in bag");
}

/* ---------- manifesto bg ---------- */
function setManifestoBackground() {
  // Craizi girl from merch — full photo, no heavy black fill
  const manifestoUrl = "assets/hero-craizi-girl.jpg";
  document.documentElement.style.setProperty(
    "--manifesto-bg",
    `url("${manifestoUrl}")`
  );
  const photoEl = document.querySelector("#manifesto .manifesto-photo");
  if (photoEl) {
    photoEl.style.backgroundImage = `url("${manifestoUrl}")`;
  }

  const heroImg = document.querySelector("#hero .bgimg img");
  if (heroImg && heroImg.src) {
    document.documentElement.style.setProperty(
      "--shop-hero-bg",
      `url("${heroImg.src}")`
    );
  } else {
    document.documentElement.style.setProperty(
      "--shop-hero-bg",
      `url("assets/hero.jpg")`
    );
  }
}

/* ---------- boot ---------- */
loadAll();

/* Deep links from the static SEO pages (/product/…, /shop/…): ?product=ID or ?shop=Tops&sub=Tees.
   A shopper arriving from Google skips the onboarding film and lands straight in the shop. */
function readDeepLink() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("product")) return { product: q.get("product") };
    if (q.has("shop")) return { shop: q.get("shop"), sub: q.get("sub") };
  } catch (e) {}
  return null;
}

function skipIntroForDeepLink() {
  const loader = document.getElementById("view-loader");
  if (loader) {
    loader.classList.add("hidden");
    loader.setAttribute("aria-hidden", "true");
  }
  const intro = document.getElementById("view-intro");
  if (intro) {
    intro.classList.add("hidden");
    intro.setAttribute("aria-hidden", "true");
  }
  releaseIntroFilm();
  document.body.classList.remove("lock-scroll");
  document.querySelectorAll(".hero-reveal").forEach((el) => el.classList.add("in"));
}

const deepLink = readDeepLink();
if (deepLink) {
  skipIntroForDeepLink();
  // product-viewer.js loads after this file, so wait until every script is in
  window.addEventListener("DOMContentLoaded", () => {
    const hasProduct = !!deepLink.product && catalog.some((p) => p.id === deepLink.product);
    const cat = deepLink.shop && deepLink.shop !== "All" ? deepLink.shop : null;
    goShop(hasProduct || !cat ? "All" : cat, hasProduct ? null : deepLink.sub || null);
    if (hasProduct) openModal(deepLink.product);
  });
} else {
  runBootSequence();
}
