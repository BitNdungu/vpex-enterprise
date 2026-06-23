# VPEX ENTERPRISE — Website

**Electronics You Can Trust** | JK HUB, 1st Floor Shop A9, OTC Nairobi

---

## 📁 Project Structure

```
vpex-enterprise/
├── index.html                  ← Home page
├── shop.html                   ← Shop / all products
├── categories.html             ← Category browser
├── product.html                ← Single product view
├── admin.html                  ← Admin dashboard (password protected)
├── manifest.json               ← PWA manifest
├── sw.js                       ← Service worker (offline support)
├── vercel.json                 ← Vercel deployment config
├── .gitignore
│
├── css/
│   └── style.css               ← All styles (one file, no build step)
│
├── js/
│   ├── app.js                  ← Shared config, Sheets sync, UI helpers
│   └── admin.js                ← Admin dashboard logic
│
├── icons/
│   ├── icon-192.png            ← PWA icon
│   └── icon-512.png            ← PWA icon (large)
│
├── apps-script/
│   └── Code.gs                 ← Google Apps Script backend (optional)
│
├── products-sheet-template.csv ← Paste this into your Google Sheet
└── categories-sheet-template.csv
```

---

## 🚀 STEP-BY-STEP: From Files to Live

### STEP 1 — Set up your Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) → Create a new sheet named **VPEX Products**
2. Create two tabs at the bottom: `Products` and `Categories`
3. For the **Products** tab, paste these column headers in row 1:
   ```
   ID | Product Name | Category | Price | Description | Image URL | Stock Status | Featured
   ```
4. Add a few products (you can use `products-sheet-template.csv` as a guide)
5. For the **Categories** tab, paste: `Name | Icon` and add your categories

### STEP 2 — Publish the Sheet as CSV

1. In your Google Sheet → **File → Share → Publish to web**
2. For **Products** tab: Select `Products` sheet → `Comma-separated values (.csv)` → **Publish** → Copy the URL
3. Repeat for **Categories** tab
4. Open `js/app.js` and paste both URLs:
   ```js
   PRODUCTS_CSV_URL:  "paste-products-csv-url-here",
   CATEGORIES_CSV_URL: "paste-categories-csv-url-here",
   ```

### STEP 3 — Change the Admin Password

In `js/app.js`, find:
```js
ADMIN_PASSWORD: "vpex2024",
```
Change it to something strong that only you know.

### STEP 4 — Push to GitHub

```bash
cd vpex-enterprise
git init
git add .
git commit -m "Initial VPEX ENTERPRISE website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vpex-enterprise.git
git push -u origin main
```
(Create the repo on github.com first — make it **public** for free Vercel hosting)

### STEP 5 — Deploy to Vercel (free)

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **Add New Project** → Import `vpex-enterprise`
3. Leave all settings as default → **Deploy**
4. Your live URL will be: `vpex-enterprise.vercel.app` (or customize it)

### STEP 6 — Test everything

- [ ] Products loading from Google Sheets
- [ ] WhatsApp button opens correct number with pre-filled message
- [ ] Call button dials `+254718755990`
- [ ] Maps link opens correct OTC location
- [ ] Admin login works at `/admin`
- [ ] Site installs as PWA on mobile (Android: "Add to Home Screen")

---

## ⚙️ CONFIG QUICK REFERENCE (`js/app.js`)

| Setting | What it does |
|---|---|
| `PRODUCTS_CSV_URL` | Published Google Sheets CSV for products |
| `CATEGORIES_CSV_URL` | Published Google Sheets CSV for categories |
| `APPS_SCRIPT_URL` | Enables admin write (add/delete products) |
| `ADMIN_PASSWORD` | Gate for `/admin.html` — change before launch! |
| `CACHE_MINUTES` | How long product data is cached (default: 10) |
| `WHATSAPP_NUMBER` | Your WhatsApp number (digits only, with country code) |
| `PHONE_NUMBER` | Your call number |
| `PAYBILL` | M-Pesa Paybill number |
| `ACCOUNT_NUMBER` | M-Pesa Account number |

---

## 📝 Adding Products (Day-to-Day)

**Easiest method (no code):**
Just add a new row in your Google Sheet. The website refreshes every 10 minutes automatically.

Force an immediate refresh: go to `/admin` → Sync tab → **Sync Now**.

**Admin dashboard method:**
- Go to `vpex-enterprise.vercel.app/admin`
- Log in → Products tab → Fill in the form → Add Product
- *(Requires Apps Script to be connected — see STEP below)*

---

## 🔧 Optional: Apps Script Backend (for admin writes)

This lets the `/admin` dashboard add/delete products and categories without opening the Sheet.

1. Open your Google Sheet → **Extensions → Apps Script**
2. Delete existing code, paste the contents of `apps-script/Code.gs`
3. In the dropdown, select `setAdminToken` → **Run** → enter your admin password
4. **Deploy → New deployment → Web App**
   - Execute as: **Me**
   - Access: **Anyone**
5. Copy the Web App URL → paste into `APPS_SCRIPT_URL` in `js/app.js`
6. Redeploy to Vercel (just `git push`)

---

## 🌐 Custom Domain (optional, free on Vercel)

1. Buy a `.co.ke` domain from [Kenya Network Information Centre (KENIC)](https://www.kenic.or.ke/) or from Namecheap/GoDaddy (~KSh 900–1,500/yr)
2. In Vercel dashboard → your project → **Settings → Domains** → Add domain
3. Follow the DNS instructions Vercel gives you

---

## 🔒 Admin Security Note

The admin password in `js/app.js` is visible to anyone who reads the source code. This is a simple deterrent — fine for a single-admin shop. For stronger protection: use Vercel's password protection feature (Vercel Pro) or add a server-side auth layer via Apps Script.

---

## 📞 Support

Built for VPEX ENTERPRISE. WhatsApp: [+254718755990](https://wa.me/254718755990)
