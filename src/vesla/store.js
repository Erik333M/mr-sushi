import { configureStore, createSelector, createSlice } from '@reduxjs/toolkit';
import menu from './menu.json';

export const { cats, items } = menu;
export const dishes = Object.fromEntries(items.map((d) => [d.id, d]));
const KEY = 'sushivesla';

// The prize wheel. `off` is a percentage off the dishes, `dish` a free portion of that dish, `art` its picture on the wheel.
// SLICES lists the wheel clockwise; repeat a prize to make it more likely.
export const PRIZES = {
  off5: { off: 5 },
  off10: { off: 10 },
  fries: { dish: 'kartofel-fri-standard', art: '/wheel-fries.webp' },
  tempura: { dish: 'krevetki-v-tempure', art: '/wheel-tempura.webp' },
};
export const SLICES = ['off10', 'fries', 'off5', 'tempura', 'off10', 'fries', 'off5', 'tempura'];
export const today = () => new Date().toLocaleDateString('sv');

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return {
      prize: Object.hasOwn(PRIZES, saved.prize?.id ?? '') && saved.prize.day === today() ? { id: saved.prize.id, day: saved.prize.day } : null,
      lang: ['hy', 'ru', 'en'].includes(saved.lang) ? saved.lang : 'hy',
      order: Object.fromEntries(
        Object.entries(saved.order ?? {}).filter(([id, n]) => Object.hasOwn(dishes, id) && Number.isInteger(n) && n > 0 && n < 100),
      ),
    };
  } catch {
    return { lang: 'hy', order: {}, prize: null };
  }
}
const saved = restore();

const lang = createSlice({ name: 'lang', initialState: saved.lang, reducers: { setLang: (_, { payload }) => payload } });
const prize = createSlice({ name: 'prize', initialState: saved.prize, reducers: { setPrize: (_, { payload }) => payload } });
const order = createSlice({
  name: 'order',
  initialState: saved.order,
  reducers: {
    add(state, { payload: id }) {
      state[id] = Math.min((state[id] ?? 0) + 1, 99);
    },
    remove(state, { payload: id }) {
      if (state[id] > 1) state[id] -= 1;
      else delete state[id];
    },
    clear: () => ({}),
  },
});

export const { setPrize } = prize.actions;
export const { setLang } = lang.actions;
export const { add, remove, clear } = order.actions;
export const store = configureStore({ reducer: { lang: lang.reducer, order: order.reducer, prize: prize.reducer } });

store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.getState()));
  } catch {
    // Private mode: the order just lasts until the tab closes.
  }
});

// Delivery terms published on yerevan.sushivesla.org.
export const DELIVERY = { fee: 1150, freeAbove: 5500 };

export const selectOrder = createSelector([(s) => s.order, (s) => s.prize], (list, won) => {
  const lines = Object.entries(list).map(([id, count]) => ({ ...dishes[id], count }));
  const total = lines.reduce((n, l) => n + l.count * l.price, 0);
  const prize = won?.day === today() ? { id: won.id, ...PRIZES[won.id] } : null;
  return {
    lines,
    prize,
    saved: prize?.off ? Math.round((total * prize.off) / 100) : 0,
    total,
    count: lines.reduce((n, l) => n + l.count, 0),
    delivery: total > DELIVERY.freeAbove ? 0 : DELIVERY.fee,
  };
});
