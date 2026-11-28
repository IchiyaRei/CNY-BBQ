// POST /api/admin-summary  (admin password required)
// Emails the host a table of every guest's combined order ("Grace" + "Grace Tan" = one person).
import { allowMethods, passwordMatches } from './_lib/http.js';
import { sheetsConfigured } from './_lib/sheets.js';
import { sendEmail, emailConfigured, hostEmail } from './_lib/email.js';
import { readAllOrders } from './orders.js';
import { groupGuests, guestListText, guestListHtml } from '../src/lib/guests.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  if (!passwordMatches(req.headers['x-admin-password'], process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }
  if (!sheetsConfigured() || !emailConfigured()) {
    return res.status(500).json({ ok: false, error: 'The Google Sheet and email both need to be set up for this.' });
  }
  try {
    const { orders, menu } = await readAllOrders();
    if (!orders.length) return res.status(400).json({ ok: false, error: 'There are no orders yet.' });
    const groups = groupGuests([...orders].reverse()); // oldest first, so names appear in order placed
    const when = new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    const title = `CNY BBQ orders by guest (as of ${when})`;
    const text = guestListText(groups, menu, { title });  // fallback for mail apps that can't show tables
    const html = guestListHtml(groups, menu, { title });
    await sendEmail({ to: hostEmail(), subject: `CNY BBQ: orders by guest (${groups.length} guests)`, text, html });
    return res.status(200).json({ ok: true, guests: groups.length, sentTo: hostEmail() });
  } catch (err) {
    console.error('Summary email failed:', err);
    return res.status(502).json({ ok: false, error: err.message });
  }
}
