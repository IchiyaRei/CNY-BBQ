// Groups orders by guest, so "Grace" and "Grace Tan" end up as one person.
// Plain JavaScript: used by the admin page AND the server (for the emailed list).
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
