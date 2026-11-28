// Groups orders by guest, so "Grace" and "Grace Tan" end up as one person.
// Plain JavaScript: used by the admin page AND the server (for the emailed list).
import { countByType, describeCounts } from '../data/menu.js';
//
// Two orders are the same guest when:
//   1. they share an email, or a phone number (last 8 digits), or
//   2. the names match ignoring capitals, spacing, punctuation and word order, or
//   3. one name's words are all inside exactly ONE other guest's name
//      ("Grace" -> "Grace Tan"). If they fit several ("Grace Tan" and "Grace Lim"),
//      they are NOT merged, and the order is flagged as "could be" for you to check.

function words(name) {
  return String(name || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

function phoneKey(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 7 ? digits.slice(-8) : '';
}

function emailKey(email) {
  return String(email || '').trim().toLowerCase();
}

export function groupGuests(orders) {
  const parent = orders.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  // 1 + 2: same email, same phone, or same set of name words
  const firstSeen = new Map();
  orders.forEach((o, i) => {
    const keys = [];
    const e = emailKey(o.email);
    const p = phoneKey(o.phone);
    const n = [...new Set(words(o.name))].sort().join(' ');
    if (e) keys.push(`e:${e}`);
    if (p) keys.push(`p:${p}`);
    if (n) keys.push(`n:${n}`);
    for (const k of keys) {
      if (firstSeen.has(k)) union(firstSeen.get(k), i);
      else firstSeen.set(k, i);
    }
  });

  // 3: a shorter name inside exactly one other guest's name
  const couldBe = new Map(); // order index -> [other names]
  orders.forEach((o, i) => {
    const mine = new Set(words(o.name));
    if (!mine.size) return;
    const matches = new Map(); // root -> example name
    orders.forEach((other, j) => {
      if (find(j) === find(i)) return;
      const theirs = new Set(words(other.name));
      if (theirs.size > mine.size && [...mine].every((w) => theirs.has(w))) {
        if (!matches.has(find(j))) matches.set(find(j), other.name.trim());
      }
    });
    if (matches.size === 1) union([...matches.keys()][0], i);
    else if (matches.size > 1) couldBe.set(i, [...matches.values()]);
  });

  // build the groups
  const groups = new Map();
  orders.forEach((o, i) => {
    const root = find(i);
    if (!groups.has(root)) {
      groups.set(root, { names: [], emails: [], phones: [], orders: [], items: {}, notes: [], couldBe: [] });
    }
    const g = groups.get(root);
    const name = String(o.name || '').trim();
    if (name && !g.names.some((n) => n.toLowerCase() === name.toLowerCase())) g.names.push(name);
    if (o.email && !g.emails.includes(o.email)) g.emails.push(o.email);
    if (o.phone && !g.phones.includes(o.phone)) g.phones.push(o.phone);
    if (o.notes) g.notes.push(o.notes);
    g.orders.push(o);
    for (const [id, qty] of Object.entries(o.items || {})) {
      g.items[id] = (g.items[id] || 0) + (Number(qty) || 0);
    }
    if (couldBe.has(i)) g.couldBe.push(...couldBe.get(i).filter((n) => !g.couldBe.includes(n)));
  });

  return [...groups.values()]
    .map((g) => {
      // show the fullest version of the name; list the others as "also ordered as"
      const sorted = [...g.names].sort((a, b) => words(b).length - words(a).length || b.length - a.length);
      return { ...g, name: sorted[0] || '(no name)', alsoAs: sorted.slice(1) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Plain-text version for the email
export function guestListText(groups, menu, { title = 'CNY BBQ orders by guest' } = {}) {
  const byId = Object.fromEntries(menu.map((m) => [m.id, m]));
  const order = menu.map((m) => m.id);
  const lines = [title, `${groups.length} guests, ${groups.reduce((a, g) => a + g.orders.length, 0)} orders`, ''];
  groups.forEach((g, n) => {
    lines.push(`${n + 1}. ${g.name}`);
    if (g.alsoAs.length) lines.push(`   Also ordered as: ${g.alsoAs.join(', ')}`);
    const contact = [...g.phones, ...g.emails].join(' / ');
    if (contact) lines.push(`   Contact: ${contact}`);
    const ids = Object.keys(g.items).filter((id) => g.items[id] > 0)
      .sort((a, b) => (order.indexOf(a) === -1 ? 999 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 999 : order.indexOf(b)));
    for (const id of ids) lines.push(`   ${g.items[id]} x ${byId[id] ? byId[id].name : `${id} (no longer on the menu)`}`);
    if (g.notes.length) lines.push(`   Notes: ${g.notes.join(' | ')}`);
    lines.push(`   Orders: ${g.orders.map((o) => o.id).join(', ')}`);
    if (g.couldBe.length) lines.push(`   CHECK: could be the same person as ${g.couldBe.join(' or ')}`);
    lines.push('');
  });
  return lines.join('\n');
}

// ---------------- HTML version for the email (tables) ----------------
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TH = 'style="background:#b71c1c;color:#fff;text-align:left;padding:8px 10px;border:1px solid #8e1515;font-size:14px"';
const TD = 'style="padding:6px 10px;border:1px solid #ddd;vertical-align:top;font-size:14px"';
const TDR = 'style="padding:6px 10px;border:1px solid #ddd;vertical-align:top;text-align:right;font-weight:bold;font-size:14px"';
const THR = 'style="background:#b71c1c;color:#fff;text-align:right;padding:8px 10px;border:1px solid #8e1515;font-size:14px"';
const TOTR = 'style="padding:6px 10px;border:1px solid #ddd;background:#fff4e5;font-weight:bold;font-size:14px;text-align:right"';
const TOT = 'style="padding:6px 10px;border:1px solid #ddd;background:#fff4e5;font-weight:bold;font-size:14px"';

function sortedIds(items, order) {
  const pos = (id) => (order.indexOf(id) === -1 ? 999 : order.indexOf(id));
  return Object.keys(items).filter((id) => items[id] > 0).sort((a, b) => pos(a) - pos(b));
}

export function guestListHtml(groups, menu, { title = 'CNY BBQ orders by guest' } = {}) {
  const byId = Object.fromEntries(menu.map((m) => [m.id, m]));
  const order = menu.map((m) => m.id);
  const itemName = (id) => (byId[id] ? byId[id].name : `${id} (no longer on the menu)`);
  const orderCount = groups.reduce((a, g) => a + g.orders.length, 0);

  // Table 1: one block of rows per guest
  const rows = groups.map((g, n) => {
    const ids = sortedIds(g.items, order);
    const info = [
      `<b>${n + 1}. ${esc(g.name)}</b>`,
      g.alsoAs.length ? `<br><span style="color:#666;font-size:12px">Also ordered as: ${esc(g.alsoAs.join(', '))}</span>` : '',
      g.phones.length || g.emails.length ? `<br><span style="color:#666;font-size:12px">${esc([...g.phones, ...g.emails].join(' / '))}</span>` : '',
      g.notes.length ? `<br><span style="font-size:12px">Notes: ${esc(g.notes.join(' | '))}</span>` : '',
      g.couldBe.length ? `<br><span style="color:#b26a00;font-size:12px;font-weight:bold">CHECK: could be ${esc(g.couldBe.join(' or '))}</span>` : '',
    ].join('');
    const span = ids.length + 1;
    const itemRows = ids.map((id, i) =>
      `<tr>${i === 0 ? `<td ${TD} rowspan="${span}">${info}</td>` : ''}<td ${TD}>${esc(itemName(id))}</td><td ${TDR}>${g.items[id]}</td></tr>`);
    if (!itemRows.length) itemRows.push(`<tr><td ${TD} rowspan="${span}">${info}</td><td ${TD} colspan="2">(nothing)</td></tr>`);
    itemRows.push(`<tr><td ${TOT} colspan="2">Total: ${esc(describeCounts(countByType(g.items, byId)))}</td></tr>`);
    return itemRows.join('');
  }).join('');

  // Table 2: everything added up, for prep
  const all = {};
  groups.forEach((g) => Object.entries(g.items).forEach(([id, q]) => { all[id] = (all[id] || 0) + (Number(q) || 0); }));
  const totalRows = sortedIds(all, order)
    .map((id) => `<tr><td ${TD}>${esc(itemName(id))}</td><td ${TDR}>${all[id]}</td></tr>`).join('');

  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#222;max-width:760px">
<h2 style="margin:0 0 4px">${esc(title)}</h2>
<p style="margin:0 0 16px;color:#555">${groups.length} guests, ${orderCount} orders. Orders under the same email, phone number or name (e.g. "Grace" and "Grace Tan") are combined.</p>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;margin-bottom:24px">
<tr><th ${TH}>Guest</th><th ${TH}>Item</th><th ${THR}>Qty</th></tr>
${rows}
</table>
<h3 style="margin:0 0 8px">All items ordered</h3>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%">
<tr><th ${TH}>Item</th><th ${THR}>Total</th></tr>
${totalRows}
<tr><td ${TOT}>Overall</td><td ${TOTR}>${esc(describeCounts(countByType(all, byId)))}</td></tr>
</table>
</div>`;
}
