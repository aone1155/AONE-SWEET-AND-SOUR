import React from 'react';
import { createRoot } from 'react-dom/client';
import DrawerBrand from './components/DrawerBrand.jsx';

const brand = document.querySelector('.drawer-brand');

if (brand && !brand.dataset.reactMounted) {
  brand.dataset.reactMounted = 'true';

  const root = createRoot(brand);
  root.render(
    <React.StrictMode>
      <DrawerBrand />
    </React.StrictMode>
  );
}
