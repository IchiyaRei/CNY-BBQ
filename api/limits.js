// GET  /api/limits  -> current per-order limits for every item (public: the order form needs them)
// POST /api/limits  -> host saves new limits (needs the admin password)
import { MENU, DEFAULT_MAX_PER_ORDER } from '../src/data/menu.js';
import { allowMethods, getBody, passwordMatches } from './_lib/http.js';
import { sheetsConfigured, saveLimitsToSheet } from './_lib/sheets.js';
import { getOverrides, cleanOverrides, effectiveLimits, forgetCachedLimits } from './_lib/limits.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const overrides = await getOverrides();
      return res.status(200).json({
        ok: true,
        limits: effectiveLimits(overrides),
        overrides,
        defaultMax: DEFAULT_MAX_PER_ORDER,
        editable: sheetsConfigured(),
      });
    } catch (err) {
      console.error('Read limits failed:', err);
      // Still answer with the starting limits so ordering keeps working
      return res.status(200).json({
        ok: true,
        limits: effectiveLimits({}),
        overrides: {},
        defaultMax: DEFAULT_MAX_PER_ORDER,
        editable: false,
        warning: 'Could not read saved limits; using the starting limits.',
      });
    }
  }

  // POST: save
  if (!passwordMatches(req.headers['x-admin-password'], process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }
  if (!sheetsConfigured()) {
    return res.status(500).json({ ok: false, error: 'Google Sheet storage is not set up, so limits cannot be saved.' });
  }
  const overrides = cleanOverrides(getBody(req).limits);
  const names = Object.fromEntries(MENU.map((m) => [m.id, m.name]));
  try {
    await saveLimitsToSheet(overrides, names);
    forgetCachedLimits();
    return res.status(200).json({ ok: true, limits: effectiveLimits(overrides), overrides });
  } catch (err) {
    console.error('Save limits failed:', err);
    return res.status(502).json({ ok: false, error: err.message });
  }
}
