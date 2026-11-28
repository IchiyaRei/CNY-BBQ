// GET /api/orders  -> admin page reads all orders (needs the admin password)
import { allowMethods, passwordMatches } from './_lib/http.js';
import { listRecords, sheetsConfigured } from './_lib/sheets.js';
import { getLiveMenu } from './_lib/menu.js';

export function rowToOrder(row, menu) {
  let items = {};
  try {
    const parsed = JSON.parse(row['Items JSON']);
    if (parsed && typeof parsed === 'object') items = parsed;
  } catch {
    // fall back to the per-item columns if someone edited the sheet by hand
    for (const m of menu) {
      const qty = Number(row[m.name]);
      if (Number.isFinite(qty) && qty > 0) items[m.id] = qty;
    }
  }
  return {
    id: String(row['Order ID']),
    submitted: String(row['Submitted (SGT)'] || ''),
    submittedIso: String(row['Submitted ISO'] || ''),
    name: String(row.Name || ''),
    email: String(row.Email || ''),
    phone: String(row.Phone || ''),
    notes: String(row.Notes || ''),
    items,
  };
}

export async function readAllOrders() {
  const [rows, live] = await Promise.all([listRecords(), getLiveMenu()]);
  const orders = rows
    .filter((row) => row['Order ID'])
    .map((row) => rowToOrder(row, live.items))
    .sort((a, b) => (b.submittedIso || '').localeCompare(a.submittedIso || ''));
  return { orders, menu: live.items, left: live.left };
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
    return res.status(500).json({ ok: false, error: 'Google Sheet storage is not set up yet.' });
  }
  try {
    const { orders, menu, left } = await readAllOrders();
    return res.status(200).json({ ok: true, orders, menu, left });
  } catch (err) {
    console.error('List orders failed:', err);
    return res.status(502).json({ ok: false, error: err.message });
  }
}
