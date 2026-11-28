import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Box, Button, Badge, Container, Typography, Link } from '@mui/material';
import { useCart } from '../lib/cart.jsx';
import { EVENT } from '../data/event.js';

function NavButton({ to, active, children }) {
  return (
    <Button
      component={RouterLink}
      to={to}
      color="inherit"
      sx={{
        px: { xs: 0.75, sm: 1.5 },
        minWidth: 0,
        opacity: active ? 1 : 0.85,
        color: active ? 'secondary.main' : 'inherit',
      }}
    >
      {children}
    </Button>
  );
}

export default function Layout({ children }) {
  const { totalSticks } = useCart();
  const { pathname, hash } = useLocation();
  const onMenu = pathname === '/';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(20, 10, 10, 0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            component={RouterLink}
            to="/"
            sx={{ color: 'secondary.main', textDecoration: 'none', fontWeight: 700, fontSize: { xs: 15, sm: 18 }, mr: 'auto' }}
          >
            福<Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}> {EVENT.title}</Box>
          </Typography>
          <NavButton to="/#food" active={onMenu && hash !== '#drinks'}>Food</NavButton>
          <NavButton to="/#drinks" active={onMenu && hash === '#drinks'}>Drinks</NavButton>
          <NavButton to="/order" active={pathname === '/order'}>
            <Badge badgeContent={totalSticks} color="primary" max={99}>
              <Box component="span" sx={{ pr: totalSticks ? 1.2 : 0 }}>
                Order
              </Box>
            </Badge>
          </NavButton>
          <NavButton to="/contact" active={pathname === '/contact'}>Contact</NavButton>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>

      <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3, mt: 6 }}>
        <Container sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            新年快乐 · Happy Chinese New Year from {EVENT.host}
          </Typography>
          <Link component={RouterLink} to="/admin" variant="body2" color="text.secondary" underline="hover">
            Host login
          </Link>
        </Container>
      </Box>
    </Box>
  );
}
