import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Card, CardActionArea, CardContent, Typography, Box, Chip, Button } from '@mui/material';
import SkewerImage from './SkewerImage.jsx';
import { useCart } from '../lib/cart.jsx';
import { useMenu } from '../lib/menu.jsx';
import { unitWord, isWide } from '../data/menu.js';

const TAG_COLOURS = {
  Lucky: 'secondary', Premium: 'secondary', Spicy: 'primary', Limited: 'primary', '18+': 'primary', Alcoholic: 'primary',
};

// "Sold out" / "Not available" / "5 left" / nothing (stock not tracked)
export function StockChip({ item, size = 'small' }) {
  const { leftOf } = useMenu();
  const left = leftOf(item.id);
  if (item.maxPerOrder === 0) return <Chip size={size} label="Not available" />;
  if (left === 0) return <Chip size={size} color="error" label="Sold out" />;
  if (left !== null) return <Chip size={size} color="secondary" variant="outlined" label={`${left} left`} />;
  return null;
}

export default function MenuCard({ item }) {
  const { items, add } = useCart();
  const { maxFor, leftOf } = useMenu();
  const inCart = items[item.id] || 0;
  const max = maxFor(item);
  const full = inCart >= max;
  const wide = isWide(item); // BBQ skewers: wide photo strip; everything else: tall product photo
  const soldOut = leftOf(item.id) === 0;

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%', opacity: soldOut ? 0.65 : 1 }}>
      <CardActionArea component={RouterLink} to={`/menu/${item.id}`} sx={{ flex: 1, alignItems: 'stretch' }}>
        <SkewerImage item={item} height={wide ? 120 : 220} rounded={false} />
        <CardContent>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1, minHeight: 24 }}>
            <StockChip item={item} />
            {item.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" color={TAG_COLOURS[tag] || 'default'} variant="outlined" />
            ))}
          </Box>
          <Typography variant="h4" component="h3">
            {item.name}
          </Typography>
          {item.alt && (
            <Typography variant="body2" color="secondary.main" sx={{ mb: 1 }}>
              {item.alt}
            </Typography>
          )}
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
          {item.maxPerOrder === 0 ? 'Not available' : soldOut ? 'Sold out' : full ? 'Max reached' : wide ? `Add 1 ${unitWord(item, 1)}` : 'Add 1'}
        </Button>
      </Box>
    </Card>
  );
}
