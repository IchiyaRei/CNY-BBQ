import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MENU_BY_ID } from '../data/menu.js';
import { readJSON, writeJSON } from './storage.js';

const CART_KEY = 'cny-bbq-cart';
const CartContext = createContext(null);

function clampQty(id, qty) {
  const item = MENU_BY_ID[id];
  if (!item) return 0;
  return Math.max(0, Math.min(item.maxPerGuest, Math.floor(Number(qty) || 0)));
}

function loadCart() {
  const saved = readJSON(CART_KEY, {});
  const clean = {};
  for (const [id, qty] of Object.entries(saved || {})) {
    const q = clampQty(id, qty);
    if (q > 0) clean[id] = q;
  }
  return clean;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    writeJSON(CART_KEY, items);
  }, [items]);

  const value = useMemo(() => {
    const setQty = (id, qty) =>
      setItems((prev) => {
        const q = clampQty(id, qty);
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
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
