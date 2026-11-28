// ============================== ORDER LIMITS ==============================
// The most of one item a guest can put in a single order.
//
// Easiest: change them on the website itself (Host login > Order limits). Those are
// saved in the Google Sheet ("Limits" tab) and override the numbers below straight away,
// no code change or redeploy needed.
//
// The numbers below are only the starting values, used for any item with no limit set
// on the website. 0 = item not available.
export const DEFAULT_MAX_PER_ORDER = 6;   // used for any item not listed below

export const STARTING_LIMITS = {
  'chicken-thigh': 6,
  'chicken-pepper': 6,
  'prawn': 6,
  'pork-asparagus': 6,
  'hanwoo-beef': 4,
  'cumin-beef': 6,
  'black-pork': 6,
  'chicken-skin': 6,
  'quail-eggs': 3,
  'king-oyster': 6,
  'cocktail-sausages': 6,
  'coke-light': 4,
  'pokka-green-tea': 4,
  'yeos-green-tea': 4,
  'pokka-lemon-tea': 4,
  'yeos-lemon-tea': 4,
  'qoo-white-grape': 4,
  'tiger-citrus': 4,
};
// ==========================================================================

// The menu. Used by both the website and the /api functions (to check orders),
// so keep this file plain JavaScript with no imports.
//
// Edit names, descriptions and limits here. `id` must stay unique and should not
// change once orders come in (orders are stored by id).
//   piecesPerStick / pieceLabel  -> used by the admin prep list ("Quail eggs: 25 sticks = 100 eggs")
//   limitedTotal                 -> optional, shown to guests as "Limited: N sticks"
//   type                         -> 'food' (Food page, counted in sticks) or 'drink' (Drinks page)
//   image: null                  -> shows a "photo coming soon" panel

// Food categories (filter chips on the Food page). Drinks have their own page.
export const CATEGORIES = ['Chicken', 'Seafood', 'Beef', 'Pork', 'Veg & others'];

