import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';

export default function QuantityStepper({ value, max, onChange, label }) {
  const btn = {
    border: '1px solid',
    borderColor: 'divider',
    width: 36,
    height: 36,
    fontSize: 20,
    lineHeight: 1,
  };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <IconButton
        aria-label={`Remove one ${label}`}
        onClick={() => onChange(value - 1)}
        disabled={value <= 0}
        sx={btn}
      >
        −
      </IconButton>
      <Typography sx={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }} aria-live="polite">
        {value}
      </Typography>
      <IconButton
        aria-label={`Add one ${label}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        color="secondary"
        sx={btn}
      >
        +
      </IconButton>
    </Box>
  );
}
