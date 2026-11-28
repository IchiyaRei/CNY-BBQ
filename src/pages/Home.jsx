import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Button, Chip, Stack } from '@mui/material';
import { countByType, describeCounts } from '../data/menu.js';
import { useMenu } from '../lib/menu.jsx';
import { EVENT } from '../data/event.js';
import { useCart } from '../lib/cart.jsx';

// Main page: event header and the platter. The menu itself is on /menu.
export default function Home() {
  const { items, totalSticks } = useCart();
  const { BY_ID } = useMenu();

  return (
    <>
      <Box
        sx={{
          pt: { xs: 6, md: 8 },
          pb: { xs: 4, md: 6 },
          textAlign: 'center',
          background: 'radial-gradient(ellipse at top, rgba(211,47,47,0.35), transparent 60%)',
        }}
      >
        <Container maxWidth="md">
          <Typography color="secondary.main" sx={{ letterSpacing: 4, mb: 1 }}>
            {EVENT.chineseTitle}
          </Typography>
          <Typography variant="h1" gutterBottom>
            {EVENT.title}
          </Typography>
          <Typography variant="h6" component="p" color="text.secondary" sx={{ fontWeight: 400, display: 'block' }}>
            {EVENT.tagline}
          </Typography>
          <Typography variant="h6" component="p" color="secondary.main" sx={{ fontWeight: 400, display: 'block', mb: 3 }}>
            {EVENT.taglineSecond}
          </Typography>
          <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mb: 4 }}>
            <Chip label={EVENT.date} variant="outlined" />
            <Chip label={EVENT.time} variant="outlined" />
            <Chip label={EVENT.venue} variant="outlined" />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={RouterLink} to="/order" variant="contained" size="large">
              {totalSticks ? `Review my order (${describeCounts(countByType(items, BY_ID))})` : 'Place my order'}
            </Button>
            <Button component={RouterLink} to="/menu#food" variant="outlined" color="secondary" size="large">
              See the menu
            </Button>
          </Stack>
        </Container>

        {/* the whole platter, large and fully visible */}
        <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 5 } }}>
          <Box
            component="img"
            src="/images/hero-platter.jpg"
            alt="A plate with every skewer on the menu"
            sx={{ width: '100%', maxWidth: 1100, height: 'auto', display: 'block', mx: 'auto' }}
          />
        </Container>
      </Box>

    </>
  );
}
