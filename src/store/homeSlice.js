import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  highlights: [
    'Black-first MR SUSHI identity',
    'Instagram-first customer contact',
    'Premium rolls with dark red accents',
  ],
  categories: [
    {
      title: 'Signature Rolls',
      description: 'Hero products styled to look premium, rich, and immediately craveable.',
    },
    {
      title: 'Nigiri Sets',
      description: 'Clean cuts and balanced portions for customers who want a more classic order.',
    },
    {
      title: 'Hot Plates',
      description: 'Warm options that let the brand sell beyond raw sushi and increase order range.',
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
      description: 'Eel, cucumber, black sesame glaze, and a darker presentation style.',
    },
    {
      name: 'Spicy Tuna Crunch',
      price: '$15',
      description: 'Bluefin blend, chili aioli, tempura flakes, scallion.',
    },
    {
      name: 'MR SUSHI Set',
      price: '$22',
      description: 'A premium mixed set positioned as a branded signature order.',
    },
  ],
  sets: [
    { name: 'set1', price: '$30' },
    { name: 'set2', price: '$30' },
    { name: 'set3', price: '$30' },
    { name: 'set4', price: '$30' },
    { name: 'set5', price: '$30' },
    { name: 'set6', price: '$30' },
  ],
  testimonials: [
    {
      quote: 'The branding feels premium and the food photography style makes the page look serious.',
      author: 'Instagram visitor',
    },
    {
      quote: 'The dark red and black palette gives MR SUSHI a much stronger identity than a generic sushi site.',
      author: 'Returning customer',
    },
  ],
};

const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {},
});

export default homeSlice.reducer;
