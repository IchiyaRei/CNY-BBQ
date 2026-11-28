import React from 'react';
import { Box, Typography } from '@mui/material';
import { isWide } from '../data/menu.js';

// Shows a menu item's photo on a panel that matches its background:
// BBQ skewers on black (their photos are on black); everything else on white (product photos).
// BBQ photos are all 4:1 (1000 x 250), so the panel is locked to 4:1 and the photo fills it
// edge to edge (cover). A new BBQ photo of another shape is trimmed to fit, never letterboxed.
// Other types keep a fixed height and show the whole photo (contain) on white.
// `height` = panel height for non-BBQ items (number, or responsive like { xs: 180, md: 360 }).
export const BBQ_RATIO = '4 / 1';

export default function SkewerImage({ item, height = 140, zoom = 1, rounded = true }) {
  const wide = isWide(item);
  const onWhite = !wide;
  return (
    <Box
      sx={{
        ...(wide ? { aspectRatio: BBQ_RATIO, width: '100%' } : { height }),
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
            objectFit: wide ? 'cover' : 'contain',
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
