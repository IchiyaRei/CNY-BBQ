// The live menu lives in the Google Sheet ("Menu" tab). The starting menu in
// src/data/menu.js is copied in the first time, and used if the sheet is unreachable.
import { STARTING_MENU, DEFAULT_MAX_PER_ORDER, TYPES, typeInfo, defaultCategory } from '../../src/data/menu.js';
import { callSheet, sheetsConfigured } from './sheets.js';
import { cleanText } from './http.js';

const TEXT_LIMITS = {
  name: 80, zh: 40, ja: 60, category: 40, description: 1000, onStick: 200, seasoning: 200, pieceLabel: 60, image: 600,
};

function toInt(value, { min = 0, max = 99999 } = {}) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

function toTags(value) {
  const list = Array.isArray(value) ? value : String(value || '').split(',');
  return list.map((t) => cleanText(String(t), 30)).filter(Boolean).slice(0, 8);
}

// Sheet row -> the item shape the website uses
export function normaliseItem(row) {
  return {
    id: String(row.id),
    type: TYPES[row.type] ? row.type : 'food',
    category: String(row.category || defaultCategory(TYPES[row.type] ? row.type : 'food')),
    name: String(row.name || row.id),
    zh: String(row.zh || ''),
    ja: String(row.ja || ''),
    description: String(row.description || ''),
    onStick: String(row.onStick || ''),
    seasoning: String(row.seasoning || ''),
    tags: toTags(row.tags),
    piecesPerStick: toInt(row.piecesPerStick, { min: 1, max: 999 }) ?? 1,
    pieceLabel: String(row.pieceLabel || typeInfo(row.type).pieceLabel),
    maxPerOrder: toInt(row.maxPerOrder, { max: 999 }) ?? DEFAULT_MAX_PER_ORDER,
    stock: toInt(row.stock),
    image: String(row.image || '') || null,
    sort: toInt(row.sort, { max: 1e9 }) ?? 0,
  };
}

// Starting menu in the sheet's format (used to fill an empty Menu tab)
function seedRows() {
  return STARTING_MENU.map((m) => ({
    ...m,
    tags: (m.tags || []).join(', '),
    stock: m.stock ?? '',
    image: m.image || '',
  }));
}

// { items, left: {id: n | null}, ordered: {id: n}, live: bool }
export async function getLiveMenu() {
  if (!sheetsConfigured()) {
    return { items: STARTING_MENU.map(normaliseItem), ordered: {}, left: {}, live: false };
  }
  const data = await callSheet({ action: 'getMenu', seed: seedRows() });
  const items = (data.items || []).map(normaliseItem);
  const ordered = data.ordered || {};
  const left = {};
  for (const item of items) {
    left[item.id] = item.stock === null ? null : Math.max(0, item.stock - (Number(ordered[item.id]) || 0));
  }
  return { items, ordered, left, live: true };
}

function makeId(name) {
  const slug = String(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
  return `${slug || 'item'}-${Math.random().toString(36).slice(2, 6)}`;
}

// Admin form -> a clean item for the sheet. Returns { item, errors }
export function cleanItemInput(raw, existing) {
  const errors = [];
  const t = (k) => cleanText(raw[k], TEXT_LIMITS[k]);
  const item = {
    id: existing ? existing.id : makeId(raw.name || 'item'),
    type: TYPES[raw.type] ? raw.type : 'food',
    category: t('category'),
    name: t('name'),
    zh: t('zh'),
    ja: t('ja'),
    description: t('description'),
    onStick: t('onStick'),
    seasoning: t('seasoning'),
    tags: toTags(raw.tags).join(', '),
    piecesPerStick: toInt(raw.piecesPerStick, { min: 1, max: 999 }) ?? 1,
    pieceLabel: t('pieceLabel'),
    maxPerOrder: toInt(raw.maxPerOrder, { max: 999 }),
    stock: toInt(raw.stock),
    image: t('image'),
    sort: toInt(raw.sort, { max: 1e9 }),
  };
  if (!item.name) errors.push('Name is required.');
  if (!item.description) errors.push('Description is required.');
  if (!item.category) item.category = defaultCategory(item.type);
  if (!item.pieceLabel) item.pieceLabel = typeInfo(item.type).pieceLabel;
  if (item.maxPerOrder === null) item.maxPerOrder = DEFAULT_MAX_PER_ORDER;
  if (raw.stock !== '' && raw.stock !== null && raw.stock !== undefined && item.stock === null) {
    errors.push('Stock must be a whole number, or empty for unlimited.');
  }
  if (item.image && !/^(\/images\/|https:\/\/)/.test(item.image)) errors.push('Photo address must start with https:// or /images/.');
  // the sheet stores empty numbers as blanks
  return { item: { ...item, stock: item.stock ?? '', sort: item.sort ?? '' }, errors };
}
