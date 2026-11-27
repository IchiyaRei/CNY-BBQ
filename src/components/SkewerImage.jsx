import React from 'react';
import { Box } from '@mui/material';

// The photos are wide strips on a black background, so show them on a matching
// black panel. `height` controls the panel; the photo is centred inside.
export default function SkewerImage({ item, height = 140, zoom = 1, rounded = true }) {
  return (
    <Box
      sx={{
        height,
        bgcolor: '#0b0b0b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderRadius: rounded ? 2 : 0,
      }}
    >
      <Box
        component="img"
        src={item.image}
        alt={`${item.name}: ${item.onStick}`}
        loading="lazy"
        sx={{
          width: `${100 * zoom}%`,
          maxWidth: 'none',
          height: 'auto',
          display: 'block',
        }}
      />
    </Box>
  );
}