export const MENU = [
  {
    id: 'chicken-thigh',
    name: 'Chicken thigh',
    alt: 'Momo · 鸡腿肉串',
    type: 'food',
    category: 'Chicken',
    image: '/images/chicken-thigh.jpg',
    onStick: '3 to 4 skin-on chicken thigh cubes',
    seasoning: 'Salt, or glazed with sweet soy tare',
    description:
      'The yakitori classic. Juicy skin-on thigh, grilled over high heat until the skin crisps and the edges char.',
    tags: [],
    piecesPerStick: 4,
    pieceLabel: 'thigh cubes',
  },
  {
    id: 'chicken-pepper',
    name: 'Chicken with green pepper',
    alt: 'Negima-style · 青椒鸡肉串',
    type: 'food',
    category: 'Chicken',
    image: '/images/chicken-pepper.jpg',
    onStick: '3 chicken thigh cubes with 2 green pepper squares in between',
    seasoning: 'Tare glaze',
    description:
      'Chicken thigh layered with squares of green bell pepper. The pepper chars and sweetens on the grill and cuts through the rich glaze.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'thigh cubes (+2 pepper squares)',
  },
  {
    id: 'prawn',
    name: 'Prawn',
    alt: 'Ebi · 烤虾',
    type: 'food',
    category: 'Seafood',
    image: '/images/prawn.jpg',
    onStick: '1 whole shell-on prawn, skewered tail to head',
    seasoning: 'Salt and a squeeze of lemon',
    description:
      'A whole prawn grilled in its shell to keep it sweet and juicy. Prawns (虾, ha) stand for laughter and happiness at the new year table.',
    tags: ['Lucky'],
    piecesPerStick: 1,
    pieceLabel: 'prawns',
  },
  {
    id: 'pork-asparagus',
    name: 'Pork belly asparagus rolls',
    alt: 'Asupara maki · 芦笋猪肉卷',
    type: 'food',
    category: 'Pork',
    image: '/images/pork-asparagus.jpg',
    onStick: '3 rolls, each thin pork belly wrapped around 4 asparagus pieces',
    seasoning: 'Salt and pepper, or tare',
    description:
      'Thin slices of pork belly rolled around tender asparagus, grilled until the pork is crisp and golden.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'rolls',
  },
  {
    id: 'hanwoo-beef',
    name: 'Hanwoo beef',
    alt: '韩牛串',
    type: 'food',
    category: 'Beef',
    image: '/images/hanwoo-beef.jpg',
    onStick: '3 cubes of Korean Hanwoo beef',
    seasoning: 'Salt and pepper, with wasabi on the side',
    description:
      'Premium, richly marbled Korean beef, seared hot and fast so the outside caramelises and the inside stays pink.',
    tags: ['Premium'],
    piecesPerStick: 3,
    pieceLabel: 'beef cubes',
  },
  {
    id: 'cumin-beef',
    name: 'Cumin beef',
    alt: 'Kao chuan · 孜然牛肉串',
    type: 'food',
    category: 'Beef',
    image: '/images/cumin-beef.jpg',
    onStick: '5 to 6 small Angus beef cubes',
    seasoning: 'Cumin, chilli flakes, salt and sesame',
    description:
      'Chinese street-style kao chuan. Small cubes of Angus beef coated in toasted cumin and chilli, smoky and a little spicy.',
    tags: ['Spicy'],
    piecesPerStick: 6,
    pieceLabel: 'beef cubes',
  },
  {
    id: 'black-pork',
    name: 'Black pork collar',
    alt: 'Tontoro-style · 黑猪肉串',
    type: 'food',
    category: 'Pork',
    image: '/images/black-pork.jpg',
    onStick: '2 to 3 folded slices of black pork collar or belly',
    seasoning: 'Salt and pepper, with yuzu kosho on the side',
    description:
      'Black pork folded onto the stick and grilled until the fat turns crisp and golden. Bouncy, juicy and full of flavour.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'folded slices',
  },
  {
    id: 'chicken-skin',
    name: 'Chicken skin',
    alt: 'Kawa · 鸡皮串',
    type: 'food',
    category: 'Chicken',
    image: '/images/chicken-skin.jpg',
    onStick: 'Chicken skin folded zigzag and packed tight',
    seasoning: 'Salt',
    description:
      'Grilled slowly so the fat renders out, leaving it crisp outside and slightly chewy inside. Dangerously snackable.',
    tags: [],
    piecesPerStick: 1,
    pieceLabel: 'sticks of folded skin',
  },
  {
    id: 'quail-eggs',
    name: 'Quail eggs',
    alt: 'Uzura · 鹌鹑蛋',
    type: 'food',
    category: 'Veg & others',
    image: '/images/quail-eggs.jpg',
    onStick: '4 quail eggs',
    seasoning: 'Marinated in yakitori sauce, glazed on the grill',
    description:
      'Little golden eggs marinated in savoury-sweet yakitori sauce, then glazed on the grill. Golden eggs for a golden year.',
    tags: ['Lucky', 'Limited'],
    piecesPerStick: 4,
    pieceLabel: 'quail eggs',
    limitedTotal: 25,
  },
  {
    id: 'king-oyster',
    name: 'King oyster mushroom',
    alt: 'Eringi · 杏鲍菇',
    type: 'food',
    category: 'Veg & others',
    image: '/images/king-oyster.jpg',
    onStick: '1 thick plank of king oyster mushroom, scored',
    seasoning: 'Butter and soy',
    description:
      'A thick slice of king oyster mushroom, scored so the butter and soy soak in. Meaty, juicy and vegetarian-friendly.',
    tags: ['Vegetarian'],
    piecesPerStick: 1,
    pieceLabel: 'mushroom planks',
  },
  {
    id: 'cocktail-sausages',
    name: 'Chicken cocktail sausages',
    alt: '鸡肉小香肠',
    type: 'food',
    category: 'Veg & others',
    image: '/images/cocktail-sausages.jpg',
    onStick: '3 chicken cocktail sausages, end to end',
    seasoning: 'Grilled until glossy and lightly charred',
    description:
      'Little chicken sausages, scored and grilled until they snap. A favourite with the kids (and everyone else).',
    tags: ['Kids favourite'],
    piecesPerStick: 3,
    pieceLabel: 'sausages',
  },
  // ----------------------------- Drinks -----------------------------
  {
    id: 'coke-light',
    name: 'Coke Light',
    alt: 'Coca-Cola Light · 320 ml can',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/coke-light.jpg',
    onStick: '1 can (320 ml)',
    seasoning: 'Served chilled',
    description: 'Ice-cold and sugar-free, the classic match for anything off the grill.',
    tags: ['No sugar'],
    piecesPerStick: 1,
    pieceLabel: 'cans',
  },
  {
    id: 'pokka-green-tea',
    name: 'Pokka Jasmine Green Tea',
    alt: '绿茶 · packet',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/pokka-green-tea.jpg',
    onStick: '1 packet',
    seasoning: 'Served chilled',
    description: 'Light, fragrant jasmine green tea that cleans up the palate between skewers.',
    tags: [],
    piecesPerStick: 1,
    pieceLabel: 'packets',
  },
  {
    id: 'yeos-green-tea',
    name: "Yeo's Green Tea",
    alt: '绿茶 · packet, less sugar',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/yeos-green-tea.jpg',
    onStick: '1 packet',
    seasoning: 'Served chilled',
    description: "Yeo's first-harvest green tea, lightly sweetened.",
    tags: ['Less sugar'],
    piecesPerStick: 1,
    pieceLabel: 'packets',
  },
  {
    id: 'pokka-lemon-tea',
    name: 'Pokka Ice Lemon Tea',
    alt: '柠檬茶 · packet',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/pokka-ice-lemon-tea.jpg',
    onStick: '1 packet',
    seasoning: 'Served chilled',
    description: 'Sweet and tangy iced lemon tea, a crowd favourite.',
    tags: [],
    piecesPerStick: 1,
    pieceLabel: 'packets',
  },
  {
    id: 'yeos-lemon-tea',
    name: "Yeo's Lemon Tea",
    alt: '柠檬茶 · packet, less sugar',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/yeos-lemon-tea.jpg',
    onStick: '1 packet',
    seasoning: 'Served chilled',
    description: 'Refreshing lemon tea with less sugar.',
    tags: ['Less sugar'],
    piecesPerStick: 1,
    pieceLabel: 'packets',
  },
  {
    id: 'qoo-white-grape',
    name: 'Qoo White Grape',
    alt: '酷儿 · 300 ml can',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/qoo-white-grape.jpg',
    onStick: '1 can (300 ml)',
    seasoning: 'Served chilled',
    description: 'Sweet white grape juice drink. The kids will fight over these.',
    tags: ['Kids favourite'],
    piecesPerStick: 1,
    pieceLabel: 'cans',
  },
  {
    id: 'tiger-citrus',
    name: 'Tiger Citrus',
    alt: 'Tiger Radler Lemon · 2% alcohol',
    type: 'drink',
    category: 'Drinks',
    image: '/images/drinks/tiger-citrus.jpg',
    onStick: '1 can (320 ml)',
    seasoning: 'Served chilled',
    description: 'Light Tiger beer mixed with lemon: zesty, refreshing and only 2% alcohol. For guests aged 18 and above.',
    tags: ['Alcoholic', '18+'],
    piecesPerStick: 1,
    pieceLabel: 'cans',
  },
];

