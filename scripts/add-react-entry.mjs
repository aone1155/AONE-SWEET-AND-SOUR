import fs from 'node:fs';

const pages = [
  'index.html', 'about.html', 'account.html',
  'account-setup.html', 'admin.html', 'cart.html',
  'categories.html', 'checkout.html', 'contact.html',
  'forgot-password.html', 'login.html', 'order-details.html',
  'order-success.html', 'orders.html', 'privacy-policy.html',
  'product.html', 'products.html', 'refund-shipping-policy.html',
  'signup.html', 'wishlist.html', '404.html'
];

for (const page of pages) {
  if (!fs.existsSync(page)) continue;

  let html = fs.readFileSync(page, 'utf8');

  if (!html.includes('/src/main.jsx')) {
    html = html.replace(
      /<\/body>/i,
      '  <script type="module" src="/src/main.jsx"></script>\n</body>'
    );
    fs.writeFileSync(page, html);
    console.log('React connected:', page);
  } else {
    console.log('Already connected:', page);
  }
}
