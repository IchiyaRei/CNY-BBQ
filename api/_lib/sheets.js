// Storage without a database: a Google Sheet behind a Google Apps Script web app.
// Only these server functions know SHEETS_SECRET, so guests can't read or edit the sheet.

export function sheetsConfigured() {
  return Boolean(process.env.SHEETS_WEBHOOK_URL && process.env.SHEETS_SECRET);
}

// allowError: return { ok: false, ... } replies instead of throwing (e.g. "not enough stock")
export async function callSheet(payload, { allowError = false, timeoutMs = 20000 } = {}) {
  if (!sheetsConfigured()) {
    throw new Error('Google Sheet storage is not set up (SHEETS_WEBHOOK_URL / SHEETS_SECRET missing)');
  }
  const response = await fetch(process.env.SHEETS_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, secret: process.env.SHEETS_SECRET }),
    redirect: 'follow', // Apps Script answers via a redirect to googleusercontent.com
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Google Sheet did not return JSON (HTTP ${response.status}). ` +
        'Check the Apps Script is deployed as a web app with access "Anyone".'
    );
  }
  if (!data.ok && !allowError) throw new Error(`Google Sheet error: ${data.error || 'unknown'}`);
  return data;
}

export async function listRecords() {
  const data = await callSheet({ action: 'list' });
  return data.rows || [];
}
