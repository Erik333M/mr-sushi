// Everything a visitor reads about the food lives here. Edit names, text and prices in this file.
export const INSTAGRAM = {
  handle: '@mr_sushi_yvn',
  url: 'https://www.instagram.com/mr_sushi_yvn/',
  message: 'https://ig.me/m/mr_sushi_yvn',
};

export const dishes = [
  {
    id: 'salmon-flame',
    name: 'Salmon Flame Roll',
    price: 16,
    text: 'Torched salmon, avocado, yuzu mayo, crispy shallots.',
    field: 'water',
    rolls: ['salmon'],
  },
  {
    id: 'midnight-dragon',
    name: 'Midnight Dragon',
    price: 18,
    text: 'Eel, cucumber, black sesame glaze.',
    field: 'red',
    rolls: ['dragon'],
  },
  {
    id: 'spicy-tuna',
    name: 'Spicy Tuna Crunch',
    price: 15,
    text: 'Bluefin blend, chili aioli, tempura flakes, scallion.',
    field: 'ink',
    rolls: ['tuna'],
  },
  {
    id: 'mr-sushi-set',
    name: 'Mr. Sushi Set',
    price: 22,
    text: 'The house mix: one plate, several of our rolls.',
    field: 'salmon',
    rolls: ['tuna', 'dragon', 'salmon'],
  },
];

export const sets = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `set-${n}`, name: `Set ${n}`, price: 30 }));

export const products = Object.fromEntries([...dishes, ...sets].map((p) => [p.id, p]));