export const FOOD = MENU.filter((m) => m.type === 'food');
export const DRINKS = MENU.filter((m) => m.type === 'drink');
export const MENU_BY_ID = Object.fromEntries(MENU.map((item) => [item.id, item]));

// How to count an item: "3 sticks" / "2 drinks"
export function unitWord(item, n) {
  if (item.type === 'drink') return n === 1 ? 'drink' : 'drinks';
  return n === 1 ? 'stick' : 'sticks';
}

// Split a {id: qty} order into food sticks and drinks
export function countByType(items) {
  let sticks = 0;
  let drinks = 0;
  for (const [id, qty] of Object.entries(items || {})) {
    const item = MENU_BY_ID[id];
    const n = Number(qty) || 0;
    if (!item) continue;
    if (item.type === 'drink') drinks += n;
    else sticks += n;
  }
  return { sticks, drinks };
}

export function describeCounts({ sticks, drinks }) {
  const parts = [];
  if (sticks) parts.push(`${sticks} ${sticks === 1 ? 'stick' : 'sticks'}`);
  if (drinks) parts.push(`${drinks} ${drinks === 1 ? 'drink' : 'drinks'}`);
  return parts.join(' + ') || 'nothing yet';
}

// The limit that applies to an item. `overrides` = limits saved from the admin page.
export function limitFor(item, overrides = {}) {
  const saved = overrides ? overrides[item.id] : undefined;
  if (Number.isInteger(saved) && saved >= 0) return saved;
  const start = STARTING_LIMITS[item.id];
  if (Number.isInteger(start) && start >= 0) return start;
  return DEFAULT_MAX_PER_ORDER;
}
