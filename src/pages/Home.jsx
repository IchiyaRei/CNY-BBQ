import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Button, Chip, Stack } from '@mui/material';
import MenuCard from '../components/MenuCard.jsx';
import { MENU, CATEGORIES } from '../data/menu.js';
import { EVENT } from '../data/event.js';
import { useCart } from '../lib/cart.jsx';

export default function Home() {
  const [category, setCategory] = useState('All');
  const { totalSticks } = useCart();
  const shown = category === 'All' ? MENU : MENU.filter((m) => m.category === category);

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
              {totalSticks ? `Review my order (${totalSticks} sticks)` : 'Place my order'}
            </Button>
            <Button href="#menu" variant="outlined" color="secondary" size="large">
              See the menu
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container id="menu" sx={{ py: 6, scrollMarginTop: 64 }}>
        <Typography variant="h2" gutterBottom>
          The menu
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Tap a skewer to see it up close. Add sticks as you go, then send your order.
        </Typography>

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

        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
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
