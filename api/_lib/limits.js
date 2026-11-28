// Order limits saved from the admin page, with a short cache so every order
// doesn't have to wait on Google. Falls back to the starting limits in menu.js.
import { MENU, MENU_BY_ID, limitFor } from '../../src/data/menu.js';
import { sheetsConfigured, getLimitsFromSheet } from './sheets.js';

const CACHE_MS = 20_000;
let cache = { at: 0, overrides: null };

export function cleanOverrides(raw) {
  const clean = {};
  for (const [id, value] of Object.entries(raw || {})) {
    if (!MENU_BY_ID[id] || value === '' || value === null || value === undefined) continue;
    const n = Number(value);
    if (Number.isInteger(n) && n >= 0 && n <= 999) clean[id] = n;
  }
  return clean;
}

export async function getOverrides({ fresh = false } = {}) {
  if (!sheetsConfigured()) return {};
  if (!fresh && cache.overrides && Date.now() - cache.at < CACHE_MS) return cache.overrides;
  const overrides = cleanOverrides(await getLimitsFromSheet());
  cache = { at: Date.now(), overrides };
  return overrides;
}

export function forgetCachedLimits() {
  cache = { at: 0, overrides: null };
}

export function effectiveLimits(overrides) {
  return Object.fromEntries(MENU.map((item) => [item.id, limitFor(item, overrides)]));
}
