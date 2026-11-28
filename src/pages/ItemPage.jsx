import React from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Button, Chip, Stack, Paper, Divider, CircularProgress } from '@mui/material';
import SkewerImage from '../components/SkewerImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { countByType, describeCounts, typeInfo, isWide, TABS } from '../data/menu.js';
import { useMenu } from '../lib/menu.jsx';
import { StockChip } from '../components/MenuCard.jsx';
import { useCart } from '../lib/cart.jsx';
import NotFound from './NotFound.jsx';

function Detail({ label, children }) {
  return (
    <Box sx={{ py: 1.5 }}>
      <Typography variant="overline" color="secondary.main" sx={{ letterSpacing: 2 }}>
        {label}
      </Typography>
      <Typography>{children}</Typography>
    </Box>
  );
}

export default function ItemPage() {
  const { id } = useParams();
  const { MENU, BY_ID, loaded, maxFor, leftOf } = useMenu();
  const item = BY_ID[id];
  const { items, setQty, totalSticks } = useCart();
  if (!item) {
    // a newly added item only appears once the live menu has loaded
    return loaded ? <NotFound /> : (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  // previous / next stay within the same page (food or drinks)
  const list = MENU.filter((m) => m.type === item.type);
  const index = list.findIndex((m) => m.id === id);
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const qty = items[item.id] || 0;
  const max = maxFor(item);
  const left = leftOf(item.id);
  const info = typeInfo(item.type);
  const wide = isWide(item);
  const tab = TABS.find((t) => t.id === info.tab) || TABS[0];
  const backTo = `/menu#${tab.id}`;

  return (
    <>
      <Box sx={{ bgcolor: '#0b0b0b', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg" disableGutters>
          <SkewerImage
            item={item}
            height={wide ? { xs: 180, sm: 280, md: 360 } : { xs: 320, sm: 420, md: 480 }}
            zoom={wide ? 1.25 : 1}
            rounded={false}
          />
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button component={RouterLink} to={backTo} color="inherit" sx={{ mb: 2, opacity: 0.8 }}>
          ← Back to {tab.label}
        </Button>

        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          <Chip label={item.category} size="small" />
          <StockChip item={item} />
          {item.tags.map((t) => (
            <Chip key={t} label={t} size="small" color="secondary" variant="outlined" />
          ))}
        </Stack>
        <Typography variant="h2">{item.name}</Typography>
        {item.alt && (
          <Typography variant="h6" color="secondary.main" sx={{ fontWeight: 400 }}>
            {item.alt}
          </Typography>
        )}
        <Box sx={{ mb: 2 }} />
        <Typography sx={{ fontSize: 18, lineHeight: 1.7, mb: 2 }}>{item.description}</Typography>

        <Divider />
        {item.onStick && (
          <>
            <Detail label={info.fields.onStick}>{item.onStick}</Detail>
            <Divider />
          </>
        )}
        {item.seasoning && (
          <>
            <Detail label={info.fields.seasoning}>{item.seasoning}</Detail>
            <Divider />
          </>
        )}
        {left !== null && (
          <>
            <Detail label="Availability">
              {left === 0 ? 'Sold out, sorry!' : `Only ${left} left for the whole event, so order early.`}
            </Detail>
            <Divider />
          </>
        )}

        <Paper
          sx={{
            mt: 3,
            p: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box>
            <Typography fontWeight={700}>{wide ? 'How many sticks?' : 'How many?'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {item.maxPerOrder === 0 ? 'Not available right now' : left === 0 ? 'Sold out' : `Up to ${max} per order`}
            </Typography>
          </Box>
          <QuantityStepper value={qty} max={max} onChange={(q) => setQty(item.id, q)} label={item.name} />
          <Button component={RouterLink} to="/order" variant="contained" disabled={totalSticks === 0}>
            Go to my order{totalSticks ? ` (${describeCounts(countByType(items, BY_ID))})` : ''}
          </Button>
        </Paper>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, gap: 2 }}>
          <Button component={RouterLink} to={`/menu/${prev.id}`} color="inherit" sx={{ opacity: 0.8 }}>
            ← {prev.name}
          </Button>
          <Button component={RouterLink} to={`/menu/${next.id}`} color="inherit" sx={{ opacity: 0.8 }}>
            {next.name} →
          </Button>
        </Box>
      </Container>
    </>
  );
}
