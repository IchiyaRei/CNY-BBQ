import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Box, TextField, Button, Paper, Alert, Table, TableHead, TableBody, TableRow,
  TableCell, TableContainer, Chip, CircularProgress, Stack,
} from '@mui/material';
import { MENU } from '../data/menu.js';
import { getJSON } from '../lib/api.js';
import { prepList, orderTotal, ordersToCsv } from '../lib/prep.js';

const PW_KEY = 'cny-bbq-admin-pw';

function readSessionPassword() {
  try {
    return window.sessionStorage.getItem(PW_KEY) || '';
  } catch {
    return '';
  }
}

function Stat({ label, value }) {
  return (
    <Paper sx={{ p: 2, flex: '1 1 140px' }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h3" color="secondary.main">
        {value}
      </Typography>
    </Paper>
  );
}

function Login({ onLogin, error, loading }) {
  const [pw, setPw] = useState('');
  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper
        component="form"
        sx={{ p: 3 }}
        onSubmit={(e) => {
          e.preventDefault();
          onLogin(pw);
        }}
      >
        <Typography variant="h3" gutterBottom>
          Host login
        </Typography>
        <TextField fullWidth type="password" label="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} margin="normal" autoFocus />
        {error && <Alert severity="error" sx={{ my: 1 }}>{error}</Alert>}
        <Button type="submit" variant="contained" fullWidth sx={{ mt: 1 }} disabled={!pw || loading}>
          {loading ? 'Checking...' : 'View orders'}
        </Button>
      </Paper>
    </Container>
  );
}

export default function Admin() {
  const [password, setPassword] = useState(readSessionPassword);
  const [orders, setOrders] = useState(null);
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
        setOrders(null);
        try { window.sessionStorage.removeItem(PW_KEY); } catch { /* ignore */ }
      }
      return;
    }
    setPassword(pw);
    try { window.sessionStorage.setItem(PW_KEY, pw); } catch { /* ignore */ }
    setOrders(result.orders);
    setUpdatedAt(new Date());
  }, []);

  useEffect(() => {
    if (password && orders === null) load(password);
    // only on first visit with a remembered password
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prep = useMemo(() => (orders ? prepList(orders) : []), [orders]);
  const filtered = useMemo(() => {
    if (!orders) return [];
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => [o.id, o.name, o.email, o.phone, o.notes].join(' ').toLowerCase().includes(q));
  }, [orders, search]);

  const downloadCsv = () => {
    const blob = new Blob(['﻿' + ordersToCsv(orders)], { type: 'text/csv;charset=utf-8' });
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
    setOrders(null);
  };

  if (!orders) {
    if (password && loading) {
      return (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <CircularProgress color="secondary" />
        </Box>
      );
    }
    return <Login onLogin={load} error={error} loading={loading} />;
  }

  const totalSticks = prep.reduce((a, p) => a + p.sticks, 0);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h2">Orders</Typography>
          <Typography variant="body2" color="text.secondary">
            {updatedAt ? `Updated ${updatedAt.toLocaleTimeString('en-SG')}` : ''}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={() => load(password)} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button variant="outlined" color="secondary" onClick={downloadCsv} disabled={!orders.length}>
            Download CSV
          </Button>
          <Button color="inherit" onClick={logout}>
            Log out
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 4 }}>
        <Stat label="Orders" value={orders.length} />
        <Stat label="Guests (unique names)" value={new Set(orders.map((o) => o.name.trim().toLowerCase())).size} />
        <Stat label="Sticks to grill" value={totalSticks} />
      </Box>

      <Typography variant="h3" gutterBottom>
        Prep list
      </Typography>
      <TableContainer component={Paper} sx={{ mb: 5 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Skewer</TableCell>
              <TableCell align="right">Sticks</TableCell>
              <TableCell>Pieces to prep</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {prep.map(({ item, sticks, pieces, overLimit }) => (
              <TableRow key={item.id} sx={{ opacity: sticks ? 1 : 0.5 }}>
                <TableCell>
                  {item.name}
                  {item.limitedTotal ? (
                    <Chip
                      size="small"
                      sx={{ ml: 1 }}
                      color={overLimit ? 'error' : 'default'}
                      label={overLimit ? `Over limit of ${item.limitedTotal}!` : `Limit ${item.limitedTotal}`}
                    />
                  ) : null}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>{sticks}</TableCell>
                <TableCell>{sticks ? `${pieces} ${item.pieceLabel}` : '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Typography variant="h3">All orders</Typography>
        <TextField size="small" label="Search name, ID, notes" value={search} onChange={(e) => setSearch(e.target.value)} />
      </Box>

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
                <TableCell align="right">Sticks</TableCell>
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
                    {MENU.filter((m) => o.items[m.id]).map((m) => (
                      <Typography key={m.id} variant="body2">
                        {o.items[m.id]} × {m.name}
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
    </Container>
  );
}
