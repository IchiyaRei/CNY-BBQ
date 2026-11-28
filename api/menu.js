// GET /api/menu -> the live menu, and how many of each stock-tracked item are left.
// Public: the menu and order pages need it.
import { allowMethods } from './_lib/http.js';
import { getLiveMenu } from './_lib/menu.js';
import { STARTING_MENU } from '../src/data/menu.js';
import { normaliseItem } from './_lib/menu.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { items, left, live } = await getLiveMenu();
    return res.status(200).json({ ok: true, items, left, live });
  } catch (err) {
    console.error('Read menu failed:', err);
    // Still show the starting menu; ordering will refuse until the sheet is back
    return res.status(200).json({
      ok: true,
      items: STARTING_MENU.map(normaliseItem),
      left: {},
      live: false,
      warning: 'Could not reach the Google Sheet; showing the starting menu.',
    });
  }
}
