/* =========================================================
   VPEX ENTERPRISE — admin.js
   Powers /admin.html. Read-only preview always works. Add /
   edit / delete requires APPS_SCRIPT_URL to be configured
   (see /apps-script/Code.gs and the README).
   ========================================================= */

renderChrome("admin");

const loginView = document.getElementById("login-view");
const dashView = document.getElementById("dashboard-view");

function showDashboard() {
  loginView.style.display = "none";
  dashView.style.display = "block";
  document.getElementById("cache-minutes-label").textContent = CONFIG.CACHE_MINUTES;
  initDashboard();
}

if (localStorage.getItem("vpex_admin") === "true") showDashboard();

document.getElementById("login-btn").addEventListener("click", doLogin);
document.getElementById("login-password").addEventListener("keydown", (e) => { if (e.key === "Enter") doLogin(); });

function doLogin() {
  const val = document.getElementById("login-password").value;
  if (val === CONFIG.ADMIN_PASSWORD) {
    localStorage.setItem("vpex_admin", "true");
    showDashboard();
  } else {
    document.getElementById("login-error").style.display = "block";
  }
}

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("vpex_admin");
  location.reload();
});

/* ---------------- tabs ---------------- */
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".tab-panel").forEach((p) => (p.style.display = "none"));
    document.getElementById("tab-" + btn.dataset.tab).style.display = "block";
  });
});

/* ---------------- Apps Script helper ---------------- */
function hasBackend() { return !!CONFIG.APPS_SCRIPT_URL; }

async function callBackend(payload) {
  if (!hasBackend()) throw new Error("no-backend");
  const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...payload, token: CONFIG.ADMIN_PASSWORD }),
  });
  return res.json();
}

/* ---------------- dashboard init ---------------- */
async function initDashboard() {
  document.getElementById("apps-script-warning").style.display = hasBackend() ? "none" : "block";
  document.getElementById("connection-status").innerHTML = hasBackend()
    ? `<p>✅ Connected to Apps Script backend.<br/><span class="muted">${escapeHTML(CONFIG.APPS_SCRIPT_URL)}</span></p>`
    : `<p>⚠ No Apps Script backend configured. Reads from the Sheet work; writes from this dashboard are disabled. <br/><span class="muted">Edit <code>APPS_SCRIPT_URL</code> in js/app.js to enable add/edit/delete from here.</span></p>`;

  await loadProductList();
  await loadCategoryList();
  loadAnalytics();
}

async function loadProductList() {
  const products = await getProducts({ force: true });
  const list = document.getElementById("admin-product-list");
  if (!products.length) { list.innerHTML = `<p class="muted">No products yet.</p>`; return; }
  list.innerHTML = products.map((p) => `
    <div class="admin-row">
      <div>
        <strong style="font-size:14px">${escapeHTML(p.name)}</strong><br/>
        <span class="muted" style="font-size:12.5px">${escapeHTML(p.category)} · ${formatPrice(p.price)} · ${escapeHTML(p.stock)}</span>
      </div>
      <div class="admin-row-actions">
        <button class="icon-btn" title="Delete" data-id="${escapeHTML(p.id)}" data-action="delete-product">🗑</button>
      </div>
    </div>`).join("");

  list.querySelectorAll('[data-action="delete-product"]').forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!hasBackend()) { alert("Connect Apps Script to delete from here. For now, delete the row directly in your Google Sheet."); return; }
      if (!confirm("Delete this product?")) return;
      try {
        await callBackend({ action: "deleteProduct", id: btn.dataset.id });
        clearCache();
        await loadProductList();
      } catch { alert("Couldn't reach the backend. Check APPS_SCRIPT_URL."); }
    });
  });
}

