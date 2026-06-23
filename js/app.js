/* =========================================================
   VPEX ENTERPRISE — app.js
   Shared config, Google Sheets sync, and UI helpers used by
   every page. Edit the CONFIG block below to connect your
   own Google Sheet and contact details.
   ========================================================= */

const CONFIG = {
  BUSINESS_NAME: "VPEX ENTERPRISE",
  TAGLINE: "Electronics You Can Trust",
  ADDRESS_LABEL: "JK HUB, 1st Floor, Shop A9, OTC, Nairobi",

  // Contact
  WHATSAPP_NUMBER: "254718755990", // digits only, country code, no +
  PHONE_NUMBER: "+254718755990",

  // Google Maps — uses the exact query provided for this build.
  // Double-check this resolves to the correct shop pin before launch.
  MAPS_URL: "https://www.google.com/maps/search/?api=1&query=PR8J+HJ9,+Yatta+Rd,+Nairobi",

  // Payments
  PAYBILL: "247247",
  ACCOUNT_NUMBER: "755990",

  // ---- Google Sheets as the database ----
  // 1. Create a Google Sheet with a "Products" tab and a "Categories" tab.
  // 2. File > Share > Publish to web > pick each tab > CSV > Publish.
  // 3. Paste the two CSV links below.
  // Leave blank to run on the built-in sample catalogue (handy for previewing the design).
  PRODUCTS_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSxSjd9okLa93aVpBiZ-dHfc1lNSo_PYH4gT-tJd7XkhU40vQ8LSf8FBF8lshADQZmgKg57W4lVXKCE/pub?gid=0&single=true&output=csv",
  CATEGORIES_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSxSjd9okLa93aVpBiZ-dHfc1lNSo_PYH4gT-tJd7XkhU40vQ8LSf8FBF8lshADQZmgKg57W4lVXKCE/pub?gid=1290210347&single=true&output=csv",

  // Optional admin write-backend (Google Apps Script). See /apps-script/Code.gs
  APPS_SCRIPT_URL: "",

  // Basic gate for /admin.html — change this before launch. This is a light
  // deterrent only, not real security (see README "Admin security note").
  ADMIN_PASSWORD: "YourStrongPassword",

  // Cache Sheet data locally so repeat visits on slow Kenyan mobile data are instant
  CACHE_MINUTES: 10,
};

/* ---------------------------------------------------------
   Sample / fallback catalogue
   Shown automatically whenever PRODUCTS_CSV_URL is empty or
   unreachable, so the site is never blank.
   --------------------------------------------------------- */
const SAMPLE_CATEGORIES = [
  { name: "Accessories", icon: "🔌" },
  { name: "Power Banks", icon: "🔋" },
  { name: "Chargers", icon: "⚡" },
  { name: "Headphones", icon: "🎧" },
  { name: "Watches", icon: "⌚" },
  { name: "Networking Equipment", icon: "📡" },
  { name: "Home Electronics", icon: "🏠" },
  { name: "Others", icon: "🧰" },
];

const SAMPLE_PRODUCTS = [
  { id: "1", name: "20000mAh Fast Charge Power Bank", category: "Power Banks", price: 2200, description: "Slim 20000mAh power bank with dual USB output and fast charging input. Great for all-day phone and tablet use, retail and bulk orders welcome.", image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80", stock: "In Stock", featured: "TRUE" },
  { id: "2", name: "20W PD Fast Charger (Type-C)", category: "Chargers", price: 650, description: "Compact 20W USB-C power delivery wall charger. Charges modern phones up to 50% in 30 minutes. Wholesale cartons available.", image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80", stock: "In Stock", featured: "TRUE" },
  { id: "3", name: "Wireless Bluetooth Headphones", category: "Headphones", price: 1800, description: "Over-ear Bluetooth 5.0 headphones with deep bass, 20-hour battery life and a built-in mic for calls.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80", stock: "In Stock", featured: "TRUE" },
  { id: "4", name: "Smart Watch Pro (Calls + Health)", category: "Watches", price: 2800, description: "Bluetooth calling smart watch with heart-rate, step counter and notification mirroring. Works with Android and iPhone.", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80", stock: "In Stock", featured: "TRUE" },
  { id: "5", name: "4-Port Gigabit Network Switch", category: "Networking Equipment", price: 1500, description: "Unmanaged 4-port gigabit switch for home and office networks. Plug and play, no configuration needed.", image: "https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=800&q=80", stock: "In Stock", featured: "FALSE" },
  { id: "6", name: "Dual USB Car Charger", category: "Accessories", price: 350, description: "Compact dual-port car charger, 2.4A fast charging for two devices at once.", image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&q=80", stock: "In Stock", featured: "FALSE" },
  { id: "7", name: "Wi-Fi Range Extender", category: "Networking Equipment", price: 2400, description: "Boosts your home Wi-Fi signal to dead zones. Easy setup via mobile app, supports up to 300Mbps.", image: "https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=800&q=80", stock: "Out of Stock", featured: "FALSE" },
  { id: "8", name: "LED Smart Bulb (Wi-Fi, Multicolor)", category: "Home Electronics", price: 950, description: "App-controlled smart bulb with millions of colours, works with voice assistants. Screw-fit E27 base.", image: "https://images.unsplash.com/photo-1565374395542-0e88809ce39e?w=800&q=80", stock: "In Stock", featured: "TRUE" },
];

/* ---------------------------------------------------------
   CSV parsing (handles quoted commas) + small cache layer
   --------------------------------------------------------- */
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (inQuotes) {
      if (c === '"' && next === '"') { field += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { field += c; }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (field !== "" || row.length) { row.push(field); rows.push(row); row = []; field = ""; }
        if (c === "\r" && next === "\n") i++;
      } else field += c;
    }
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }

  if (!rows.length) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => {
      const obj = {};
      headers.forEach((h, idx) => (obj[h] = (r[idx] || "").trim()));
      return obj;
    });
}

function normalizeProduct(row, idx) {
  return {
    id: row.id || String(idx + 1),
    name: row["product name"] || row.name || "Unnamed product",
    category: row.category || "Others",
    price: Number(String(row.price || 0).replace(/[^0-9.]/g, "")) || 0,
    description: row.description || "",
    image: row["image url"] || row.image || "",
    stock: row["stock status"] || row.stock || "In Stock",
    featured: (row.featured || "").toString().toUpperCase() === "TRUE",
  };
}

function normalizeCategory(row) {
  return { name: row.name || row.category || "Others", icon: row.icon || "🔧" };
}

function cacheGet(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CONFIG.CACHE_MINUTES * 60 * 1000) return null;
    return data;
  } catch { return null; }
}
function cacheSet(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() })); } catch {}
}

