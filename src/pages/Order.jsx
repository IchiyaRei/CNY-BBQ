import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box, Container, Typography, TextField, Button, Paper, Alert, Divider, CircularProgress, Stack,
} from '@mui/material';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { countByType, describeCounts, isWide } from '../data/menu.js';
import { useMenu } from '../lib/menu.jsx';
import { EVENT } from '../data/event.js';
import { useCart } from '../lib/cart.jsx';
import { postJSON } from '../lib/api.js';
import { getMyOrders, saveMyOrder } from '../lib/storage.js';

const EMPTY_FORM = { name: '', email: '', phone: '', notes: '', website: '' };

function ItemLines({ items }) {
  const { MENU, BY_ID } = useMenu();
  const known = MENU.filter((m) => items[m.id]).map((m) => [m.id, m.name]);
  const removed = Object.keys(items).filter((id) => !BY_ID[id]).map((id) => [id, `${id} (no longer on the menu)`]);
  return [...known, ...removed].map(([id, name]) => (
    <Typography key={id} variant="body2">
      {items[id]} × {name}
    </Typography>
  ));
}

function OrderRow({ item, qty, max, onChange }) {
  const { leftOf } = useMenu();
  const left = leftOf(item.id);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '72px 1fr', sm: '120px 1fr auto' },
        alignItems: 'center',
        gap: 2,
        py: 1.5,
      }}
    >
      <Box
        component={RouterLink}
        to={`/menu/${item.id}`}
        sx={{
          bgcolor: isWide(item) ? '#000' : '#fff', borderRadius: 1.5, overflow: 'hidden', height: isWide(item) ? { xs: 48, sm: 56 } : { xs: 72, sm: 84 },
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {item.image ? (
          <Box
            component="img"
            src={item.image}
            alt={item.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        ) : (
          <Typography variant="caption" color="text.secondary">No photo</Typography>
        )}
      </Box>
      <Box>
        <Typography fontWeight={600}>{item.name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {item.onStick}
          {item.maxPerOrder === 0 ? ' · Not available' : left === 0 ? ' · Sold out' : ` · Max ${max}`}
          {left !== null && left > 0 ? ` · ${left} left` : ''}
        </Typography>
      </Box>
      <Box sx={{ gridColumn: { xs: '2', sm: 'auto' } }}>
        <QuantityStepper value={qty} max={max} onChange={onChange} label={item.name} />
      </Box>
    </Box>
  );
}

export default function Order() {
  const { items, setQty, totalSticks, clear } = useCart();
  const { BY_TYPE, BY_ID, maxFor, reload } = useMenu();
  // one section per type, in menu order; empty ones are hidden
  const sections = [
    ['food', 'Choose your BBQ skewers'],
    ['soup', 'Choose your hotpot soup base'],
    ['hotpot', 'Choose your hotpot items'],
    ['snack', 'Choose your snacks'],
    ['drink', 'Choose your drinks'],
  ].filter(([type]) => (BY_TYPE[type] || []).length > 0);
  const counts = countByType(items, BY_ID);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ state: 'idle', error: '' });
  const [confirmed, setConfirmed] = useState(null);
  const [myOrders, setMyOrders] = useState(getMyOrders);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setStatus({ state: 'error', error: 'Please enter your name.' });
    if (totalSticks === 0) return setStatus({ state: 'error', error: 'Please add at least one item.' });

    setStatus({ state: 'sending', error: '' });
    const result = await postJSON('/api/order', { ...form, items });
    if (!result.ok) {
      if (result.refreshMenu) reload(); // update stock left so the form shows what's still available
      return setStatus({ state: 'error', error: result.error });
    }
    reload();

    const record = {
      orderId: result.orderId,
      name: form.name.trim(),
      items: { ...items },
      totalSticks,
      summary: describeCounts(counts),
      at: new Date().toISOString(),
    };
    saveMyOrder(record);
    setMyOrders(getMyOrders());
    setConfirmed({ ...record, emailed: Boolean(result.emailed), guestEmailed: Boolean(result.guestEmailed), guestEmail: form.email.trim(), saved: Boolean(result.saved) });
    clear();
    setForm(EMPTY_FORM);
    setStatus({ state: 'idle', error: '' });
    window.scrollTo(0, 0);
  };

  if (confirmed) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper sx={{ p: 4, textAlign: 'center', border: '1px solid', borderColor: 'secondary.main' }}>
          <Typography variant="h3" color="secondary.main" gutterBottom>
            谢谢! Order received
          </Typography>
          <Typography sx={{ mb: 1 }}>
            Thanks {confirmed.name}! Your order ID is <b>{confirmed.orderId}</b>.
          </Typography>
          <Alert severity="success" sx={{ mb: 2, textAlign: 'left' }}>
            {confirmed.emailed
              ? 'Your order has been emailed to the host.'
              : 'Your order has been saved and the host will see it.'}
            {confirmed.guestEmailed && ` A copy has been sent to ${confirmed.guestEmail} (check your spam folder if it's not there).`}
          </Alert>
          <Box sx={{ textAlign: 'left', display: 'inline-block', mb: 2 }}>
            <ItemLines items={confirmed.items} />
            <Typography variant="body2" fontWeight={700} sx={{ mt: 1 }}>
              Total: {confirmed.summary || `${confirmed.totalSticks} items`}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Need to change something? Send a message on the contact page with your order ID.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button variant="contained" onClick={() => setConfirmed(null)}>
              Place another order
            </Button>
            <Button component={RouterLink} to="/contact" variant="outlined" color="secondary">
              Contact the host
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h2" gutterBottom>
        Place your order
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {EVENT.orderNote}
      </Typography>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        {sections.map(([type, title], n) => (
          <Paper key={type} id={`order-${type}`} sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
            <Typography variant="h4" gutterBottom>
              {n + 1}. {title}
            </Typography>
            {BY_TYPE[type].map((item, i) => (
              <React.Fragment key={item.id}>
                {i > 0 && <Divider />}
                <OrderRow item={item} qty={items[item.id] || 0} max={maxFor(item)} onChange={(q) => setQty(item.id, q)} />
              </React.Fragment>
            ))}
          </Paper>
        ))}

        <Typography variant="h6" textAlign="right" sx={{ mb: 3 }}>
          Total: {describeCounts(counts)}
        </Typography>

        <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            {sections.length + 1}. Your details
          </Typography>
          <TextField fullWidth label="Your name" name="name" value={form.name} onChange={handleChange} required margin="normal" autoComplete="name" inputProps={{ maxLength: 80 }} />
          <TextField fullWidth label="Contact number (optional)" name="phone" type="tel" value={form.phone} onChange={handleChange} margin="normal" autoComplete="tel" inputProps={{ maxLength: 30 }} />
          <TextField fullWidth label="Email (optional)" name="email" type="email" value={form.email} onChange={handleChange} margin="normal" autoComplete="email" inputProps={{ maxLength: 120 }} />
          <TextField
            fullWidth
            label="Notes: allergies, no spice, arriving late..."
            name="notes"
            value={form.notes}
            onChange={handleChange}
            multiline
            rows={3}
            margin="normal"
            inputProps={{ maxLength: 1000 }}
          />
          {/* Hidden from people; bots fill it in and get ignored */}
          <Box sx={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
          </Box>
        </Paper>

        {status.state === 'error' && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {status.error}
          </Alert>
        )}

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={status.state === 'sending'}
          startIcon={status.state === 'sending' ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {status.state === 'sending' ? 'Sending your order...' : `Send my order (${describeCounts(counts)})`}
        </Button>
      </Box>

      {myOrders.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h4" gutterBottom>
            Orders sent from this device
          </Typography>
          {myOrders.map((o) => (
            <Paper key={o.orderId} sx={{ p: 2, mb: 1.5 }}>
              <Typography fontWeight={700}>
                {o.orderId} · {o.name} · {o.summary || `${o.totalSticks} items`}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {new Date(o.at).toLocaleString('en-SG')}
              </Typography>
              <ItemLines items={o.items || {}} />
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
}
