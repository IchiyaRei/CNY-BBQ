import React from 'react';
import { Box, Typography } from '@mui/material';
import { isWide } from '../data/menu.js';

// Shows a menu item's photo on a panel that matches its background:
// BBQ skewers on black (their photos are on black); everything else on white (product photos).
// The whole photo is always shown (no cropping), whatever its shape.
// `height` = panel height (number, or responsive like { xs: 180, md: 360 }).
export default function SkewerImage({ item, height = 140, zoom = 1, rounded = true }) {
  const onWhite = !isWide(item);
  return (
    <Box
      sx={{
        height,
        bgcolor: onWhite ? '#fff' : '#000',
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
        <Typography color={onWhite ? 'grey.600' : 'text.secondary'} variant="body2">
          Photo coming soon
        </Typography>
      )}
    </Box>
  );
}
