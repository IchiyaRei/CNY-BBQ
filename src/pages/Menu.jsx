import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Chip, Stack, Tabs, Tab } from '@mui/material';
import MenuCard from '../components/MenuCard.jsx';
import { useMenu } from '../lib/menu.jsx';
import { TABS } from '../data/menu.js';

// The menu page. Four tabs, picked by the address:
//   /menu#bbq (default)  /menu#hotpot  /menu#snacks  /menu#drinks
// (old #food links still open BBQ)

const INTRO = {
  bbq: 'Tap a skewer to see it up close. Add sticks as you go, then send your order.',
  hotpot: 'Pick your soup base first, then add what you would like to cook in it.',
  snacks: 'Something to munch on between skewers.',
  drinks: 'All served chilled. Add them to your order along with your food.',
};

// BBQ skewers are wide photo strips (3 per row); everything else is a tall product photo (4 per row)
const WIDE_GRID = { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' };
const TALL_GRID = { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' };

function Grid({ items, wide }) {
  if (!items.length) {
    return <Typography color="text.secondary" sx={{ py: 2 }}>Coming soon.</Typography>;
  }
  return (
    <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: wide ? WIDE_GRID : TALL_GRID }}>
      {items.map((item) => (
        <MenuCard key={item.id} item={item} />
      ))}
    </Box>
  );
}

export default function Menu() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const wanted = (hash || '').replace('#', '').toLowerCase();
  const page = TABS.some((t) => t.id === wanted) ? wanted : 'bbq'; // '#food' and no hash -> BBQ
  const [category, setCategory] = useState('All');
  const { BY_TYPE, categories } = useMenu();

  const count = (tab) => tab.types.reduce((n, t) => n + (BY_TYPE[t] || []).length, 0);
  const bbq = category === 'All' ? BY_TYPE.food : BY_TYPE.food.filter((m) => m.category === category);

  return (
    <Container id={page} sx={{ py: 5, scrollMarginTop: 64 }}>
      <Typography variant="h2" gutterBottom>
        Menu
      </Typography>
      <Tabs
        value={page}
        onChange={(_, value) => navigate(`/menu#${value}`)}
        textColor="secondary"
        indicatorColor="secondary"
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {TABS.map((t) => (
          <Tab key={t.id} value={t.id} label={`${t.label} (${count(t)})`} />
        ))}
      </Tabs>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {INTRO[page]}
      </Typography>

      {page === 'bbq' && (
        <>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
            {['All', ...categories].map((c) => (
              <Chip
                key={c}
                label={c}
                onClick={() => setCategory(c)}
                color={category === c ? 'secondary' : 'default'}
                variant={category === c ? 'filled' : 'outlined'}
              />
            ))}
          </Stack>
          <Grid items={bbq} wide />
        </>
      )}

      {page === 'hotpot' && (
        <>
          <Typography variant="h4" sx={{ mb: 2 }}>
            1. Choose your soup base
          </Typography>
          <Grid items={BY_TYPE.soup} />
          <Typography variant="h4" sx={{ mt: 5, mb: 2 }}>
            2. Hotpot items
          </Typography>
          <Grid items={BY_TYPE.hotpot} />
        </>
      )}

      {page === 'snacks' && <Grid items={BY_TYPE.snack} />}

      {page === 'drinks' && <Grid items={BY_TYPE.drink} />}
    </Container>
  );
}
