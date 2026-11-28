/**
 * CNY BBQ storage: paste this into the Google Sheet's Apps Script editor
 * (Extensions > Apps Script), set SECRET, then Deploy > New deployment > Web app,
 * Execute as: Me, Who has access: Anyone. Copy the web app URL into Vercel as SHEETS_WEBHOOK_URL.
 * After changing this code: Deploy > Manage deployments > edit > Version: New version > Deploy.
 *
 * "Anyone" only means the URL can be called. Without the SECRET every request is refused,
 * and the sheet itself stays private to your Google account.
 *
 * Tabs it uses (created automatically):
 *   Orders - one row per order
 *   Menu   - one row per menu item: details, max per order and stock (edit on the website,
 *            or by hand here). Filled from the website's starting menu the first time.
 * Photos uploaded on the admin page go into a Drive folder "CNY BBQ menu photos",
 * shared as "anyone with the link can view" so the website can show them.
 */

// Must match SHEETS_SECRET in Vercel. Use a long random string.
const SECRET = 'YOUR_SECRET_KEY';

const ORDERS_SHEET = 'Orders';
const MENU_SHEET = 'Menu';
const PHOTO_FOLDER = 'CNY BBQ menu photos';
const MENU_FIELDS = ['id', 'type', 'category', 'name', 'zh', 'ja', 'description', 'onStick', 'seasoning',
  'tags', 'piecesPerStick', 'pieceLabel', 'maxPerOrder', 'stock', 'image', 'sort'];
