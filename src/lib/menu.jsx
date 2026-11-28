import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STARTING_MENU, FOOD_CATEGORIES, TYPE_ORDER, altName, maxAllowed } from '../data/menu.js';
import { getJSON } from './api.js';

const MenuContext = createContext(null);

function build(items, left, live) {
  const MENU = items.map((m) => ({ ...m, alt: altName(m) }));
  // items of each type: BY_TYPE.food (BBQ), .soup, .hotpot, .snack, .drink
  const BY_TYPE = Object.fromEntries(TYPE_ORDER.map((t) => [t, MENU.filter((m) => m.type === t)]));
  const FOOD = BY_TYPE.food;
  const extra = [...new Set(FOOD.map((m) => m.category))].filter((c) => !FOOD_CATEGORIES.includes(c));
  const categories = [...FOOD_CATEGORIES, ...extra].filter((c) => FOOD.some((m) => m.category === c));
  return { MENU, BY_TYPE, BY_ID: Object.fromEntries(MENU.map((m) => [m.id, m])), left: left || {}, live, categories };
}

// Shows the starting menu straight away, then swaps in the live menu (with stock left)
// from /api/menu. Call reload() after an order or an admin edit.
export function MenuProvider({ children }) {
  const [state, setState] = useState(() => build(STARTING_MENU, {}, false));
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    const r = await getJSON('/api/menu');
    if (r.ok && Array.isArray(r.items)) setState(build(r.items, r.left, r.live));
    setLoaded(true);
    return r;
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => {
    const leftOf = (id) => (id in state.left ? state.left[id] : null);
    return {
      ...state,
      loaded,
      reload,
      leftOf,
      // most a guest can order now: per-order limit, capped by stock left
      maxFor: (item) => (item ? maxAllowed(item, leftOf(item.id)) : 0),
    };
  }, [state, loaded, reload]);

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used inside MenuProvider');
  return ctx;
}
