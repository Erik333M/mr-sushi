import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import '@fontsource/zen-maru-gothic/latin-500.css';
import '@fontsource/zen-maru-gothic/latin-700.css';
import '@fontsource/zen-maru-gothic/latin-900.css';
import { store } from '@/store';
import Layout from './Layout';
import { DishPage, Home, Menu, NotFound, OrderPage, Sets } from './pages';
import './site.css';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/option-3.html', element: <Home /> },
      { path: '/menu', element: <Menu /> },
      { path: '/menu/:id', element: <DishPage /> },
      { path: '/sets', element: <Sets /> },
      { path: '/order', element: <OrderPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);
