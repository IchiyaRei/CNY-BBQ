// GET /api/orders  -> admin page reads all orders (needs the admin password)
import { MENU } from '../src/data/menu.js';
import { allowMethods, passwordMatches } from './_lib/http.js';
import { listRecords, sheetsConfigured } from './_lib/sheets.js';

function parseItems(row) {
  // Prefer the JSON column; fall back to the per-item columns if someone edited the sheet by hand
  try {
    const parsed = JSON.parse(row['Items JSON']);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    /* fall through */
  }
  const items = {};
  for (const item of MENU) {
    const qty = Number(row[item.name]);
    if (Number.isFinite(qty) && qty > 0) items[item.id] = qty;
  }
  return items;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  res.setHeader('Cache-Control', 'no-store');

  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ ok: false, error: 'ADMIN_PASSWORD is not set on the server.' });
  }
  if (!passwordMatches(req.headers['x-admin-password'], process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }
  if (!sheetsConfigured()) {
    return res.status(500).json({
      ok: false,
      error: 'Google Sheet storage is not set up yet. Orders are only being emailed to you.',
    });
  }

  try {
    const rows = await listRecords();
    const orders = rows
      .filter((row) => row['Order ID'])
      .map((row) => ({
        id: String(row['Order ID']),
        submitted: String(row['Submitted (SGT)'] || ''),
        submittedIso: String(row['Submitted ISO'] || ''),
        name: String(row.Name || ''),
        email: String(row.Email || ''),
        phone: String(row.Phone || ''),
        notes: String(row.Notes || ''),
        items: parseItems(row),
      }))
      .sort((a, b) => (b.submittedIso || '').localeCompare(a.submittedIso || ''));
    return res.status(200).json({ ok: true, orders });
  } catch (err) {
    console.error('List orders failed:', err);
    return res.status(502).json({ ok: false, error: err.message });
  }
}
