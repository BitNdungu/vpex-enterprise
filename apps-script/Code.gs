/**
 * VPEX ENTERPRISE — Apps Script backend (OPTIONAL)
 * ---------------------------------------------------------
 * The website works perfectly without this file — it reads
 * your published Google Sheet CSV directly. Add this script
 * ONLY if you want the /admin.html dashboard to add, edit,
 * and delete products/categories without opening the Sheet.
 *
 * SETUP
 * 1. Open your Google Sheet → Extensions → Apps Script.
 * 2. Delete the placeholder code and paste this whole file in.
 * 3. In the function dropdown (top toolbar) choose "setAdminToken"
 *    and click Run once. Enter a token — use the SAME value as
 *    ADMIN_PASSWORD in js/app.js.
 * 4. Deploy → New deployment → Type: "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy, authorize when prompted, then copy the Web App URL.
 * 5. Paste that URL into APPS_SCRIPT_URL in js/app.js.
 *
 * REQUIRED SHEET TABS (case-sensitive)
 *   Products   — ID | Product Name | Category | Price | Description | Image URL | Stock Status | Featured
 *   Categories — Name | Icon
 *   Clicks     — created automatically the first time someone clicks WhatsApp/Call
 *
 * SECURITY NOTE: this is a lightweight shared-token check, suitable
 * for a small single-admin shop. It is not bank-grade auth — don't
 * reuse this password anywhere sensitive.
 */

const PRODUCTS_SHEET = "Products";
const CATEGORIES_SHEET = "Categories";
const CLICKS_SHEET = "Clicks";

function setAdminToken() {
  const ui = SpreadsheetApp.getUi();
  const result = ui.prompt("Set admin token", "Must match ADMIN_PASSWORD in js/app.js:", ui.ButtonSet.OK_CANCEL);
  if (result.getSelectedButton() === ui.Button.OK) {
    const token = result.getResponseText().trim();
    if (token) PropertiesService.getScriptProperties().setProperty("ADMIN_TOKEN", token);
  }
}

function doGet(e) {
  const sheetName = ((e && e.parameter && e.parameter.sheet) || "products").toLowerCase();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = sheetName === "categories" ? ss.getSheetByName(CATEGORIES_SHEET) : ss.getSheetByName(PRODUCTS_SHEET);
  return jsonResponse(sheetToObjects(sheet));
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ success: false, message: "Bad request" });
  }

  if (body.action === "trackClick") return handleTrackClick(body);

  if (!checkToken(body.token)) return jsonResponse({ success: false, message: "Unauthorized" });

  switch (body.action) {
    case "addProduct": return handleAddProduct(body);
    case "deleteProduct": return handleDeleteProduct(body);
    case "addCategory": return handleAddCategory(body);
    case "deleteCategory": return handleDeleteCategory(body);
    default: return jsonResponse({ success: false, message: "Unknown action" });
  }
}

function checkToken(token) {
  const saved = PropertiesService.getScriptProperties().getProperty("ADMIN_TOKEN");
  return !!saved && token === saved;
}

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === CLICKS_SHEET) sheet.appendRow(["Type", "Product", "Timestamp"]);
  }
  return sheet;
}

function sheetToObjects(sheet) {
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map((h) => String(h).trim());
  return values.slice(1)
    .filter((row) => row.some((cell) => cell !== "" && cell !== null))
    .map((row) => {
      const obj = {};
      headers.forEach((h, i) => (obj[h] = row[i]));
      return obj;
    });
}

function handleAddProduct(body) {
  const sheet = getOrCreateSheet(PRODUCTS_SHEET);
  const newId = sheet.getLastRow(); // header occupies row 1, so this is a simple incrementing id
  sheet.appendRow([newId, body.name, body.category, body.price, body.description || "", body.image || "", body.stock || "In Stock", "FALSE"]);
  return jsonResponse({ success: true });
}

function handleDeleteProduct(body) {
  const sheet = getOrCreateSheet(PRODUCTS_SHEET);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(body.id)) { sheet.deleteRow(i + 1); break; }
  }
  return jsonResponse({ success: true });
}

function handleAddCategory(body) {
  const sheet = getOrCreateSheet(CATEGORIES_SHEET);
  sheet.appendRow([body.name, body.icon || "🔧"]);
  return jsonResponse({ success: true });
}

function handleDeleteCategory(body) {
  const sheet = getOrCreateSheet(CATEGORIES_SHEET);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(body.name)) { sheet.deleteRow(i + 1); break; }
  }
  return jsonResponse({ success: true });
}

function handleTrackClick(body) {
  const sheet = getOrCreateSheet(CLICKS_SHEET);
  sheet.appendRow([body.type || "", body.product || "", new Date()]);
  return jsonResponse({ success: true });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}