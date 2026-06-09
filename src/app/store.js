import { configureStore } from '@reduxjs/toolkit';
import homeReducer from '@/store/homeSlice';

export const store = configureStore({
  reducer: {
    home: homeReducer,
  },
});