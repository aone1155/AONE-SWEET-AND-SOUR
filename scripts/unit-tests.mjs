// Unit tests for the order rules (no browser, no dependencies). Run: npm test
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ctx = { window: {}, location: { origin: 'https://example.test' } };
ctx.window.SITE = { whatsapp: '917698242215', domain: 'https://aonesweetandsour.com' };
vm.runInNewContext(readFileSync(new URL('../order-rules.js', import.meta.url), 'utf8'), ctx);
const R = ctx.window.SSOrder;
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓ ' + name); };

t('minimum order is ₹250', () => assert.equal(R.MIN_ORDER, 250));
t('₹249 rejected, ₹250 accepted', () => { assert.equal(R.meetsMinimum(249), false); assert.equal(R.meetsMinimum(250), true); });
t('remaining amount', () => { assert.equal(R.remaining(30), 220); assert.equal(R.remaining(250), 0); assert.equal(R.remaining(999), 0); });
t('line total = price x qty', () => assert.equal(R.lineTotal(30, 9), 270));
t('cart example 100+80+70 = 250', () => assert.equal(R.itemsSubtotal([{ price: 100, qty: 1 }, { price: 80, qty: 1 }, { price: 70, qty: 1 }]), 250));
t('mobile validation', () => {
  for (const ok of ['9876543210', '+91 98765 43210', '098765 43210', '91-9876543210']) assert.equal(R.validMobile(ok), true, ok);
  for (const bad of ['12345', '5876543210', '98765432100', 'abcdefghij', '']) assert.equal(R.validMobile(bad), false, bad);
  assert.equal(R.cleanMobile('+91 98765 43210'), '9876543210');
});
t('name validation', () => { assert.equal(R.validName('Rita Shah'), true); assert.equal(R.validName('A'), false); assert.equal(R.validName('<script>'), false); });
t('quantity validation', () => { for (const q of [1, 5, 999]) assert.equal(R.validQty(q), true); for (const q of [0, -1, 1.5, 1000, NaN, '5x']) assert.equal(R.validQty(q), false, String(q)); });
t('WhatsApp number comes from site config', () => assert.ok(R.waLink('hi').startsWith('https://wa.me/917698242215?text=')));
t('product link uses site domain', () => assert.equal(R.productUrl('p1'), 'https://aonesweetandsour.com/product.html?id=p1'));
t('delivery message', () => assert.equal(R.DELIVERY_MSG, 'Delivery charges will be shared on WhatsApp after you send your order.'));
t('revenue counts delivered only', () => {
  const rev = list => list.filter(o => o.status === 'delivered').reduce((a, o) => a + (+o.total || 0), 0);
  const orders = ['pending', 'confirmed', 'processing', 'dispatched', 'shipped', 'cancelled', 'delivered'].map(s => ({ status: s, total: 100 }));
  assert.equal(rev(orders), 100);
});
console.log(`\n${n} tests passed`);
