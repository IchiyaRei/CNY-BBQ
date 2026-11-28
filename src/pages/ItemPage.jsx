import React from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Button, Chip, Stack, Paper, Divider } from '@mui/material';
import SkewerImage from '../components/SkewerImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { MENU, MENU_BY_ID, countByType, describeCounts } from '../data/menu.js';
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
  const item = MENU_BY_ID[id];
  const { items, setQty, totalSticks, limitOf } = useCart();
  if (!item) return <NotFound />;

  // previous / next stay within the same page (food or drinks)
  const list = MENU.filter((m) => m.type === item.type);
  const index = list.findIndex((m) => m.id === id);
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const qty = items[item.id] || 0;
  const max = limitOf(item);
  const isDrink = item.type === 'drink';
  const backTo = isDrink ? '/#drinks' : '/#food';

  return (
    <>
      <Box sx={{ bgcolor: '#0b0b0b', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg" disableGutters>
          <SkewerImage
            item={item}
            height={isDrink ? { xs: 320, sm: 420, md: 480 } : { xs: 180, sm: 280, md: 360 }}
            zoom={isDrink ? 1 : 1.25}
            rounded={false}
          />
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button component={RouterLink} to={backTo} color="inherit" sx={{ mb: 2, opacity: 0.8 }}>
          ← Back to {isDrink ? 'drinks' : 'food'}
        </Button>

        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          <Chip label={item.category} size="small" />
          {item.tags.map((t) => (
            <Chip key={t} label={t} size="small" color="secondary" variant="outlined" />
          ))}
        </Stack>
        <Typography variant="h2">{item.name}</Typography>
        <Typography variant="h6" color="secondary.main" sx={{ fontWeight: 400, mb: 2 }}>
          {item.alt}
        </Typography>
        <Typography sx={{ fontSize: 18, lineHeight: 1.7, mb: 2 }}>{item.description}</Typography>

        <Divider />
        <Detail label={isDrink ? 'Size' : 'On the stick'}>{item.onStick}</Detail>
        <Divider />
        <Detail label={isDrink ? 'Serving' : 'Seasoning'}>{item.seasoning}</Detail>
        <Divider />
        {item.limitedTotal ? (
          <>
            <Detail label="Availability">
              Limited to {item.limitedTotal} sticks in total, so order early. Up to {max} per order.
            </Detail>
            <Divider />
          </>
        ) : null}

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
            <Typography fontWeight={700}>{isDrink ? 'How many?' : 'How many sticks?'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {max === 0 ? 'Not available right now' : `Up to ${max} per order`}
            </Typography>
          </Box>
          <QuantityStepper value={qty} max={max} onChange={(q) => setQty(item.id, q)} label={item.name} />
          <Button component={RouterLink} to="/order" variant="contained" disabled={totalSticks === 0}>
            Go to my order{totalSticks ? ` (${describeCounts(countByType(items))})` : ''}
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
