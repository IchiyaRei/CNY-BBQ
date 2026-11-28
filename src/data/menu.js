// =============================== THE MENU ===============================
// Since the admin page can add, edit and delete items, the live menu is kept in
// the Google Sheet ("Menu" tab). The items below are only the STARTING menu:
// they are copied into the sheet automatically the first time the site runs
// (when the Menu tab is empty), and shown if the sheet can't be reached.
// After that, change things on the website: Host login > Menu items.
//
// To start over from this file: delete every row of the Menu tab (keep it empty)
// and reload the website.

// Most of one item a guest can put in a single order (0 = not available)
export const DEFAULT_MAX_PER_ORDER = 10;
export const STARTING_LIMITS = { 'quail-eggs': 4 }; // items not listed use DEFAULT_MAX_PER_ORDER

// Total stock for the whole event, shared by all orders. Not listed = not tracked (unlimited).
export const STARTING_STOCK = { 'quail-eggs': 25 };

// Fields every item has (also the columns of the Menu tab):
//   id            unique, never change it once orders come in (orders are stored by id)
//   type          'food' (BBQ tab, counted in sticks), 'soup' (Hotpot tab, soup bases),
//                 'hotpot' (Hotpot tab, items), 'snack' (Snacks tab) or 'drink' (Drinks tab)
//   category      e.g. Chicken / Seafood / Beef / Pork / Veg & others / Drinks
//   name          English name (Title Case)          zh / ja  Chinese / Japanese names (optional)
//   description   shown on the item's page
//   onStick       "On the stick" for food, "Size" for drinks
//   seasoning     "Seasoning" for food, "Serving" for drinks
//   tags          small labels, e.g. Spicy, Lucky, 18+
//   piecesPerStick / pieceLabel   for the admin prep list ("25 sticks = 100 quail eggs")
//   maxPerOrder   most per order         stock   total for the event (blank = unlimited)
//   image         photo address          sort    position on the menu (smaller = earlier)