const NUMBER_FIELDS = ['piecesPerStick', 'maxPerOrder', 'stock', 'sort'];

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'Bad request' });
  }
  if (!body || body.secret !== SECRET) {
    return json_({ ok: false, error: 'Unauthorized' });
  }

  try {
    switch (body.action) {
      case 'getMenu':
        // The menu plus how much of each item has been ordered so far
        if (readMenu_().length === 0 && Array.isArray(body.seed) && body.seed.length) {
          withLock_(function () {
            if (readMenu_().length === 0) writeMenu_(body.seed);
          });
        }
        return json_({ ok: true, items: readMenu_(), ordered: orderedTotals_() });

      case 'placeOrder':
        // The stock check and the save happen together under a lock, so two guests
        // ordering the last sticks at the same moment can't both get them.
        return json_(withLock_(function () {
          return placeOrder_(body.record || {}, body.items || {});
        }));

      case 'list':
        return json_({ ok: true, rows: readOrders_() });

      case 'saveItem':
        return json_(withLock_(function () { return saveItem_(body.item || {}); }));

      case 'deleteItem':
        return json_(withLock_(function () { return deleteItem_(String(body.id || '')); }));

      case 'uploadPhoto':
        return json_(uploadPhoto_(body));

      default:
        return json_({ ok: false, error: 'Unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

// Visiting the URL in a browser just shows this (no data is ever returned on GET)
function doGet() {
  return json_({ ok: true, message: 'CNY BBQ storage is running.' });
}

// ------------------------------- Orders -------------------------------
function ordersSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(ORDERS_SHEET) || ss.insertSheet(ORDERS_SHEET);
}

function readOrders_() {
  const values = ordersSheet_().getDataRange().getDisplayValues();
  if (values.length < 2) return [];
  const header = values[0];
  return values.slice(1).map(function (r) {
    const obj = {};
    header.forEach(function (h, i) { obj[h] = r[i]; });
    return obj;
  });
}

// Total ordered per item id, from every order's "Items JSON" column.
// Deleting an order's row (e.g. a cancellation) gives its stock back automatically.
function orderedTotals_() {
  const totals = {};
  readOrders_().forEach(function (row) {
    let items;
    try { items = JSON.parse(row['Items JSON'] || '{}'); } catch (err) { return; }
    Object.keys(items || {}).forEach(function (id) {
      const n = Number(items[id]);
      if (n > 0) totals[id] = (totals[id] || 0) + n;
    });
  });
  return totals;
}

function placeOrder_(record, items) {
  const menu = {};
  readMenu_().forEach(function (m) { menu[m.id] = m; });
  const ordered = orderedTotals_();
  const problems = [];

  Object.keys(items).forEach(function (id) {
    const qty = Number(items[id]);
    const m = menu[id];
    if (!m) {
      problems.push({ id: id, name: id, left: 0, reason: 'removed' });
      return;
    }
    if (m.maxPerOrder !== '' && qty > m.maxPerOrder) {
      problems.push({ id: id, name: m.name, left: m.maxPerOrder, reason: 'limit' });
      return;
    }
    if (m.stock !== '') {
      const left = Math.max(0, m.stock - (ordered[id] || 0));
      if (qty > left) problems.push({ id: id, name: m.name, left: left, reason: 'stock' });
    }
  });

  if (problems.length) return { ok: false, error: 'unavailable', problems: problems };
  appendRecord_(ordersSheet_(), record);
  return { ok: true };
}

function appendRecord_(sheet, record) {
  const keys = Object.keys(record);
  let header = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String)
    : [];
  // Add any new columns (e.g. when a menu item is added)
  const missing = keys.filter(function (k) { return header.indexOf(k) === -1; });
  if (missing.length) {
    sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    header = header.concat(missing);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow(header.map(function (h) { return h in record ? safe_(record[h]) : ''; }));
}

// --------------------------------- Menu ---------------------------------
function menuSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(MENU_SHEET) || ss.insertSheet(MENU_SHEET);
}

function readMenu_() {
  const values = menuSheet_().getDataRange().getValues();
  if (values.length < 2) return [];
  const header = values[0].map(String);
  const items = [];
  values.slice(1).forEach(function (r) {
    const item = {};
    MENU_FIELDS.forEach(function (f) {
      const i = header.indexOf(f);
      let v = i === -1 ? '' : r[i];
      if (NUMBER_FIELDS.indexOf(f) !== -1) {
        v = v === '' || v === null || isNaN(Number(v)) ? '' : Number(v);
      } else {
        v = v === null || v === undefined ? '' : String(v);
      }
      item[f] = v;
    });
    if (item.id) items.push(item);
  });
  items.sort(function (a, b) { return (a.sort === '' ? 1e9 : a.sort) - (b.sort === '' ? 1e9 : b.sort); });
  return items;
}

function writeMenu_(items) {
  const sheet = menuSheet_();
  sheet.clearContents();
  const rows = [MENU_FIELDS].concat(items.map(function (it) {
    return MENU_FIELDS.map(function (f) {
      let v = it[f];
      if (f === 'tags' && Array.isArray(v)) v = v.join(', ');
      if (v === null || v === undefined) v = '';
      return safe_(v);
    });
  }));
  sheet.getRange(1, 1, rows.length, MENU_FIELDS.length).setValues(rows);
  sheet.getRange(1, 1, 1, MENU_FIELDS.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function saveItem_(item) {
  if (!item.id) return { ok: false, error: 'Item has no id' };
  const items = readMenu_();
  const i = items.findIndex(function (m) { return m.id === item.id; });
  if (i === -1) {
    if (item.sort === '' || item.sort === undefined || item.sort === null) {
      item.sort = items.reduce(function (mx, m) { return Math.max(mx, Number(m.sort) || 0); }, 0) + 10;
    }
    items.push(item);
  } else {
    items[i] = item;
  }
  writeMenu_(items);
  return { ok: true, item: item };
}

function deleteItem_(id) {
  const items = readMenu_();
  const left = items.filter(function (m) { return m.id !== id; });
  if (left.length === items.length) return { ok: false, error: 'Item not found' };
  writeMenu_(left);
  return { ok: true };
}

// -------------------------------- Photos --------------------------------
function uploadPhoto_(body) {
  if (!body.data) return { ok: false, error: 'No photo received' };
  const folders = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const blob = Utilities.newBlob(Utilities.base64Decode(body.data), body.mimeType || 'image/jpeg',
    body.filename || 'menu-photo.jpg');
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, url: 'https://lh3.googleusercontent.com/d/' + file.getId(), fileId: file.getId() };
}

// -------------------------------- Helpers --------------------------------
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

// Stop text like "=HYPERLINK(...)" being treated as a spreadsheet formula
function safe_(value) {
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function authorizeDrive() {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const test = folder.createFile('permission-test.txt', 'ok');
  test.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  test.setTrashed(true);
  Logger.log('Drive OK: ' + folder.getName());
}