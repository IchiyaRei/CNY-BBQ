import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Card, CardActionArea, CardContent, Typography, Box, Chip, Button } from '@mui/material';
import SkewerImage from './SkewerImage.jsx';
import { useCart } from '../lib/cart.jsx';
import { unitWord } from '../data/menu.js';

const TAG_COLOURS = {
  Lucky: 'secondary', Premium: 'secondary', Spicy: 'primary', Limited: 'primary', '18+': 'primary', Alcoholic: 'primary',
};

export default function MenuCard({ item }) {
  const { items, add, limitOf } = useCart();
  const inCart = items[item.id] || 0;
  const max = limitOf(item);
  const full = inCart >= max;
  const isDrink = item.type === 'drink';

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardActionArea component={RouterLink} to={`/menu/${item.id}`} sx={{ flex: 1, alignItems: 'stretch' }}>
        <SkewerImage item={item} height={isDrink ? 220 : 120} rounded={false} zoom={isDrink ? 1 : 1.05} />
        <CardContent>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1, minHeight: 24 }}>
            {item.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" color={TAG_COLOURS[tag] || 'default'} variant="outlined" />
            ))}
          </Box>
          <Typography variant="h4" component="h3">
            {item.name}
          </Typography>
          <Typography variant="body2" color="secondary.main" sx={{ mb: 1 }}>
            {item.alt}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {item.onStick}
          </Typography>
        </CardContent>
      </CardActionArea>
      <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {inCart ? `${inCart} in your order` : ' '}
        </Typography>
        <Button variant="contained" size="small" onClick={() => add(item.id)} disabled={full}>
          {max === 0 ? 'Not available' : full ? 'Max reached' : isDrink ? 'Add 1' : `Add 1 ${unitWord(item, 1)}`}
        </Button>
      </Box>
    </Card>
  );
}
