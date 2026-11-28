import React from 'react';
import { Box, Typography } from '@mui/material';

// Shows a menu item's photo on a black panel that matches the photos' background.
// Skewers are wide strips (fill the width); drinks are tall (fill the height).
// `height` controls the panel (number or responsive object like { xs: 180, md: 360 }).
export default function SkewerImage({ item, height = 140, zoom = 1, rounded = true }) {
  const isDrink = item.type === 'drink';
  return (
    <Box
      sx={{
        height,
        bgcolor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderRadius: rounded ? 2 : 0,
      }}
    >
      {item.image ? (
        <Box
          component="img"
          src={item.image}
          alt={`${item.name}: ${item.onStick}`}
          loading="lazy"
          sx={
            isDrink
              ? { height: `${92 * zoom}%`, width: 'auto', display: 'block' }
              : { width: `${100 * zoom}%`, maxWidth: 'none', height: 'auto', display: 'block' }
          }
        />
      ) : (
        <Typography color="text.secondary" variant="body2">
          Photo coming soon
        </Typography>
      )}
    </Box>
  );
}
