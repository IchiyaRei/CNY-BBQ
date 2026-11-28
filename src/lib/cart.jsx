import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MENU_BY_ID, limitFor } from '../data/menu.js';
import { readJSON, writeJSON } from './storage.js';
import { getJSON } from './api.js';

const CART_KEY = 'cny-bbq-cart';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readJSON(CART_KEY, {}) || {});
  // Limits saved from the admin page (loaded from /api/limits). Until they load,
  // or if they can't be loaded, the starting limits in menu.js apply.
  const [overrides, setOverrides] = useState({});

  const limitOf = useCallback(
    (itemOrId) => {
      const item = typeof itemOrId === 'string' ? MENU_BY_ID[itemOrId] : itemOrId;
      return item ? limitFor(item, overrides) : 0;
    },
    [overrides]
  );

  const reloadLimits = useCallback(async () => {
    const result = await getJSON('/api/limits');
    if (result.ok && result.overrides) setOverrides(result.overrides);
  }, []);

  useEffect(() => {
    reloadLimits();
  }, [reloadLimits]);

  // Keep the cart within the limits (also trims anything saved before a limit was lowered)
  useEffect(() => {
    setItems((prev) => {
      let changed = false;
      const next = {};
      for (const [id, qty] of Object.entries(prev)) {
        const q = Math.max(0, Math.min(limitOf(id), Math.floor(Number(qty) || 0)));
        if (q !== qty) changed = true;
        if (q > 0) next[id] = q;
      }
      return changed ? next : prev;
    });
  }, [limitOf]);

  useEffect(() => {
    writeJSON(CART_KEY, items);
  }, [items]);

  const value = useMemo(() => {
    const setQty = (id, qty) =>
      setItems((prev) => {
        const q = Math.max(0, Math.min(limitOf(id), Math.floor(Number(qty) || 0)));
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
      limitOf,
      overrides,
      reloadLimits,
    };
  }, [items, limitOf, overrides, reloadLimits]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
