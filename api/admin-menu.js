// POST /api/admin-menu  (admin password required)
//   { action: 'save', item: {...}, photo?: { data: base64, mimeType, filename } }  -> add or edit an item
//   { action: 'delete', id }                                                          -> delete an item
import { allowMethods, getBody, passwordMatches } from './_lib/http.js';
import { callSheet, sheetsConfigured } from './_lib/sheets.js';
import { getLiveMenu, cleanItemInput, normaliseItem } from './_lib/menu.js';

const MAX_PHOTO_BASE64 = 3_500_000; // about 2.5 MB; the admin page shrinks photos well below this

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  res.setHeader('Cache-Control', 'no-store');
  if (!passwordMatches(req.headers['x-admin-password'], process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }
  if (!sheetsConfigured()) {
    return res.status(500).json({ ok: false, error: 'Google Sheet storage is not set up, so the menu cannot be edited.' });
  }

  const body = getBody(req);
  try {
    const { items } = await getLiveMenu();

    if (body.action === 'delete') {
      const id = String(body.id || '');
      if (!items.some((m) => m.id === id)) return res.status(404).json({ ok: false, error: 'Item not found.' });
      await callSheet({ action: 'deleteItem', id });
      return res.status(200).json({ ok: true });
    }

    if (body.action === 'save') {
      const raw = body.item || {};
      const existing = raw.id ? items.find((m) => m.id === raw.id) : null;
      if (raw.id && !existing) return res.status(404).json({ ok: false, error: 'Item not found (it may have been deleted).' });

      // upload a new photo first, then save its address with the item
      if (body.photo && body.photo.data) {
        const data = String(body.photo.data);
        if (data.length > MAX_PHOTO_BASE64) return res.status(413).json({ ok: false, error: 'Photo is too large.' });
        if (!/^image\/(jpeg|png|webp|gif)$/.test(body.photo.mimeType || '')) {
          return res.status(400).json({ ok: false, error: 'Photo must be a JPG, PNG, WebP or GIF.' });
        }
        const up = await callSheet({
          action: 'uploadPhoto',
          data,
          mimeType: body.photo.mimeType,
          filename: String(body.photo.filename || 'menu-photo.jpg').slice(0, 80),
        }, { timeoutMs: 45000 });
        raw.image = up.url;
      }

      const { item, errors } = cleanItemInput(raw, existing);
      if (errors.length) return res.status(400).json({ ok: false, error: errors.join(' ') });
      const saved = await callSheet({ action: 'saveItem', item });
      return res.status(200).json({ ok: true, item: normaliseItem(saved.item || item) });
    }

    return res.status(400).json({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    console.error('Admin menu change failed:', err);
    return res.status(502).json({ ok: false, error: err.message });
  }
}
