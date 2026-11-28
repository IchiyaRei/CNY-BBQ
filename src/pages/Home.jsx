import React, { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Chip, Stack, Tabs, Tab } from '@mui/material';
import MenuCard from '../components/MenuCard.jsx';
import { FOOD, DRINKS, CATEGORIES, countByType, describeCounts } from '../data/menu.js';
import { EVENT } from '../data/event.js';
import { useCart } from '../lib/cart.jsx';

// The menu has two pages, picked by the address: /#food (default) and /#drinks
export default function Home() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const page = hash === '#drinks' ? 'drinks' : 'food';
  const [category, setCategory] = useState('All');
  const { items, totalSticks } = useCart();

  const shown = page === 'drinks' ? DRINKS : category === 'All' ? FOOD : FOOD.filter((m) => m.category === category);

  return (
    <>
      <Box
        sx={{
          py: { xs: 6, md: 9 },
          textAlign: 'center',
          background:
            'radial-gradient(ellipse at top, rgba(211,47,47,0.35), transparent 60%), radial-gradient(ellipse at bottom, rgba(242,193,78,0.12), transparent 60%)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="md">
          <Typography color="secondary.main" sx={{ letterSpacing: 4, mb: 1 }}>
            {EVENT.chineseTitle}
          </Typography>
          <Typography variant="h1" gutterBottom>
            {EVENT.title}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400, mb: 3 }}>
            {EVENT.tagline}
          </Typography>
          <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mb: 4 }}>
            <Chip label={EVENT.date} variant="outlined" />
            <Chip label={EVENT.time} variant="outlined" />
            <Chip label={EVENT.venue} variant="outlined" />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={RouterLink} to="/order" variant="contained" size="large">
              {totalSticks ? `Review my order (${describeCounts(countByType(items))})` : 'Place my order'}
            </Button>
            <Button component={RouterLink} to="/#food" variant="outlined" color="secondary" size="large">
              Food
            </Button>
            <Button component={RouterLink} to="/#drinks" variant="outlined" color="secondary" size="large">
              Drinks
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container id={page} sx={{ py: 5, scrollMarginTop: 64 }}>
        <Tabs
          value={page}
          onChange={(_, value) => navigate(`/#${value}`)}
          textColor="secondary"
          indicatorColor="secondary"
          sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab value="food" label={`Food (${FOOD.length})`} />
          <Tab value="drinks" label={`Drinks (${DRINKS.length})`} />
        </Tabs>

        <Typography variant="h2" gutterBottom>
          {page === 'drinks' ? 'Drinks' : 'Food'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {page === 'drinks'
            ? 'All served chilled. Add them to your order along with your skewers.'
            : 'Tap a skewer to see it up close. Add sticks as you go, then send your order.'}
        </Typography>

        {page === 'food' && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
            {['All', ...CATEGORIES].map((c) => (
              <Chip
                key={c}
                label={c}
                onClick={() => setCategory(c)}
                color={category === c ? 'secondary' : 'default'}
                variant={category === c ? 'filled' : 'outlined'}
              />
            ))}
          </Stack>
        )}

        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns:
              page === 'drinks'
                ? { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' }
                : { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          }}
        >
          {shown.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </Box>
      </Container>
    </>
  );
}