async function fetchCSV(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Sheet fetch failed: " + res.status);
  return parseCSV(await res.text());
}

/** Loads products from the published Google Sheet CSV, with cache + sample fallback. */
async function getProducts({ force = false } = {}) {
  if (!force) {
    const cached = cacheGet("vpex_products");
    if (cached) return cached;
  }
  if (!CONFIG.PRODUCTS_CSV_URL) {
    cacheSet("vpex_products", SAMPLE_PRODUCTS);
    return SAMPLE_PRODUCTS;
  }
  try {
    const rows = await fetchCSV(CONFIG.PRODUCTS_CSV_URL);
    const products = rows.map(normalizeProduct);
    if (!products.length) throw new Error("Empty sheet");
    cacheSet("vpex_products", products);
    return products;
  } catch (err) {
    console.warn("Falling back to sample products:", err.message);
    return SAMPLE_PRODUCTS;
  }
}

/** Loads categories from the Sheet if configured, otherwise derives them from products. */
async function getCategories(products) {
  const cached = !CONFIG.CATEGORIES_CSV_URL ? null : cacheGet("vpex_categories");
  if (cached) return cached;

  if (CONFIG.CATEGORIES_CSV_URL) {
    try {
      const rows = await fetchCSV(CONFIG.CATEGORIES_CSV_URL);
      const cats = rows.map(normalizeCategory);
      if (cats.length) { cacheSet("vpex_categories", cats); return cats; }
    } catch (err) {
      console.warn("Falling back to sample categories:", err.message);
    }
  }
  if (products && products.length) {
    const seen = new Map();
    products.forEach((p) => {
      if (!seen.has(p.category)) {
        const match = SAMPLE_CATEGORIES.find((c) => c.name === p.category);
        seen.set(p.category, { name: p.category, icon: match ? match.icon : "🔧" });
      }
    });
    return Array.from(seen.values());
  }
  return SAMPLE_CATEGORIES;
}

function clearCache() {
  localStorage.removeItem("vpex_products");
  localStorage.removeItem("vpex_categories");
}

/* ---------------------------------------------------------
   Small helpers
   --------------------------------------------------------- */
