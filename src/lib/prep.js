import { countByType } from '../data/menu.js';

// Totals per menu item across all orders, for the host's prep list.
// menu = live items, left = {id: n | null}
export function prepList(orders, menu, left = {}) {
  return menu.map((item) => {
    const sticks = orders.reduce((sum, o) => sum + (Number(o.items?.[item.id]) || 0), 0);
    return {
      item,
      sticks,
      pieces: sticks * (item.piecesPerStick || 1),
      stock: item.stock,
      left: left[item.id] ?? null,
    };
  });
}

export function orderTotal(order) {
  return Object.values(order.items || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}

function csvCell(value) {
  const text = String(value ?? '');
  // Quote everything; also stop spreadsheet apps treating text as a formula
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function ordersToCsv(orders, menu) {
  const byId = Object.fromEntries(menu.map((m) => [m.id, m]));
  const header = ['Order ID', 'Submitted', 'Name', 'Email', 'Phone', 'Notes', ...menu.map((m) => m.name), 'Total sticks', 'Total drinks'];
  const rows = orders.map((o) => [
    o.id, o.submitted, o.name, o.email, o.phone, o.notes,
    ...menu.map((m) => o.items?.[m.id] || 0),
    countByType(o.items, byId).sticks,
    countByType(o.items, byId).drinks,
  ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}
