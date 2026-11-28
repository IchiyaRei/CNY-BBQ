import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Chip, Stack, Tabs, Tab } from '@mui/material';
import MenuCard from '../components/MenuCard.jsx';
import { useMenu } from '../lib/menu.jsx';

// The menu page. Two tabs, picked by the address: /menu#food (default) and /menu#drinks
export default function Menu() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const page = hash === '#drinks' ? 'drinks' : 'food';
  const [category, setCategory] = useState('All');
  const { FOOD, DRINKS, categories } = useMenu();

  const shown = page === 'drinks' ? DRINKS : category === 'All' ? FOOD : FOOD.filter((m) => m.category === category);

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
          sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab value="food" label={`Food (${FOOD.length})`} />
          <Tab value="drinks" label={`Drinks (${DRINKS.length})`} />
        </Tabs>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {page === 'drinks'
            ? 'All served chilled. Add them to your order along with your skewers.'
            : 'Tap a skewer to see it up close. Add sticks as you go, then send your order.'}
        </Typography>

        {page === 'food' && (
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
  );
}
