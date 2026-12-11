import React from 'https://esm.sh/react@19.3.1';
import { createRoot } from 'https://esm.sh/react-dom@19.3.1/client?deps=react@19.3.1';
import App from './App.js';
import DrawerBrand from './components/DrawerBrand.js';

const runtime = document.createElement('div');
runtime.id = 'aone-react-runtime-root';
document.body.appendChild(runtime);
createRoot(runtime).render(React.createElement(React.StrictMode, null, React.createElement(App)));

const brand = document.querySelector('.drawer-brand');
if (brand && !brand.dataset.reactMounted) {
  brand.dataset.reactMounted = 'true';
  createRoot(brand).render(React.createElement(React.StrictMode, null, React.createElement(DrawerBrand)));
}