document.getElementById("add-product-btn").addEventListener("click", async () => {
  const note = document.getElementById("product-form-note");
  const name = document.getElementById("p-name").value.trim();
  const category = document.getElementById("p-category").value.trim();
  const price = document.getElementById("p-price").value.trim();
  const image = document.getElementById("p-image").value.trim();
  const description = document.getElementById("p-desc").value.trim();
  const stock = document.getElementById("p-stock").value;

  if (!name || !category || !price) {
    note.style.display = "block";
    note.textContent = "Please fill in at least name, category and price.";
    return;
  }

  if (!hasBackend()) {
    note.style.display = "block";
    note.innerHTML = `No Apps Script connected. Add this row directly to your <strong>Products</strong> sheet instead:<br/>
      <strong>${escapeHTML(name)}</strong> | ${escapeHTML(category)} | ${escapeHTML(price)} | ${escapeHTML(description)} | ${escapeHTML(image)} | ${escapeHTML(stock)}`;
    return;
  }

  try {
    await callBackend({ action: "addProduct", name, category, price, image, description, stock });
    clearCache();
    ["p-name", "p-category", "p-price", "p-image", "p-desc"].forEach((id) => (document.getElementById(id).value = ""));
    note.style.display = "block";
    note.textContent = "Product added.";
    await loadProductList();
  } catch {
    note.style.display = "block";
    note.textContent = "Couldn't reach the backend. Check APPS_SCRIPT_URL.";
  }
});

async function loadCategoryList() {
  const products = await getProducts();
  const categories = await getCategories(products);
  const list = document.getElementById("admin-category-list");
  list.innerHTML = categories.map((c) => `
    <div class="admin-row">
      <div>${c.icon} <strong style="font-size:14px">${escapeHTML(c.name)}</strong></div>
      <div class="admin-row-actions">
        <button class="icon-btn" title="Delete" data-name="${escapeHTML(c.name)}" data-action="delete-category">🗑</button>
      </div>
    </div>`).join("");

  list.querySelectorAll('[data-action="delete-category"]').forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!hasBackend()) { alert("Connect Apps Script to delete from here. For now, remove the row directly in your Google Sheet's Categories tab."); return; }
      if (!confirm("Delete this category?")) return;
      try {
        await callBackend({ action: "deleteCategory", name: btn.dataset.name });
        clearCache();
        await loadCategoryList();
      } catch { alert("Couldn't reach the backend. Check APPS_SCRIPT_URL."); }
    });
  });
}

document.getElementById("add-category-btn").addEventListener("click", async () => {
  const note = document.getElementById("category-form-note");
  const name = document.getElementById("c-name").value.trim();
  const icon = document.getElementById("c-icon").value.trim() || "🔧";
  if (!name) { note.style.display = "block"; note.textContent = "Please enter a category name."; return; }

  if (!hasBackend()) {
    note.style.display = "block";
    note.innerHTML = `No Apps Script connected. Add this row directly to your <strong>Categories</strong> sheet instead: <strong>${escapeHTML(name)}</strong> | ${escapeHTML(icon)}`;
    return;
  }
  try {
    await callBackend({ action: "addCategory", name, icon });
    clearCache();
    document.getElementById("c-name").value = "";
    document.getElementById("c-icon").value = "";
    note.style.display = "block";
    note.textContent = "Category added.";
    await loadCategoryList();
  } catch {
    note.style.display = "block";
    note.textContent = "Couldn't reach the backend. Check APPS_SCRIPT_URL.";
  }
});

/* ---------------- sync ---------------- */
document.getElementById("sync-btn").addEventListener("click", async () => {
  const note = document.getElementById("sync-note");
  note.style.display = "block";
  note.textContent = "Syncing…";
  clearCache();
  await loadProductList();
  await loadCategoryList();
  note.textContent = "Synced from Google Sheets just now.";
});

/* ---------------- analytics ---------------- */
function loadAnalytics() {
  let log = [];
  try { log = JSON.parse(localStorage.getItem("vpex_clicks") || "[]"); } catch {}
  const el = document.getElementById("analytics-summary");
  if (!log.length) { el.innerHTML = `<p class="muted">No clicks recorded on this device yet.</p>`; return; }

  const byType = {};
  const byProduct = {};
  log.forEach((c) => {
    byType[c.type] = (byType[c.type] || 0) + 1;
    if (c.product) byProduct[c.product] = (byProduct[c.product] || 0) + 1;
  });

  const typeRows = Object.entries(byType).sort((a, b) => b[1] - a[1])
    .map(([t, n]) => `<div class="admin-row"><span>${escapeHTML(t)}</span><strong>${n}</strong></div>`).join("");
  const productRows = Object.entries(byProduct).sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([p, n]) => `<div class="admin-row"><span>${escapeHTML(p)}</span><strong>${n}</strong></div>`).join("");

  el.innerHTML = `
    <h4 style="font-size:14px; margin:14px 0 4px">By action</h4>${typeRows}
    <h4 style="font-size:14px; margin:18px 0 4px">Top products clicked</h4>${productRows || '<p class="muted">No product-level clicks yet.</p>'}`;
}