// Browser storage helpers. Storage can be unavailable (private mode, blocked),
// so every read and write is wrapped and falls back quietly.

export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

// A guest's own past orders, remembered on their device only
const MY_ORDERS_KEY = 'cny-bbq-my-orders';

export function getMyOrders() {
  const list = readJSON(MY_ORDERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveMyOrder(order) {
  writeJSON(MY_ORDERS_KEY, [order, ...getMyOrders()].slice(0, 20));
}