const STARTING_ITEMS = [
  {
    id: 'chicken-thigh',
    name: 'Yakitori Chicken Thigh',
    zh: '日式鸡腿肉串',
    ja: 'Momo',
    type: 'food',
    category: 'Chicken',
    image: '/images/chicken-thigh.jpg',
    onStick: '3 to 4 skin-on chicken thigh cubes',
    seasoning: 'Salt, or glazed with sweet soy tare',
    description:
      'The Japanese yakitori classic. Juicy skin-on thigh, grilled over high heat until the skin crisps and the edges char.',
    tags: [],
    piecesPerStick: 4,
    pieceLabel: 'thigh cubes',
  },
  {
    id: 'cumin-chicken',
    name: 'Cumin Chicken Thigh',
    zh: '孜然鸡腿肉串',
    ja: 'Kumin Momo',
    type: 'food',
    category: 'Chicken',
    image: null, // add /images/cumin-chicken.jpg when you have the photo
    onStick: '3 to 4 skin-on chicken thigh cubes',
    seasoning: 'Cumin, chilli flakes, salt and sesame',
    description:
      'Chinese street-style 烤串. The same juicy thigh as the yakitori, but coated in toasted cumin and chilli for a smoky, spicy kick.',
    tags: ['Spicy'],
    piecesPerStick: 4,
    pieceLabel: 'thigh cubes',
  },
  {
    id: 'cumin-chicken-wings',
    name: 'Cumin Chicken Wings',
    zh: '孜然烤鸡翅',
    ja: 'Tebasaki',
    type: 'food',
    category: 'Chicken',
    image: null, // add /images/cumin-chicken-wings.jpg when you have the photo
    onStick: '2 chicken mid-joint wings, side by side',
    seasoning: 'Soy, honey and garlic marinade, finished with cumin and chilli',
    description:
      'Chinese street-style 烤串 wings. Marinated overnight, grilled until the skin is crisp and sticky, then dusted with cumin and chilli.',
    tags: ['Spicy'],
    piecesPerStick: 2,
    pieceLabel: 'wings',
  },
  {
    id: 'chicken-pepper',
    name: 'Chicken with Green Pepper',
    zh: '青椒鸡肉串',
    ja: 'Momo Pīman',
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
    zh: '烤虾',
    ja: 'Ebi',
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
    name: 'Pork Belly Asparagus Rolls',
    zh: '芦笋猪肉卷',
    ja: 'Asupara Maki',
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
    name: 'Hanwoo Beef',
    zh: '韩牛串',
    ja: 'Hanu Gyūkushi',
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
    name: 'Cumin Beef',
    zh: '孜然牛肉烤串',
    ja: 'Kumin Gyūkushi',
    type: 'food',
    category: 'Beef',
    image: '/images/cumin-beef.jpg',
    onStick: '5 to 6 small Angus beef cubes',
    seasoning: 'Cumin, chilli flakes, salt and sesame',
    description:
      'Chinese street-style 烤串. Small cubes of Angus beef coated in toasted cumin and chilli, smoky and a little spicy.',
    tags: ['Spicy'],
    piecesPerStick: 6,
    pieceLabel: 'beef cubes',
  },
  {
    id: 'black-pork',
    name: 'Black Pork Collar',
    zh: '黑猪颈肉串',
    ja: 'Kurobuta Tontoro',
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
    name: 'Chicken Skin',
    zh: '鸡皮串',
    ja: 'Kawa',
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
    name: 'Quail Eggs',
    zh: '鹌鹑蛋',
    ja: 'Uzura',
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
  },
  {
    id: 'king-oyster',
    name: 'King Oyster Mushroom',
    zh: '杏鲍菇',
    ja: 'Eringi',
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
    name: 'Chicken Cocktail Sausages',
    zh: '鸡肉小香肠',
    ja: 'Uinnā',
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
    zh: '轻怡可乐',
    ja: 'Kōra Raito',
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
    zh: '茉莉绿茶',
    ja: 'Jasumin Ryokucha',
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
    zh: '杨协成绿茶',
    ja: 'Ryokucha',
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
    zh: '冰柠檬茶',
    ja: 'Aisu Remon Tī',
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
    zh: '杨协成柠檬茶',
    ja: 'Remon Tī',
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
    zh: '酷儿白葡萄',
    ja: 'Qoo Shiro Budō',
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
    zh: '虎牌柠檬啤酒',
    ja: 'Remon Rādorā',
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

export const STARTING_MENU = STARTING_ITEMS.map((item, i) => ({
  ...item,
  maxPerOrder: STARTING_LIMITS[item.id] ?? DEFAULT_MAX_PER_ORDER,
  stock: STARTING_STOCK[item.id] ?? null,
  sort: (i + 1) * 10,
}));

// ============================ MENU SECTIONS ============================
// Every item has a `type`. Each type belongs to a tab on the Menu page (/menu#bbq etc.).
// The Hotpot tab shows two parts: soup bases first, then hotpot items.
//   wide: true  -> photos are wide strips on black (the skewers); otherwise product
//                  photos on white, shown like the drinks
export const TYPES = {
  food:   { label: 'BBQ',          tab: 'bbq',    one: 'stick',       many: 'sticks',       wide: true,
            fields: { onStick: 'On the stick', seasoning: 'Seasoning' }, pieceLabel: 'pieces' },
  soup:   { label: 'Soup base',    tab: 'hotpot', one: 'soup base',   many: 'soup bases',
            fields: { onStick: 'Size', seasoning: 'Flavour' },           pieceLabel: 'pots' },
  hotpot: { label: 'Hotpot item',  tab: 'hotpot', one: 'hotpot item', many: 'hotpot items',
            fields: { onStick: 'Portion', seasoning: 'Serving' },        pieceLabel: 'portions' },
  snack:  { label: 'Snack',        tab: 'snacks', one: 'snack',       many: 'snacks',
            fields: { onStick: 'Size', seasoning: 'Serving' },           pieceLabel: 'packs' },
  drink:  { label: 'Drink',        tab: 'drinks', one: 'drink',       many: 'drinks',
            fields: { onStick: 'Size', seasoning: 'Serving' },           pieceLabel: 'drinks' },
};
export const TYPE_ORDER = ['food', 'soup', 'hotpot', 'snack', 'drink'];

// The four tabs of the Menu page, in order
export const TABS = [
  { id: 'bbq', label: 'BBQ', types: ['food'] },
  { id: 'hotpot', label: 'Hotpot', types: ['soup', 'hotpot'] },
  { id: 'snacks', label: 'Snacks', types: ['snack'] },
  { id: 'drinks', label: 'Drinks', types: ['drink'] },
];

export function typeInfo(type) {
  return TYPES[type] || TYPES.food;
}

export function isWide(item) {
  return Boolean(item && typeInfo(item.type).wide);
}

// Default category for a new item of each type
export function defaultCategory(type) {
  return { food: 'Veg & others', soup: 'Soup base', hotpot: 'Hotpot', snack: 'Snacks', drink: 'Drinks' }[type] || 'Other';
}

export const FOOD_CATEGORIES = ['Chicken', 'Seafood', 'Beef', 'Pork', 'Veg & others'];

// Second line under each name, the same format for every item: "中文 · Japanese".
// Names left empty are skipped.
export function altName(item) {
  return [item.zh, item.ja].filter(Boolean).join(' · ');
}

// How to count an item: "3 sticks" / "2 drinks" / "1 soup base"
export function unitWord(item, n) {
  const t = typeInfo(item && item.type);
  return n === 1 ? t.one : t.many;
}

// Count a {id: qty} order per type: { food: 4, soup: 1, hotpot: 0, snack: 2, drink: 3 }. byId = { id: item }
export function countByType(items, byId) {
  const counts = Object.fromEntries(TYPE_ORDER.map((t) => [t, 0]));
  for (const [id, qty] of Object.entries(items || {})) {
    const n = Number(qty) || 0;
    const type = byId && byId[id] && TYPES[byId[id].type] ? byId[id].type : 'food';
    counts[type] += n;
  }
  return counts;
}

// "4 sticks + 1 soup base + 3 drinks"
export function describeCounts(counts) {
  const parts = TYPE_ORDER.filter((t) => counts[t]).map((t) => `${counts[t]} ${counts[t] === 1 ? TYPES[t].one : TYPES[t].many}`);
  return parts.join(' + ') || 'nothing yet';
}

// Most of this item a guest can order right now: the per-order limit, and no more
// than what's left in stock. left = null means stock isn't tracked.
export function maxAllowed(item, left) {
  const limit = Number.isInteger(item.maxPerOrder) ? item.maxPerOrder : DEFAULT_MAX_PER_ORDER;
  return left === null || left === undefined ? limit : Math.max(0, Math.min(limit, left));
}
