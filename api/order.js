// POST /api/order  -> a guest places an order
// Saves the order to the Google Sheet AND emails it to the host.
// The order counts as received if at least one of the two works.
import { MENU, MENU_BY_ID, countByType, describeCounts, limitFor } from '../src/data/menu.js';
import { getOverrides } from './_lib/limits.js';
import { allowMethods, getBody, cleanText, isEmail } from './_lib/http.js';
import { appendRecord, sheetsConfigured } from './_lib/sheets.js';
import { sendEmail, emailConfigured, hostEmail, canEmailGuests } from './_lib/email.js';

function makeOrderId() {
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `CNY-${time}${rand}`;
}

function sgTime(date) {
  return new Intl.DateTimeFormat('en-SG', {
    timeZone: 'Asia/Singapore',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function validateOrder(body, limitOverrides = {}) {
  const errors = [];
  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 120);
  const phone = cleanText(body.phone, 30);
  const notes = cleanText(body.notes, 1000);

  if (!name) errors.push('Please enter your name.');
  if (email && !isEmail(email)) errors.push('Please enter a valid email, or leave it empty.');

  const items = {};
  const raw = body.items && typeof body.items === 'object' ? body.items : {};
  for (const [id, value] of Object.entries(raw)) {
    const item = MENU_BY_ID[id];
    const qty = Number(value);
    if (!item || !Number.isInteger(qty) || qty <= 0) continue;
    const max = limitFor(item, limitOverrides);
    if (max === 0) {
      errors.push(`${item.name} is not available.`);
      continue;
    }
    if (qty > max) {
      const unit = item.type === 'drink' ? '' : max === 1 ? ' stick' : ' sticks';
      errors.push(`${item.name}: at most ${max}${unit} per order.`);
      continue;
    }
    items[id] = qty;
  }
  if (Object.keys(items).length === 0) errors.push('Please choose at least one skewer or drink.');

  return { errors, order: { name, email, phone, notes, items } };
}

function orderSummaryLines(items) {
  return MENU.filter((m) => items[m.id]).map((m) => `${items[m.id]} x ${m.name}`);
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;

  const body = getBody(req);
  if (body.website) {
    // hidden "website" field: only bots fill it in
    return res.status(200).json({ ok: true, orderId: 'CNY-THANKS' });
  }

  let limitOverrides = {};
  try {
    limitOverrides = await getOverrides();
  } catch (err) {
    console.error('Could not read limits, using starting limits:', err);
  }
  const { errors, order } = validateOrder(body, limitOverrides);
  if (errors.length) return res.status(400).json({ ok: false, error: errors.join(' ') });

  const orderId = makeOrderId();
  const now = new Date();
  const totalSticks = Object.values(order.items).reduce((a, b) => a + b, 0);
  const counts = countByType(order.items);
  const summary = describeCounts(counts);
  const lines = orderSummaryLines(order.items);

  // One row per order; one column per menu item so the sheet is easy to read
  const record = {
    'Order ID': orderId,
    'Submitted (SGT)': sgTime(now),
    'Submitted ISO': now.toISOString(),
    Name: order.name,
    Email: order.email,
    Phone: order.phone,
    Notes: order.notes,
  };
  for (const item of MENU) record[item.name] = order.items[item.id] || 0;
  record['Total sticks'] = counts.sticks;
  record['Total drinks'] = counts.drinks;
  record['Items JSON'] = JSON.stringify(order.items);

  const warnings = [];
  let saved = false;
  let emailed = false;

  if (sheetsConfigured()) {
    try {
      await appendRecord(record);
      saved = true;
    } catch (err) {
      console.error('Sheet save failed:', err);
      warnings.push('sheet');
    }
  }

  if (emailConfigured()) {
    const text = [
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
      '',
      saved ? 'Saved to the Google Sheet.' : 'WARNING: NOT saved to the Google Sheet. Keep this email.',
    ].join('\n');
    try {
      await sendEmail({
        to: hostEmail(),
        subject: `CNY BBQ order ${orderId} from ${order.name} (${summary})`,
        text,
        replyTo: order.email || undefined,
      });
      emailed = true;
    } catch (err) {
      console.error('Host email failed:', err);
      warnings.push('email');
    }

    if (order.email && canEmailGuests()) {
      try {
        await sendEmail({
          to: order.email,
          subject: `Your CNY BBQ order ${orderId}`,
          text: [
            `Hi ${order.name},`,
            '',
            'Thanks for your order! Here is what we have down for you:',
            '',
            ...lines,
            `Total: ${summary}`,
            '',
            order.notes ? `Your notes: ${order.notes}` : '',
            `Order ID: ${orderId}`,
            '',
            'Need to change something? Just reply to this email.',
          ].join('\n'),
          replyTo: hostEmail(),
        });
      } catch (err) {
        console.error('Guest confirmation failed:', err);
      }
    }
  }

  if (!saved && !emailed) {
    return res.status(500).json({
      ok: false,
      error: 'Sorry, we could not record your order right now. Please try again, or contact us.',
    });
  }

  return res.status(200).json({ ok: true, orderId, saved, emailed, warnings, totalSticks });
}
