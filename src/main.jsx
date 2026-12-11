import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import DrawerBrand from './components/DrawerBrand.jsx';

const runtime = document.createElement('div'); runtime.id = 'aone-react-runtime-root'; document.body.appendChild(runtime);
createRoot(runtime).render(<React.StrictMode><App /></React.StrictMode>);

const brand = document.querySelector('.drawer-brand');
if (brand && !brand.dataset.reactMounted) { brand.dataset.reactMounted = 'true'; createRoot(brand).render(<React.StrictMode><DrawerBrand /></React.StrictMode>); }
