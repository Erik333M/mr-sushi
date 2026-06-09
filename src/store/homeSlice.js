import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  highlights: [
    '20 min express pickup',
    'Premium daily seafood',
    'Signature omakase-inspired rolls',
  ],
  categories: [
    {
      title: 'Signature Rolls',
      description: 'Layered flavors with clean heat, citrus, and texture.',
    },
    {
      title: 'Nigiri Sets',
      description: 'Balanced portions for lunch, date nights, and takeout dinners.',
    },
    {
      title: 'Chef Bowls',
      description: 'Fast premium bowls for customers who want sushi flavor with speed.',
    },
  ],
  menu: [
    {
      name: 'Salmon Flame Roll',
      price: '$16',
      description: 'Torched salmon, avocado, yuzu mayo, crispy shallots.',
    },
    {
      name: 'Midnight Dragon',
      price: '$18',
      description: 'Eel, cucumber, black sesame glaze, soft herbs.',
    },
    {
      name: 'Spicy Tuna Crunch',
      price: '$15',
      description: 'Bluefin blend, chili aioli, tempura flakes, scallion.',
    },
    {
      name: 'Nigiri Edit',
      price: '$22',
      description: 'Six premium cuts selected daily by the chef.',
    },
  ],
  testimonials: [
    {
      quote: 'The packaging is sharp, the fish tastes clean, and delivery is consistently fast.',
      author: 'Diana K.',
    },
    {
      quote: 'This feels like a premium sushi bar translated into a modern neighborhood shop.',
      author: 'Mark T.',
    },
  ],
};

const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {},
});

export default homeSlice.reducer;