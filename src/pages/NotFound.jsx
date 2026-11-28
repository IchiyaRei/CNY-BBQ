import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Container, Typography, Button } from '@mui/material';

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
      <Typography variant="h2" gutterBottom>
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        This skewer must have fallen off the grill.
      </Typography>
      <Button component={RouterLink} to="/menu" variant="contained">
        Back to the menu
      </Button>
    </Container>
  );
}
