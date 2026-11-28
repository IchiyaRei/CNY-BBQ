import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from './storage.js';
import { useMenu } from './menu.jsx';

const CART_KEY = 'cny-bbq-cart';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { BY_ID, maxFor, live } = useMenu();
  const [items, setItems] = useState(() => readJSON(CART_KEY, {}) || {});

  // Keep the cart within limits and stock; drop items that were removed from the menu
  useEffect(() => {
    setItems((prev) => {
      let changed = false;
      const next = {};
      for (const [id, qty] of Object.entries(prev)) {
        const item = BY_ID[id];
        if (!item) {
          if (live) changed = true; // only drop unknown items once the live menu has loaded
          else next[id] = qty;
          continue;
        }
        const q = Math.max(0, Math.min(maxFor(item), Math.floor(Number(qty) || 0)));
        if (q !== qty) changed = true;
        if (q > 0) next[id] = q;
      }
      return changed ? next : prev;
    });
  }, [BY_ID, maxFor, live]);

  useEffect(() => {
    writeJSON(CART_KEY, items);
  }, [items]);

  const value = useMemo(() => {
    const setQty = (id, qty) =>
      setItems((prev) => {
        const q = Math.max(0, Math.min(maxFor(BY_ID[id]), Math.floor(Number(qty) || 0)));
        const next = { ...prev };
        if (q > 0) next[id] = q;
        else delete next[id];
        return next;
      });
    return {
      items,
      totalSticks: Object.values(items).reduce((a, b) => a + b, 0),
      setQty,
      add: (id, n = 1) => setQty(id, (items[id] || 0) + n),
      clear: () => setItems({}),
    };
  }, [items, BY_ID, maxFor]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
