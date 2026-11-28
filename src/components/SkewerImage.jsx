import React from 'react';
import { Box, Typography } from '@mui/material';

// Shows a menu item's photo on a panel that matches its background:
// food on black (the skewer photos are on black), drinks on white (product photos).
// The whole photo is always shown (no cropping), whatever its shape.
// `height` = panel height (number, or responsive like { xs: 180, md: 360 }).
export default function SkewerImage({ item, height = 140, zoom = 1, rounded = true }) {
  const isDrink = item.type === 'drink';
  return (
    <Box
      sx={{
        height,
        bgcolor: isDrink ? '#fff' : '#000',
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
          alt={`${item.name}${item.onStick ? `: ${item.onStick}` : ''}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          }}
        />
      ) : (
        <Typography color={isDrink ? 'grey.600' : 'text.secondary'} variant="body2">
          Photo coming soon
        </Typography>
      )}
    </Box>
  );
}
