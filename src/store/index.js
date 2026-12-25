import { configureStore, createSelector, createSlice } from '@reduxjs/toolkit';
import { products } from '@/content';

const KEY = 'mr-sushi-order';

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, n]) => Object.hasOwn(products, id) && Number.isInteger(n) && n > 0 && n < 100),
    );
  } catch {
    return {};
  }
}

const order = createSlice({
  name: 'order',
  initialState: restore(),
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

export const { add, remove, clear } = order.actions;
export const store = configureStore({ reducer: { order: order.reducer } });

store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.getState().order));
  } catch {
    // Private mode: the order just lasts until the tab closes.
  }
});

export const selectOrder = createSelector([(s) => s.order], (items) => {
  const lines = Object.entries(items).map(([id, count]) => ({ ...products[id], count }));
  return {
    lines,
    count: lines.reduce((n, l) => n + l.count, 0),
    total: lines.reduce((n, l) => n + l.count * l.price, 0),
  };
});
