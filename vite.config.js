import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: [
        'index.html',
        'about.html',
        'account.html',
        'account-setup.html',
        'admin.html',
        'cart.html',
        'categories.html',
        'checkout.html',
        'contact.html',
        'forgot-password.html',
        'login.html',
        'order-details.html',
        'order-success.html',
        'orders.html',
        'privacy-policy.html',
        'product.html',
        'products.html',
        'refund-shipping-policy.html',
        'signup.html',
        'wishlist.html',
        '404.html'
      ]
    }
  }
});
