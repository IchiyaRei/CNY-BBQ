import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Box, TextField, Button, Paper, Alert, Table, TableHead, TableBody, TableRow,
  TableCell, TableContainer, Chip, CircularProgress, Stack, Dialog, DialogTitle, DialogContent,
  DialogActions, MenuItem, Autocomplete, Divider,
} from '@mui/material';
import {
  FOOD_CATEGORIES, DEFAULT_MAX_PER_ORDER, TYPES, TYPE_ORDER, TABS, altName, countByType, describeCounts, isWide, typeInfo, defaultCategory,
} from '../data/menu.js';
import { getJSON, postJSON } from '../lib/api.js';
import { prepList, orderTotal, ordersToCsv } from '../lib/prep.js';
import { groupGuests } from '../lib/guests.js';
import { useMenu } from '../lib/menu.jsx';

const PW_KEY = 'cny-bbq-admin-pw';

function readSessionPassword() {
  try {
    return window.sessionStorage.getItem(PW_KEY) || '';
  } catch {
    return '';
  }
}

// ------------------------------ small pieces ------------------------------
function Stat({ label, value }) {
  return (
    <Paper sx={{ p: 2, flex: '1 1 140px' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h3" color="secondary.main">{value}</Typography>
    </Paper>
  );
}

function Thumb({ item, size = 44 }) {
  const onWhite = !isWide(item);
  return (
    <Box sx={{ width: size * 1.6, height: size, bgcolor: onWhite ? '#fff' : '#000', borderRadius: 1, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {item.image ? (
        <Box component="img" src={item.image} alt="" referrerPolicy="no-referrer" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      ) : (
        <Typography variant="caption" color={onWhite ? 'grey.600' : 'text.secondary'}>No photo</Typography>
      )}
    </Box>
  );
}

function Section({ id, title, action, children }) {
  return (
    <Box id={id} sx={{ mb: 6, scrollMarginTop: 72 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Typography variant="h3">{title}</Typography>
        {action}
      </Box>
      {children}
    </Box>
  );
}

// Shrinks a photo in the browser before upload (max 1600 px, JPG), so uploads stay small and fast
async function shrinkPhoto(file, maxSide = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not read that image. Try a JPG or PNG.'));
      i.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; // transparent PNGs get a white background
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return {
      data: dataUrl.split(',')[1],
      mimeType: 'image/jpeg',
      filename: `${file.name.replace(/\.[^.]+$/, '') || 'menu-photo'}.jpg`,
      preview: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// --------------------------- add / edit item dialog ---------------------------
const EMPTY_FORM = {
  type: 'food', category: '', name: '', zh: '', ja: '', description: '', onStick: '', seasoning: '',
  tags: '', piecesPerStick: '1', pieceLabel: '', maxPerOrder: String(DEFAULT_MAX_PER_ORDER), stock: '', sort: '', image: '',
};

function toForm(item) {
  if (!item) return EMPTY_FORM;
  return {
    type: item.type, category: item.category || '', name: item.name || '', zh: item.zh || '', ja: item.ja || '',
    description: item.description || '', onStick: item.onStick || '', seasoning: item.seasoning || '',
    tags: (item.tags || []).join(', '), piecesPerStick: String(item.piecesPerStick ?? 1), pieceLabel: item.pieceLabel || '',
    maxPerOrder: String(item.maxPerOrder ?? DEFAULT_MAX_PER_ORDER), stock: item.stock === null || item.stock === undefined ? '' : String(item.stock),
    sort: item.sort === undefined || item.sort === null ? '' : String(item.sort), image: item.image || '',
  };
}

const TAG_SUGGESTIONS = ['Spicy', 'No Sugar', 'Less Sugar', 'Premium', 'Popular', 'Limited', 'Vegetarian', 'Contains Nuts', '18+', 'Alcoholic'];
const splitTags = (text) => String(text || '').split(',').map((t) => t.trim()).filter(Boolean);

function ItemDialog({ open, item, ordered, categories, password, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState({ state: 'idle', text: '' });

  useEffect(() => {
    if (open) {
      setForm(toForm(item));
      setPhoto(null);
      setStatus({ state: 'idle', text: '' });
    }
  }, [open, item]);

  const info = typeInfo(form.type);
  const isBBQ = form.type === 'food';
  const EXAMPLES = {
    food: { onStick: 'e.g. 3 to 4 thigh cubes', seasoning: 'e.g. Salt, or tare glaze', pieceLabel: 'e.g. thigh cubes, wings' },
    soup: { onStick: 'e.g. 1 pot, serves 4', seasoning: 'e.g. Mild, or Spicy', pieceLabel: 'e.g. pots' },
    hotpot: { onStick: 'e.g. 1 plate (about 150 g)', seasoning: 'e.g. Cook 2 to 3 minutes', pieceLabel: 'e.g. plates, portions' },
    snack: { onStick: 'e.g. 1 pack (100 g)', seasoning: 'e.g. Roasted, salted', pieceLabel: 'e.g. packs' },
    drink: { onStick: 'e.g. 1 can (320 ml)', seasoning: 'e.g. Served chilled', pieceLabel: 'e.g. cans, packets' },
  }[form.type] || {};
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  // switching type also switches the category to that type's default, unless one was typed in
  const changeType = (e) => {
    const type = e.target.value;
    setForm((f) => {
      const wasDefault = !f.category || f.category === defaultCategory(f.type) || (f.type === 'food' && FOOD_CATEGORIES.includes(f.category));
      return { ...f, type, category: wasDefault ? (type === 'food' ? '' : defaultCategory(type)) : f.category };
    });
  };
  const setNum = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value.replace(/[^0-9]/g, '').slice(0, 5) }));

  const pickPhoto = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      setStatus({ state: 'idle', text: '' });
      setPhoto(await shrinkPhoto(file));
    } catch (err) {
      setStatus({ state: 'error', text: err.message });
    }
  };

  const save = async () => {
    if (!form.name.trim()) return setStatus({ state: 'error', text: 'Please enter a name.' });
    if (!form.description.trim()) return setStatus({ state: 'error', text: 'Please enter a description.' });
    if (form.stock !== '' && ordered > Number(form.stock)) {
      const ok = window.confirm(
        `${ordered} have already been ordered, which is more than the new stock of ${form.stock}. ` +
          'Existing orders stay; nobody else can order this item. Save anyway?'
      );
      if (!ok) return;
    }
    setStatus({ state: 'saving', text: photo ? 'Uploading photo and saving...' : 'Saving...' });
    const result = await postJSON(
      '/api/admin-menu',
      { action: 'save', item: { ...form, id: item ? item.id : undefined }, photo: photo ? { data: photo.data, mimeType: photo.mimeType, filename: photo.filename } : undefined },
      { 'x-admin-password': password }
    );
    if (!result.ok) return setStatus({ state: 'error', text: result.error });
    onSaved(result.item);
  };

  const previewItem = { type: form.type, name: form.name, image: photo ? photo.preview : form.image };
  const catOptions = isBBQ ? categories : [defaultCategory(form.type)];

  return (
    <Dialog open={open} onClose={status.state === 'saving' ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle>{item ? `Edit ${item.name}` : 'Add a menu item'}</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField select label="Type" value={form.type} onChange={changeType} helperText="Decides which menu tab it appears on">
            {TYPE_ORDER.map((t) => (
              <MenuItem key={t} value={t}>
                {TYPES[t].label} ({TABS.find((tab) => tab.id === TYPES[t].tab).label} tab)
              </MenuItem>
            ))}
          </TextField>
          <Autocomplete
            freeSolo
            options={catOptions}
            value={form.category}
            onInputChange={(_, v) => setForm((f) => ({ ...f, category: v }))}
            renderInput={(params) => <TextField {...params} label="Category" helperText="Pick one or type a new one" />}
          />
          <TextField label="Name (English) *" value={form.name} onChange={set('name')} inputProps={{ maxLength: 80 }} />
          <TextField label="Chinese name (optional)" value={form.zh} onChange={set('zh')} inputProps={{ maxLength: 40 }} />
          <TextField label="Japanese name (optional)" value={form.ja} onChange={set('ja')} inputProps={{ maxLength: 60 }} helperText="Roman letters, e.g. Tebasaki" />
          <Autocomplete
            multiple
            freeSolo
            autoSelect
            options={TAG_SUGGESTIONS}
            value={splitTags(form.tags)}
            onChange={(_, list) => setForm((f) => ({ ...f, tags: [...new Set(list.map((t) => t.trim()).filter(Boolean))].slice(0, 8).join(', ') }))}
            renderTags={(list, getTagProps) =>
              list.map((tag, i) => <Chip size="small" label={tag} {...getTagProps({ index: i })} key={tag} />)
            }
            renderInput={(params) => (
              <TextField {...params} label="Tags (optional)" helperText="Pick from the list, or type one and press Enter. Click × to remove." />
            )}
          />
          <TextField
            label="Description *"
            value={form.description}
            onChange={set('description')}
            multiline
            minRows={3}
            inputProps={{ maxLength: 1000 }}
            sx={{ gridColumn: { sm: '1 / -1' } }}
          />
          <TextField label={info.fields.onStick} value={form.onStick} onChange={set('onStick')} helperText={EXAMPLES.onStick} />
          <TextField label={info.fields.seasoning} value={form.seasoning} onChange={set('seasoning')} helperText={EXAMPLES.seasoning} />
          <TextField label={isBBQ ? 'Pieces per stick' : `Count per ${info.one}`} value={form.piecesPerStick} onChange={setNum('piecesPerStick')} inputProps={{ inputMode: 'numeric' }} helperText="For the prep list" />
          <TextField label="Piece label" value={form.pieceLabel} onChange={set('pieceLabel')} helperText={EXAMPLES.pieceLabel} />
          <TextField label="Max per order" value={form.maxPerOrder} onChange={setNum('maxPerOrder')} inputProps={{ inputMode: 'numeric' }} helperText="0 = not available" />
          <TextField
            label="Stock for the whole event"
            value={form.stock}
            onChange={setNum('stock')}
            inputProps={{ inputMode: 'numeric' }}
            helperText={`Empty = unlimited. Ordered so far: ${ordered || 0}${form.stock !== '' ? `, left: ${Math.max(0, Number(form.stock) - (ordered || 0))}` : ''}`}
          />
          <TextField label="Position (optional)" value={form.sort} onChange={setNum('sort')} inputProps={{ inputMode: 'numeric' }} helperText="Smaller number = earlier on the menu" />
          <Box />
          <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
            <Typography variant="body2" sx={{ mb: 1 }}>Photo</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
              <Thumb item={previewItem} size={90} />
              <Stack spacing={1}>
                <Button variant="outlined" color="secondary" component="label">
                  {previewItem.image ? 'Change photo' : 'Upload photo'}
                  <input hidden type="file" accept="image/*" onChange={pickPhoto} />
                </Button>
                {(photo || form.image) && (
                  <Button size="small" color="inherit" onClick={() => { setPhoto(null); setForm((f) => ({ ...f, image: '' })); }}>
                    Remove photo
                  </Button>
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Skewers look best as a wide photo on a dark background; drinks on white. The photo is shrunk automatically.
              </Typography>
            </Stack>
          </Box>
        </Box>
        {status.text && (
          <Alert severity={status.state === 'error' ? 'error' : 'info'} sx={{ mt: 2 }}>{status.text}</Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose} disabled={status.state === 'saving'}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={status.state === 'saving'}>
          {status.state === 'saving' ? 'Saving...' : item ? 'Save changes' : 'Add item'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ------------------------------- menu items -------------------------------
function MenuItemsSection({ menu, left, orderedById, password, onSaved, onDeleted }) {
  const [editing, setEditing] = useState(null); // null = closed, {} = new, item = edit
  const [deleting, setDeleting] = useState(null);
  const [status, setStatus] = useState({ state: 'idle', text: '' });
  const categories = useMemo(
    () => [...new Set([...FOOD_CATEGORIES, ...menu.filter((m) => m.type === 'food').map((m) => m.category)])],
    [menu]
  );

  const doDelete = async () => {
    setStatus({ state: 'saving', text: 'Deleting...' });
    const result = await postJSON('/api/admin-menu', { action: 'delete', id: deleting.id }, { 'x-admin-password': password });
    if (!result.ok) return setStatus({ state: 'error', text: result.error });
    setStatus({ state: 'done', text: `${deleting.name} deleted.` });
    onDeleted(deleting.id);
    setDeleting(null);
  };

  return (
    <Section
      id="menu-items"
      title="Menu items"
      action={<Button variant="contained" onClick={() => setEditing({})}>Add item</Button>}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Changes go live straight away. Stock is the total for the whole event; orders are refused once it runs out.
        Deleting an order row in the Google Sheet gives its stock back.
      </Typography>
      {status.text && (
        <Alert severity={status.state === 'error' ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setStatus({ state: 'idle', text: '' })}>
          {status.text}
        </Alert>
      )}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="right">Max / order</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Ordered</TableCell>
              <TableCell align="right">Left</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {menu.map((m) => {
              const l = left[m.id] ?? null;
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Thumb item={m} />
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{m.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{altName(m) || ' '}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{typeInfo(m.type).label}</Typography>
                    <Typography variant="caption" color="text.secondary">{m.category}</Typography>
                    {m.tags && m.tags.length > 0 && (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                        {m.tags.map((t) => <Chip key={t} label={t} size="small" variant="outlined" />)}
                      </Stack>
                    )}
                  </TableCell>
                  <TableCell align="right">{m.maxPerOrder === 0 ? <Chip size="small" label="Off" /> : m.maxPerOrder}</TableCell>
                  <TableCell align="right">{m.stock === null ? '∞' : m.stock}</TableCell>
                  <TableCell align="right">{orderedById[m.id] || 0}</TableCell>
                  <TableCell align="right">
                    {l === null ? '-' : l === 0 ? <Chip size="small" color="error" label="Sold out" /> : <b>{l}</b>}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Button size="small" onClick={() => setEditing(m)}>Edit</Button>
                    <Button size="small" color="error" onClick={() => setDeleting(m)}>Delete</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <ItemDialog
        open={editing !== null}
        item={editing && editing.id ? editing : null}
        ordered={editing && editing.id ? orderedById[editing.id] || 0 : 0}
        categories={categories}
        password={password}
        onClose={() => setEditing(null)}
        onSaved={(saved) => {
          setEditing(null);
          setStatus({ state: 'done', text: `${saved.name} saved.` });
          onSaved(saved);
        }}
      />

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        <DialogTitle>Delete {deleting?.name}?</DialogTitle>
        <DialogContent>
          <Typography>
            It disappears from the menu straight away. Orders already placed keep it, and show it as
            &quot;no longer on the menu&quot;. This can&apos;t be undone (you can add it again later).
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={doDelete} disabled={status.state === 'saving'}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Section>
  );
}

// ------------------------------- by guest -------------------------------
function GuestsSection({ orders, menu, password }) {
  const [status, setStatus] = useState({ state: 'idle', text: '' });
  const [confirming, setConfirming] = useState(false);
  const byId = useMemo(() => Object.fromEntries(menu.map((m) => [m.id, m])), [menu]);
  const groups = useMemo(() => groupGuests([...orders].reverse()), [orders]);
  const flagged = groups.filter((g) => g.couldBe.length).length;
  const merged = groups.filter((g) => g.alsoAs.length);

  const emailList = async () => {
    setConfirming(false);
    setStatus({ state: 'sending', text: 'Sending...' });
    const result = await postJSON('/api/admin-summary', {}, { 'x-admin-password': password });
    setStatus(result.ok
      ? { state: 'done', text: `Sent to ${result.sentTo} (${result.guests} guests).` }
      : { state: 'error', text: result.error });
  };

  return (
    <Section
      id="by-guest"
      title={`By guest (${groups.length})`}
      action={
        <Button variant="contained" onClick={() => setConfirming(true)} disabled={status.state === 'sending' || !orders.length}>
          {status.state === 'sending' ? 'Sending...' : 'Email me this list'}
        </Button>
      }
    >
      <Dialog open={confirming} onClose={() => setConfirming(false)} fullWidth maxWidth="sm">
        <DialogTitle>Email the order list?</DialogTitle>
        <DialogContent dividers>
          <Typography gutterBottom>
            This emails you a table of every item ordered, grouped by guest: {groups.length} guest{groups.length === 1 ? '' : 's'} from {orders.length} order{orders.length === 1 ? '' : 's'}, plus the total of each item.
          </Typography>
          {merged.length > 0 && (
            <>
              <Typography fontWeight={700} sx={{ mt: 1.5 }}>Names combined as one person:</Typography>
              {merged.map((g) => (
                <Typography key={g.orders[0].id} variant="body2">{g.name} = {g.alsoAs.join(', ')}</Typography>
              ))}
            </>
          )}
          {flagged > 0 && (
            <Alert severity="warning" sx={{ mt: 1.5 }}>
              {flagged} name(s) could match more than one guest, so they're kept separate and marked CHECK in the email.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={emailList}>Send email</Button>
        </DialogActions>
      </Dialog>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Each guest&apos;s orders combined. Orders count as the same person when they share an email or phone number,
        or when one name is inside exactly one other guest&apos;s name (&quot;Grace&quot; = &quot;Grace Tan&quot;).
        {flagged ? ` ${flagged} name(s) could match more than one guest, so they're kept separate and marked CHECK.` : ''}
      </Typography>
      {status.text && (
        <Alert severity={status.state === 'error' ? 'error' : 'success'} sx={{ mb: 2 }}>{status.text}</Alert>
      )}
      {groups.length === 0 ? (
        <Typography color="text.secondary">No orders yet.</Typography>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {groups.map((g) => (
            <Paper key={g.orders[0].id} sx={{ p: 2 }}>
              <Typography fontWeight={700}>{g.name}</Typography>
              {g.alsoAs.length > 0 && (
                <Typography variant="caption" color="text.secondary" component="div">Also ordered as: {g.alsoAs.join(', ')}</Typography>
              )}
              {(g.phones.length > 0 || g.emails.length > 0) && (
                <Typography variant="caption" color="text.secondary" component="div">{[...g.phones, ...g.emails].join(' / ')}</Typography>
              )}
              <Divider sx={{ my: 1 }} />
              {menu.filter((m) => g.items[m.id]).map((m) => (
                <Typography key={m.id} variant="body2">{g.items[m.id]} × {m.name}</Typography>
              ))}
              {Object.keys(g.items).filter((id) => !byId[id]).map((id) => (
                <Typography key={id} variant="body2" color="text.secondary">{g.items[id]} × {id} (no longer on the menu)</Typography>
              ))}
              <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                {describeCounts(countByType(g.items, byId))}
              </Typography>
              {g.notes.length > 0 && <Typography variant="body2" sx={{ mt: 0.5 }}>Notes: {g.notes.join(' | ')}</Typography>}
              <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                Orders: {g.orders.map((o) => o.id).join(', ')}
              </Typography>
              {g.couldBe.length > 0 && (
                <Alert severity="warning" sx={{ mt: 1, py: 0 }}>CHECK: could be the same person as {g.couldBe.join(' or ')}</Alert>
              )}
            </Paper>
          ))}
        </Box>
      )}
    </Section>
  );
}

// ------------------------------- prep lists -------------------------------
function PrepTable({ title, rows, qtyLabel }) {
  return (
    <>
      <Typography variant="h4" gutterBottom>{title}</Typography>
      <TableContainer component={Paper} sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell align="right">{qtyLabel}</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Left</TableCell>
              <TableCell>To prepare</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(({ item, sticks, pieces, stock, left }) => (
              <TableRow key={item.id} sx={{ opacity: sticks ? 1 : 0.5 }}>
                <TableCell>{item.name}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>{sticks}</TableCell>
                <TableCell align="right">{stock === null ? '∞' : stock}</TableCell>
                <TableCell align="right">{left === null ? '-' : left}</TableCell>
                <TableCell>{sticks ? `${pieces} ${item.pieceLabel}` : '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

// --------------------------------- login ---------------------------------
function Login({ onLogin, error, loading }) {
  const [pw, setPw] = useState('');
  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper component="form" sx={{ p: 3 }} onSubmit={(e) => { e.preventDefault(); onLogin(pw); }}>
        <Typography variant="h3" gutterBottom>Host login</Typography>
        <TextField fullWidth type="password" label="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} margin="normal" autoFocus />
        {error && <Alert severity="error" sx={{ my: 1 }}>{error}</Alert>}
        <Button type="submit" variant="contained" fullWidth sx={{ mt: 1 }} disabled={!pw || loading}>
          {loading ? 'Checking...' : 'Log in'}
        </Button>
      </Paper>
    </Container>
  );
}

// --------------------------------- page ---------------------------------
export default function Admin() {
  const menuCtx = useMenu();
  const [password, setPassword] = useState(readSessionPassword);
  const [data, setData] = useState(null); // { orders, menu, left }
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async (pw) => {
    setLoading(true);
    setError('');
    const result = await getJSON('/api/orders', { 'x-admin-password': pw });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      if (result.status === 401) {
        setPassword('');
        setData(null);
        try { window.sessionStorage.removeItem(PW_KEY); } catch { /* ignore */ }
      }
      return;
    }
    setPassword(pw);
    try { window.sessionStorage.setItem(PW_KEY, pw); } catch { /* ignore */ }
    setData({ orders: result.orders, menu: result.menu, left: result.left || {} });
    setUpdatedAt(new Date());
  }, []);

  useEffect(() => {
    if (password && !data) load(password);
    // only on first visit with a remembered password
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const orders = data ? data.orders : [];
  const menu = data ? data.menu : [];
  const byId = useMemo(() => Object.fromEntries(menu.map((m) => [m.id, m])), [menu]);
  const prep = useMemo(() => (data ? prepList(orders, menu, data.left) : []), [data, orders, menu]);
  const orderedById = useMemo(() => Object.fromEntries(prep.map((p) => [p.item.id, p.sticks])), [prep]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => [o.id, o.name, o.email, o.phone, o.notes].join(' ').toLowerCase().includes(q));
  }, [orders, search]);

  const refreshAll = () => {
    load(password);
    menuCtx.reload();
  };

  // After an edit, update the dashboard straight away (no waiting for the Google Sheet),
  // then re-read everything in the background so the numbers are exact.
  const itemSaved = (saved) => {
    setData((d) => {
      if (!d) return d;
      const exists = d.menu.some((m) => m.id === saved.id);
      const nextMenu = exists ? d.menu.map((m) => (m.id === saved.id ? saved : m)) : [...d.menu, saved];
      const nextLeft = { ...d.left };
      if (saved.stock === null || saved.stock === undefined) nextLeft[saved.id] = null;
      else nextLeft[saved.id] = Math.max(0, saved.stock - (orderedById[saved.id] || 0));
      return { ...d, menu: nextMenu, left: nextLeft };
    });
    refreshAll();
  };

  const itemDeleted = (id) => {
    setData((d) => (d ? { ...d, menu: d.menu.filter((m) => m.id !== id) } : d));
    refreshAll();
  };

  const downloadCsv = () => {
    const blob = new Blob(['﻿' + ordersToCsv(orders, menu)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cny-bbq-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const logout = () => {
    try { window.sessionStorage.removeItem(PW_KEY); } catch { /* ignore */ }
    setPassword('');
    setData(null);
  };

  if (!data) {
    if (password && loading) {
      return <Box sx={{ py: 10, textAlign: 'center' }}><CircularProgress color="secondary" /></Box>;
    }
    return <Login onLogin={load} error={error} loading={loading} />;
  }

  const totalOf = (type) => prep.filter((p) => p.item.type === type).reduce((a, p) => a + p.sticks, 0);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h2">Host dashboard</Typography>
          <Typography variant="body2" color="text.secondary">
            {loading ? 'Updating...' : updatedAt ? `Updated ${updatedAt.toLocaleTimeString('en-SG')}` : ''}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={refreshAll} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</Button>
          <Button color="inherit" onClick={logout}>Log out</Button>
        </Stack>
      </Box>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
        {[['menu-items', 'Menu items'], ['by-guest', 'By guest'], ['prep', 'Prep lists'], ['all-orders', 'All orders']].map(([id, label]) => (
          <Chip key={id} label={label} component="a" href={`#${id}`} clickable variant="outlined" />
        ))}
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 5 }}>
        <Stat label="Orders" value={orders.length} />
        <Stat label="Guests" value={groupGuests(orders).length} />
        <Stat label="BBQ sticks" value={totalOf('food')} />
        <Stat label="Hotpot (bases + items)" value={totalOf('soup') + totalOf('hotpot')} />
        <Stat label="Snacks" value={totalOf('snack')} />
        <Stat label="Drinks" value={totalOf('drink')} />
      </Box>

      <MenuItemsSection
        menu={menu}
        left={data.left}
        orderedById={orderedById}
        password={password}
        onSaved={itemSaved}
        onDeleted={itemDeleted}
      />

      <GuestsSection orders={orders} menu={menu} password={password} />

      <Section id="prep" title="Prep lists">
        {[
          ['food', 'BBQ', 'Sticks'],
          ['soup', 'Hotpot soup bases', 'Qty'],
          ['hotpot', 'Hotpot items', 'Qty'],
          ['snack', 'Snacks', 'Qty'],
          ['drink', 'Drinks to buy and chill', 'Qty'],
        ]
          .filter(([type]) => prep.some((p) => p.item.type === type))
          .map(([type, title, qty]) => (
            <PrepTable key={type} title={title} rows={prep.filter((p) => p.item.type === type)} qtyLabel={qty} />
          ))}
      </Section>

      <Section
        id="all-orders"
        title={`All orders (${orders.length})`}
        action={
          <Stack direction="row" spacing={1}>
            <TextField size="small" label="Search name, ID, notes" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button variant="outlined" color="secondary" onClick={downloadCsv} disabled={!orders.length}>Download CSV</Button>
          </Stack>
        }
      >
        {filtered.length === 0 ? (
          <Typography color="text.secondary">{orders.length ? 'No orders match your search.' : 'No orders yet.'}</Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Guest</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell align="right">Items</TableCell>
                  <TableCell>Notes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((o) => (
                  <TableRow key={o.id} sx={{ verticalAlign: 'top' }}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>{o.id}</Typography>
                      <Typography variant="caption" color="text.secondary">{o.submitted}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{o.name}</Typography>
                      {o.email && (
                        <Typography variant="caption" component="div">
                          <a href={`mailto:${o.email}`} style={{ color: 'inherit' }}>{o.email}</a>
                        </Typography>
                      )}
                      {o.phone && <Typography variant="caption" component="div">{o.phone}</Typography>}
                    </TableCell>
                    <TableCell>
                      {Object.entries(o.items).map(([id, qty]) => (
                        <Typography key={id} variant="body2" color={byId[id] ? 'inherit' : 'text.secondary'}>
                          {qty} × {byId[id] ? byId[id].name : `${id} (removed)`}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{orderTotal(o)}</TableCell>
                    <TableCell sx={{ maxWidth: 260, whiteSpace: 'pre-wrap' }}>
                      <Typography variant="body2">{o.notes || '-'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Section>
    </Container>
  );
}
