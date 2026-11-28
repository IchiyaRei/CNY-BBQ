// POST /api/order  -> a guest places an order
// Checks the live menu (per-order limits and stock left), then saves it to the Google Sheet.
// The final stock check happens inside the sheet under a lock, counting ALL orders, so two
// guests can't both get the last sticks. The host is emailed every accepted order.
import { countByType, describeCounts, maxAllowed, TYPES, TYPE_ORDER } from '../src/data/menu.js';
import { allowMethods, getBody, cleanText, isEmail } from './_lib/http.js';
import { callSheet, sheetsConfigured } from './_lib/sheets.js';
import { getLiveMenu } from './_lib/menu.js';
import { sendEmail, emailConfigured, hostEmail, canEmailGuests } from './_lib/email.js';

function makeOrderId() {
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `CNY-${time}${rand}`;
}

function sgTime(date) {
  return new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

// menu = live items, left = {id: n | null}
export function validateOrder(body, menu, left = {}) {
  const errors = [];
  const byId = Object.fromEntries(menu.map((m) => [m.id, m]));
  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 120);
  const phone = cleanText(body.phone, 30);
  const notes = cleanText(body.notes, 1000);

  if (!name) errors.push('Please enter your name.');
  if (email && !isEmail(email)) errors.push('Please enter a valid email, or leave it empty.');

  const items = {};
  const raw = body.items && typeof body.items === 'object' ? body.items : {};
  for (const [id, value] of Object.entries(raw)) {
    const qty = Number(value);
    if (!Number.isInteger(qty) || qty <= 0) continue;
    const item = byId[id];
    if (!item) {
      errors.push('Something in your order is no longer on the menu. Please refresh the page.');
      continue;
    }
    const itemLeft = left[id] ?? null;
    const max = maxAllowed(item, itemLeft);
    if (item.maxPerOrder === 0) errors.push(`${item.name} is not available.`);
    else if (itemLeft === 0) errors.push(`${item.name} is sold out.`);
    else if (qty > max) {
      errors.push(
        itemLeft !== null && itemLeft < item.maxPerOrder
          ? `${item.name}: only ${itemLeft} left.`
          : `${item.name}: at most ${max} per order.`
      );
    } else items[id] = qty;
  }
  if (Object.keys(items).length === 0 && errors.length === 0) errors.push('Please choose at least one item.');

  return { errors, order: { name, email, phone, notes, items } };
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;

  const body = getBody(req);
  if (body.website) return res.status(200).json({ ok: true, orderId: 'CNY-THANKS' }); // bot trap

  if (!sheetsConfigured()) {
    return res.status(500).json({ ok: false, error: 'Ordering is not set up yet (the Google Sheet is not connected).' });
  }

  let live;
  try {
    live = await getLiveMenu();
  } catch (err) {
    console.error('Menu read failed:', err);
    return res.status(503).json({ ok: false, error: "We couldn't check what's in stock just now. Please try again in a minute." });
  }

  const { errors, order } = validateOrder(body, live.items, live.left);
  if (errors.length) return res.status(400).json({ ok: false, error: errors.join(' '), refreshMenu: true });

  const byId = Object.fromEntries(live.items.map((m) => [m.id, m]));
  const orderId = makeOrderId();
  const now = new Date();
  const counts = countByType(order.items, byId);
  const summary = describeCounts(counts);
  const lines = live.items.filter((m) => order.items[m.id]).map((m) => `${order.items[m.id]} x ${m.name}`);

  // One row per order; one column per ordered item so the sheet is easy to read
  const record = {
    'Order ID': orderId,
    'Submitted (SGT)': sgTime(now),
    'Submitted ISO': now.toISOString(),
    Name: order.name,
    Email: order.email,
    Phone: order.phone,
    Notes: order.notes,
  };
  for (const m of live.items) if (order.items[m.id]) record[m.name] = order.items[m.id];
  for (const t of TYPE_ORDER) if (counts[t]) record[`Total ${TYPES[t].many}`] = counts[t];
  record['Items JSON'] = JSON.stringify(order.items);

  let result;
  try {
    result = await callSheet({ action: 'placeOrder', record, items: order.items }, { allowError: true });
  } catch (err) {
    console.error('Place order failed:', err);
    return res.status(503).json({ ok: false, error: "We couldn't save your order just now. Please try again in a minute." });
  }
  if (!result.ok) {
    const problems = (result.problems || []).map((p) =>
      p.reason === 'removed' ? `${p.name} is no longer on the menu`
        : p.reason === 'limit' ? `${p.name}: at most ${p.left} per order`
          : p.left === 0 ? `${p.name} just sold out` : `${p.name}: only ${p.left} left`
    );
    return res.status(409).json({
      ok: false,
      refreshMenu: true,
      error: problems.length
        ? `Sorry, ${problems.join('; ')}. Please adjust your order and send again.`
        : `Sorry, we couldn't save your order (${result.error || 'unknown error'}). Please try again.`,
    });
  }

  let emailed = false;
  let guestEmailed = false;
  if (emailConfigured()) {
    try {
      await sendEmail({
        to: hostEmail(),
        subject: `CNY BBQ order ${orderId} from ${order.name} (${summary})`,
        text: [
          `New order ${orderId}`,
          `Submitted: ${record['Submitted (SGT)']}`,
          '',
          `Name: ${order.name}`,
          `Email: ${order.email || '-'}`,
          `Phone: ${order.phone || '-'}`,
          '',
          ...lines,
          `Total: ${summary}`,
          '',
          `Notes: ${order.notes || '-'}`,
        ].join('\n'),
        replyTo: order.email || undefined,
      });
      emailed = true;
    } catch (err) {
      console.error('Host email failed:', err);
    }
    if (order.email && canEmailGuests()) {
      try {
        await sendEmail({
          to: order.email,
          subject: `Your CNY BBQ order ${orderId}`,
          text: [`Hi ${order.name},`, '', 'Thanks for your order! Here is what we have down for you:', '', ...lines,
            `Total: ${summary}`, '', order.notes ? `Your notes: ${order.notes}` : '', `Order ID: ${orderId}`, '',
            'Need to change something? Just reply to this email.'].join('\n'),
          replyTo: hostEmail(),
        });
        guestEmailed = true;
      } catch (err) {
        console.error('Guest confirmation failed:', err);
      }
    }
  }

  return res.status(200).json({ ok: true, orderId, saved: true, emailed, guestEmailed, summary });
}
