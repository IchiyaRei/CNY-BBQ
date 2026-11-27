/**
 * CNY BBQ order storage: paste this into the Google Sheet's Apps Script editor
 * (Extensions > Apps Script), set SECRET, then Deploy > New deployment > Web app,
 * Execute as: Me, Who has access: Anyone. Copy the web app URL into Vercel as SHEETS_WEBHOOK_URL.
 *
 * "Anyone" only means the URL can be called. Without the SECRET every request is refused,
 * and the sheet itself stays private to your Google account.
 */

// Must match SHEETS_SECRET in Vercel. Use a long random string.
const SECRET = 'CHANGE-ME-to-the-same-long-random-string';
const SHEET_NAME = 'Orders';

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

  const sheet = getSheet_();

  if (body.action === 'append') {
    const lock = LockService.getScriptLock();
    lock.waitLock(20000); // two guests ordering at the same moment won't overwrite each other
    try {
      appendRecord_(sheet, body.record || {});
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  }

  if (body.action === 'list') {
    const values = sheet.getDataRange().getDisplayValues();
    if (values.length < 2) return json_({ ok: true, rows: [] });
    const header = values[0];
    const rows = values.slice(1).map(function (r) {
      const obj = {};
      header.forEach(function (h, i) { obj[h] = r[i]; });
      return obj;
    });
    return json_({ ok: true, rows: rows });
  }

  return json_({ ok: false, error: 'Unknown action' });
}

// Visiting the URL in a browser just shows this (no data is ever returned on GET)
function doGet() {
  return json_({ ok: true, message: 'CNY BBQ order storage is running.' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function appendRecord_(sheet, record) {
  const keys = Object.keys(record);
  let header = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String)
    : [];

  // Add any new columns (e.g. if a menu item is added later)
  const missing = keys.filter(function (k) { return header.indexOf(k) === -1; });
  if (missing.length) {
    sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    header = header.concat(missing);
    sheet.setFrozenRows(1);
  }

  const row = header.map(function (h) { return h in record ? safe_(record[h]) : ''; });
  sheet.appendRow(row);
}

// Stop guest text like "=HYPERLINK(...)" being treated as a spreadsheet formula
function safe_(value) {
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
