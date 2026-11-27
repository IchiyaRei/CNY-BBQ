// The menu. Used by both the website and the /api functions (to check orders),
// so keep this file plain JavaScript with no imports.
//
// Edit names, descriptions and limits here. `id` must stay unique and should not
// change once orders come in (orders are stored by id).
//   piecesPerStick / pieceLabel  -> used by the admin prep list ("Quail eggs: 25 sticks = 100 eggs")
//   maxPerGuest                  -> most sticks one order can ask for
//   limitedTotal                 -> optional, shown to guests as "Limited: N sticks"

export const CATEGORIES = ['Chicken', 'Seafood', 'Beef', 'Pork', 'Veg & others'];

export const MENU = [
  {
    id: 'chicken-thigh',
    name: 'Chicken thigh',
    alt: 'Momo · 鸡腿肉串',
    category: 'Chicken',
    image: '/images/chicken-thigh.jpg',
    onStick: '3 to 4 skin-on chicken thigh cubes',
    seasoning: 'Salt, or glazed with sweet soy tare',
    description:
      'The yakitori classic. Juicy skin-on thigh, grilled over high heat until the skin crisps and the edges char.',
    tags: [],
    piecesPerStick: 4,
    pieceLabel: 'thigh cubes',
    maxPerGuest: 6,
  },
  {
    id: 'chicken-pepper',
    name: 'Chicken with green pepper',
    alt: 'Negima-style · 青椒鸡肉串',
    category: 'Chicken',
    image: '/images/chicken-pepper.jpg',
    onStick: '3 chicken thigh cubes with 2 green pepper squares in between',
    seasoning: 'Tare glaze',
    description:
      'Chicken thigh layered with squares of green bell pepper. The pepper chars and sweetens on the grill and cuts through the rich glaze.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'thigh cubes (+2 pepper squares)',
    maxPerGuest: 6,
  },
  {
    id: 'prawn',
    name: 'Prawn',
    alt: 'Ebi · 烤虾',
    category: 'Seafood',
    image: '/images/prawn.jpg',
    onStick: '1 whole shell-on prawn, skewered tail to head',
    seasoning: 'Salt and a squeeze of lemon',
    description:
      'A whole prawn grilled in its shell to keep it sweet and juicy. Prawns (虾, ha) stand for laughter and happiness at the new year table.',
    tags: ['Lucky'],
    piecesPerStick: 1,
    pieceLabel: 'prawns',
    maxPerGuest: 6,
  },
  {
    id: 'pork-asparagus',
    name: 'Pork belly asparagus rolls',
    alt: 'Asupara maki · 芦笋猪肉卷',
    category: 'Pork',
    image: '/images/pork-asparagus.jpg',
    onStick: '3 rolls, each thin pork belly wrapped around 4 asparagus pieces',
    seasoning: 'Salt and pepper, or tare',
    description:
      'Thin slices of pork belly rolled around tender asparagus, grilled until the pork is crisp and golden.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'rolls',
    maxPerGuest: 6,
  },
  {
    id: 'hanwoo-beef',
    name: 'Hanwoo beef',
    alt: '韩牛串',
    category: 'Beef',
    image: '/images/hanwoo-beef.jpg',
    onStick: '3 cubes of Korean Hanwoo beef',
    seasoning: 'Salt and pepper, with wasabi on the side',
    description:
      'Premium, richly marbled Korean beef, seared hot and fast so the outside caramelises and the inside stays pink.',
    tags: ['Premium'],
    piecesPerStick: 3,
    pieceLabel: 'beef cubes',
    maxPerGuest: 4,
  },
  {
    id: 'cumin-beef',
    name: 'Cumin beef',
    alt: 'Kao chuan · 孜然牛肉串',
    category: 'Beef',
    image: '/images/cumin-beef.jpg',
    onStick: '5 to 6 small Angus beef cubes',
    seasoning: 'Cumin, chilli flakes, salt and sesame',
    description:
      'Chinese street-style kao chuan. Small cubes of Angus beef coated in toasted cumin and chilli, smoky and a little spicy.',
    tags: ['Spicy'],
    piecesPerStick: 6,
    pieceLabel: 'beef cubes',
    maxPerGuest: 6,
  },
  {
    id: 'black-pork',
    name: 'Black pork collar',
    alt: 'Tontoro-style · 黑猪肉串',
    category: 'Pork',
    image: '/images/black-pork.jpg',
    onStick: '2 to 3 folded slices of black pork collar or belly',
    seasoning: 'Salt and pepper, with yuzu kosho on the side',
    description:
      'Black pork folded onto the stick and grilled until the fat turns crisp and golden. Bouncy, juicy and full of flavour.',
    tags: [],
    piecesPerStick: 3,
    pieceLabel: 'folded slices',
    maxPerGuest: 6,
  },
  {
    id: 'chicken-skin',
    name: 'Chicken skin',
    alt: 'Kawa · 鸡皮串',
    category: 'Chicken',
    image: '/images/chicken-skin.jpg',
    onStick: 'Chicken skin folded zigzag and packed tight',
    seasoning: 'Salt',
    description:
      'Grilled slowly so the fat renders out, leaving it crisp outside and slightly chewy inside. Dangerously snackable.',
    tags: [],
    piecesPerStick: 1,
    pieceLabel: 'sticks of folded skin',
    maxPerGuest: 6,
  },
  {
    id: 'quail-eggs',
    name: 'Quail eggs',
    alt: 'Uzura · 鹌鹑蛋',
    category: 'Veg & others',
    image: '/images/quail-eggs.jpg',
    onStick: '4 quail eggs',
    seasoning: 'Marinated in yakitori sauce, glazed on the grill',
    description:
      'Little golden eggs marinated in savoury-sweet yakitori sauce, then glazed on the grill. Golden eggs for a golden year.',
    tags: ['Lucky', 'Limited'],
    piecesPerStick: 4,
    pieceLabel: 'quail eggs',
    maxPerGuest: 3,
    limitedTotal: 25,
  },
  {
    id: 'king-oyster',
    name: 'King oyster mushroom',
    alt: 'Eringi · 杏鲍菇',
    category: 'Veg & others',
    image: '/images/king-oyster.jpg',
    onStick: '1 thick plank of king oyster mushroom, scored',
    seasoning: 'Butter and soy',
    description:
      'A thick slice of king oyster mushroom, scored so the butter and soy soak in. Meaty, juicy and vegetarian-friendly.',
    tags: ['Vegetarian'],
    piecesPerStick: 1,
    pieceLabel: 'mushroom planks',
    maxPerGuest: 6,
  },
  {
    id: 'cocktail-sausages',
    name: 'Chicken cocktail sausages',
    alt: '鸡肉小香肠',
    category: 'Veg & others',
    image: '/images/cocktail-sausages.jpg',
    onStick: '3 chicken cocktail sausages, end to end',
    seasoning: 'Grilled until glossy and lightly charred',
    description:
      'Little chicken sausages, scored and grilled until they snap. A favourite with the kids (and everyone else).',
    tags: ['Kids favourite'],
    piecesPerStick: 3,
    pieceLabel: 'sausages',
    maxPerGuest: 6,
  },
];

export const MENU_BY_ID = Object.fromEntries(MENU.map((item) => [item.id, item]));