function formatPrice(n) {
  return "KSh " + Number(n || 0).toLocaleString("en-KE");
}
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function waLink(productName) {
  const msg = `Hello ${CONFIG.BUSINESS_NAME}, I want to order: ${productName}`;
  return `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
function trackClick(type, productName) {
  try {
    const key = "vpex_clicks";
    const log = JSON.parse(localStorage.getItem(key) || "[]");
    log.push({ type, product: productName || null, ts: Date.now() });
    localStorage.setItem(key, JSON.stringify(log.slice(-500)));
  } catch {}
  if (CONFIG.APPS_SCRIPT_URL) {
    fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "trackClick", type, product: productName || null }),
    }).catch(() => {});
  }
}

/* ---------------------------------------------------------
   Shared UI: header / nav / floating WhatsApp / footer
   --------------------------------------------------------- */
function renderChrome(active) {
  const navHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand">
          <span class="brand-mark">V</span>
          <span class="brand-text">VPEX <strong>ENTERPRISE</strong></span>
        </a>
        <nav class="main-nav" id="main-nav">
          <a href="index.html" class="${active === "home" ? "active" : ""}">Home</a>
          <a href="shop.html" class="${active === "shop" ? "active" : ""}">Shop</a>
          <a href="categories.html" class="${active === "categories" ? "active" : ""}">Categories</a>
          <a href="${CONFIG.MAPS_URL}" target="_blank" rel="noopener">Visit Us</a>
          <a class="nav-cta" href="${waLink("a product")}" target="_blank" rel="noopener" onclick="trackClick('whatsapp_nav')">WhatsApp Us</a>
        </nav>
        <button class="nav-toggle" id="nav-toggle" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>`;

  const footerHTML = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <div class="brand footer-brand"><span class="brand-mark">V</span><span class="brand-text">VPEX <strong>ENTERPRISE</strong></span></div>
          <p class="muted">Retail &amp; wholesale electronics — accessories, power banks, chargers, headphones, smart watches, networking gear and home electronics.</p>
        </div>
        <div>
          <h4>Visit the shop</h4>
          <p class="muted">${CONFIG.ADDRESS_LABEL}</p>
          <a class="footer-link" href="${CONFIG.MAPS_URL}" target="_blank" rel="noopener">📍 Get directions</a>
        </div>
        <div>
          <h4>Talk to us</h4>
          <a class="footer-link" href="${waLink('a product')}" target="_blank" rel="noopener" onclick="trackClick('whatsapp_footer')">💬 WhatsApp Order</a>
          <a class="footer-link" href="tel:${CONFIG.PHONE_NUMBER}">📞 Call ${CONFIG.PHONE_NUMBER}</a>
        </div>
        <div>
          <h4>Pay via M-Pesa</h4>
          <p class="muted">Paybill <strong>${CONFIG.PAYBILL}</strong><br/>Account <strong>${CONFIG.ACCOUNT_NUMBER}</strong></p>
          <p class="muted">🚚 Same-day delivery countrywide</p>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Date().getFullYear()} ${CONFIG.BUSINESS_NAME}. All rights reserved.</span>
        <a href="admin.html">Admin</a>
      </div>
    </footer>
    <a class="wa-float" href="${waLink('a product')}" target="_blank" rel="noopener" aria-label="Order on WhatsApp" onclick="trackClick('whatsapp_float')">
      <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor"><path d="M16 0C7.2 0 0 7.2 0 16c0 2.8.7 5.5 2.1 7.9L0 32l8.3-2.2C10.6 31 13.3 31.7 16 31.7c8.8 0 16-7.2 16-16S24.8 0 16 0zm0 29.2c-2.4 0-4.7-.6-6.8-1.8l-.5-.3-4.9 1.3 1.3-4.8-.3-.5C3.3 21.1 2.5 18.6 2.5 16 2.5 8.6 8.6 2.5 16 2.5S29.5 8.6 29.5 16 23.4 29.2 16 29.2zm7.6-9.1c-.4-.2-2.4-1.2-2.8-1.3-.4-.1-.6-.2-.9.2s-1 1.3-1.2 1.5c-.2.2-.4.3-.8.1-.4-.2-1.7-.6-3.2-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2.1-.5 0-.7-.1-.2-.9-2.2-1.3-3-.3-.8-.7-.7-.9-.7h-.8c-.2 0-.6.1-.9.5-.3.4-1.2 1.2-1.2 2.8s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.1.8.3 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.5.2-1.7-.1-.1-.3-.2-.7-.4z"/></svg>
    </a>`;

  const navRoot = document.getElementById("nav-root");
  const footRoot = document.getElementById("footer-root");
  if (navRoot) navRoot.innerHTML = navHTML;
  if (footRoot) footRoot.innerHTML = footerHTML;

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (toggle && nav) toggle.addEventListener("click", () => nav.classList.toggle("open"));
}

/* ---------------------------------------------------------
   Product card + grid rendering (shared by Home + Shop)
   --------------------------------------------------------- */
function productCard(p) {
  const img = p.image ? escapeHTML(p.image.split(",")[0].trim()) : "";
  const stockBadge = /out/i.test(p.stock)
    ? `<span class="badge badge-out">Out of stock</span>`
    : `<span class="badge badge-in">In stock</span>`;
  return `
    <article class="product-card">
      <a href="product.html?id=${encodeURIComponent(p.id)}" class="product-media">
        ${img ? `<img src="${img}" alt="${escapeHTML(p.name)}" loading="lazy" />` : `<div class="product-media-fallback">${escapeHTML(p.category)}</div>`}
        ${stockBadge}
      </a>
      <div class="product-body">
        <span class="product-cat">${escapeHTML(p.category)}</span>
        <a href="product.html?id=${encodeURIComponent(p.id)}" class="product-name">${escapeHTML(p.name)}</a>
        <div class="product-bottom">
          <span class="price-tag">${formatPrice(p.price)}</span>
          <a class="btn-wa-sm" href="${waLink(p.name)}" target="_blank" rel="noopener" onclick="trackClick('whatsapp_product', '${escapeHTML(p.name).replace(/'/g, "\\'")}')">
            WhatsApp
          </a>
        </div>
      </div>
    </article>`;
}

function renderGrid(container, products) {
  if (!products.length) {
    container.innerHTML = `<div class="empty-state">
      <p>No products match yet.</p>
      <span class="muted">Try a different category or search term.</span>
    </div>`;
    return;
  }
  container.innerHTML = products.map(productCard).join("");
}