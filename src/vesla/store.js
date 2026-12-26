import { configureStore, createSelector, createSlice } from '@reduxjs/toolkit';
import menu from './menu.json';

export const { cats, items } = menu;
export const dishes = Object.fromEntries(items.map((d) => [d.id, d]));
const KEY = 'sushivesla';

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return {
      lang: saved.lang === 'en' ? 'en' : 'hy',
      order: Object.fromEntries(
        Object.entries(saved.order ?? {}).filter(([id, n]) => Object.hasOwn(dishes, id) && Number.isInteger(n) && n > 0 && n < 100),
      ),
    };
  } catch {
    return { lang: 'hy', order: {} };
  }
}
const saved = restore();

const lang = createSlice({ name: 'lang', initialState: saved.lang, reducers: { setLang: (_, { payload }) => payload } });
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

export const { setLang } = lang.actions;
export const { add, remove, clear } = order.actions;
export const store = configureStore({ reducer: { lang: lang.reducer, order: order.reducer } });

store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.getState()));
  } catch {
    // Private mode: the order just lasts until the tab closes.
  }
});

// Delivery terms published on yerevan.sushivesla.org.
export const DELIVERY = { fee: 1150, freeAbove: 5500 };

export const selectOrder = createSelector([(s) => s.order], (list) => {
  const lines = Object.entries(list).map(([id, count]) => ({ ...dishes[id], count }));
  const total = lines.reduce((n, l) => n + l.count * l.price, 0);
  return {
    lines,
    total,
    count: lines.reduce((n, l) => n + l.count, 0),
    delivery: total > DELIVERY.freeAbove ? 0 : DELIVERY.fee,
  };
});
