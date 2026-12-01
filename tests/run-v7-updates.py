# TEST-ONLY. Browser tests for the update request (Enquire Now, Rs 250 minimum, Buy Now, viewer, footer, delivery text).
# Uses the same in-memory Firebase mock (tests/mockfb.js) as the older tests. Run: python3 tests/run-v7-updates.py
import json, http.server, threading, socketserver, os, re, sys, functools
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MOCK = open(os.path.join(ROOT, 'tests', 'mockfb.js'), encoding='utf-8').read()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def translate_path(s, p):
        r = super().translate_path(p)
        if not os.path.exists(r) and os.path.exists(r + '.html'): return r + '.html'
        return r
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 8261), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://localhost:8261'

IMGS = [{'url': 'logo.png'}, {'url': 'icon-192.png'}, {'url': 'icon-512.png'}]
SEED = {
 'products': {
  'p1': {'name': 'Imli Candy', 'price': 30, 'oldPrice': 40, 'isActive': True, 'categoryId': 'c1', 'categoryName': 'Imli', 'inStock': True, 'description': 'Tangy tamarind candy.', 'flavours': ['Masala'], 'images': IMGS, 'sku': 'IMLI-1'},
  'p2': {'name': 'Cham Cham', 'price': 100, 'isActive': True, 'categoryId': 'c2', 'categoryName': 'Cham cham', 'inStock': True, 'images': []},
  'p3': {'name': 'Dry Fruit Mix', 'price': 250, 'isActive': True, 'categoryId': 'c3', 'categoryName': 'Dry fruits', 'inStock': True, 'images': IMGS},
  'p4': {'name': 'Sold Out Item', 'price': 90, 'isActive': True, 'categoryId': 'c1', 'categoryName': 'Imli', 'inStock': False},
 },
 'categories': {'c1': {'name': 'Imli', 'isActive': True, 'sortOrder': 10}, 'c2': {'name': 'Cham cham', 'isActive': True, 'sortOrder': 20}, 'c3': {'name': 'Dry fruits', 'isActive': True, 'sortOrder': 30}},
 'banners': {}, 'reviews': {}, 'orders': {}, 'users': {'u1': {'name': 'Rita Shah', 'role': 'customer', 'status': 'active'}}, 'siteSettings': {}, 'presence': {},
}
res = {'pass': 0, 'fail': 0}
def ok(c, m):
    res['pass' if c else 'fail'] += 1; print(('PASS ' if c else 'FAIL ') + m)

with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--no-sandbox'])
    def new(user=False, mobile=True):
        ctx = br.new_context(viewport={'width': 390, 'height': 800} if mobile else {'width': 1280, 'height': 900}, has_touch=mobile)
        ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort() if 'gstatic.com/firebasejs' not in r.request.url else r.fulfill(content_type='text/javascript', body=MOCK))
        ctx.add_init_script("""(() => { try { if (!localStorage.getItem('__fbstore')) localStorage.setItem('__fbstore', JSON.stringify(%s)); %s } catch(e){}
          window.open = (u) => { const a = JSON.parse(sessionStorage.getItem('__opened') || '[]'); a.push(u); sessionStorage.setItem('__opened', JSON.stringify(a)); return {}; }; })();""" % (json.dumps(SEED), "localStorage.setItem('__user', JSON.stringify({uid:'u1',email:'rita@x.com'}));" if user else ""))
        p = ctx.new_page(); p.errs = []
        p.on('pageerror', lambda e: p.errs.append(str(e)))
        return ctx, p

    # ---------- 1. Home cards: Enquire Now directly below Add ----------
    ctx, p = new(); p.goto(BASE + '/index.html'); p.wait_for_selector('.product-card .ss-add')
    ok(p.evaluate("""() => { const a=[...document.querySelectorAll('.product-card .ss-add')]; return a.length>0 && a.every(b=>b.nextElementSibling && b.nextElementSibling.classList.contains('ss-enquire')); }"""), 'Home: every Add button has Enquire Now directly below it')
    ok(p.evaluate("""() => { const a=document.querySelector('.product-card .ss-add').getBoundingClientRect(), e=document.querySelector('.product-card .ss-enquire').getBoundingClientRect(); return Math.abs(a.width-e.width)<2 && e.top>=a.bottom-1 && e.top-a.bottom<14; }"""), 'Home: Enquire Now same width as Add, positioned right below')
    ok(p.evaluate("() => document.querySelector('.ss-add').textContent.trim()") != '' , 'Home: existing Add button still present')

    # ---------- 2. Enquiry popup ----------
    p.evaluate("() => [...document.querySelectorAll('.product-card')].find(c=>c.textContent.includes('Imli Candy')).querySelector('.ss-enquire').click()")
    p.wait_for_selector('.sse-back.open')
    box = p.locator('.sse-box')
    ok('Imli Candy' in box.inner_text() and '₹30' in box.inner_text() and 'Tangy tamarind' in box.inner_text(), 'Popup: shows full name, price, description')
    ok(p.evaluate("() => document.querySelector('.sse-img').getAttribute('src')") == 'logo.png', "Popup: shows the product's own image")
    ok(p.evaluate("() => !!document.querySelector('.sse-head img[src=\"logo.png\"]')"), 'Popup: shows Sweet & Sour logo')
    ok('SKU: IMLI-1' in box.inner_text() and 'Masala' in box.inner_text() and 'In stock' in box.inner_text(), 'Popup: shows available product info (SKU, flavours, stock)')
    ok(p.evaluate("() => document.querySelector('.sse-wa').disabled"), 'Popup: WhatsApp disabled at Rs 30')
    ok('Add ₹220 more' in box.inner_text(), 'Popup: shows additional value needed (₹220)')
    p.fill('.sse-n', 'Rita Shah'); p.fill('.sse-mb', '9876543210')
    ok(p.evaluate("() => document.querySelector('.sse-wa').disabled"), 'Popup: still blocked below Rs 250 even with valid details')
    for _ in range(7): p.click('.sse-p')
    ok(p.inner_text('.sse-t') == '₹240' and p.evaluate("() => document.querySelector('.sse-wa').disabled"), 'Popup: qty 8 = ₹240 -> still blocked')
    p.click('.sse-p')
    ok(p.inner_text('.sse-t') == '₹270' and not p.evaluate("() => document.querySelector('.sse-wa').disabled"), 'Popup: qty 9 = ₹270 -> WhatsApp enabled')
    p.fill('.sse-mb', '12345')
    ok(p.evaluate("() => document.querySelector('.sse-wa').disabled"), 'Popup: invalid mobile blocks submit')
    p.fill('.sse-mb', '+91 98765 43210'); p.click('.sse-wa')
    url = p.evaluate("() => JSON.parse(sessionStorage.getItem('__opened')||'[]')[0]") or ''
    msg = __import__('urllib.parse', fromlist=['x']).unquote(url)
    ok(url.startswith('https://wa.me/917698242215?text='), 'WhatsApp: opens business number 917698242215 from site config')
    ok(all(x in msg for x in ['Rita Shah', '9876543210', 'Imli Candy', 'logo.png', '₹30', 'Quantity: 9', '₹270', 'product.html?id=p1', 'delivery']), 'WhatsApp message has name, mobile, product, image URL, price, qty, total, link, delivery request')
    ok(not p.evaluate("() => document.querySelector('.sse-back').classList.contains('open')"), 'Popup closes after sending')
    ctx.close()

    # ---------- 3. Cart ----------
    ctx, p = new(user=True)
    p.goto(BASE + '/cart.html')
    p.evaluate("() => localStorage.setItem('ss_cart_v1', JSON.stringify([{id:'p1',qty:1,price:30,oldPrice:40,name:'Imli Candy',image:'logo.png'}]))")
    p.reload(); p.wait_for_selector('.cart-summary')
    t = p.inner_text('.cart-summary')
    ok(p.evaluate("() => document.querySelector('.checkout-btn').disabled"), 'Cart: single product below Rs 250 is accepted but checkout disabled')
    ok('Minimum order value is ₹250' in t and 'Add ₹220 more' in t, 'Cart: shows remaining amount message')
    ok(p.locator('.continue-shopping-btn').count() == 1, 'Cart: Continue Shopping button shown')
    ok(not re.search(r'FREE|₹49|₹99|Free', t) and 'Delivery charges will be shared on WhatsApp after you send your order.' in t, 'Cart: no free-delivery / fixed delivery price; WhatsApp delivery message shown')
    ok('₹30' in t and '₹20' not in t.split('Total')[-1][:12], 'Cart: total = product total (no double discount)')
    p.evaluate("() => localStorage.setItem('ss_cart_v1', JSON.stringify([{id:'p1',qty:1,price:100,name:'A'},{id:'p2',qty:1,price:80,name:'B'},{id:'p4',qty:1,price:70,name:'C'}]))")
    p.reload(); p.wait_for_selector('.cart-summary')
    ok(not p.evaluate("() => document.querySelector('.checkout-btn').disabled"), 'Cart: 100+80+70 = ₹250 enables checkout')
    p.click('.checkout-btn'); p.wait_for_url('**/checkout.html')
    p.wait_for_selector('#placeOrderBtn')
    ok(True, 'Cart: checkout opens at exactly ₹250')
    ctx.close()

    # ---------- 4. Checkout bypass attempts ----------
    ctx, p = new(user=True)
    p.goto(BASE + '/checkout.html'); p.evaluate("() => localStorage.setItem('ss_cart_v1', JSON.stringify([{id:'p1',qty:1,price:30,name:'Imli Candy'}]))")
    p.reload(); p.wait_for_selector('.empty-state')
    ok('Minimum order value is ₹250' in p.inner_text('#checkoutContainer') and p.locator('#placeOrderBtn').count() == 0, 'Checkout: typing /checkout.html with a ₹30 cart is blocked')
    # tampered price in storage: real price (Firestore) must win
    p.evaluate("() => localStorage.setItem('ss_cart_v1', JSON.stringify([{id:'p1',qty:9,price:999,name:'Imli Candy'}]))")
    p.reload(); p.wait_for_selector('#placeOrderBtn')
    p.fill('#fullName', 'Rita Shah'); p.fill('#phone', '9876543210'); p.fill('#address', '12 Main Road'); p.fill('#area', 'Adajan'); p.fill('#city', 'Surat'); p.fill('#state', 'Gujarat'); p.fill('#pincode', '395009')
    p.click('#placeOrderBtn'); p.wait_for_url('**/order-success**')
    wa = __import__('urllib.parse', fromlist=['x']).unquote(p.evaluate("() => JSON.parse(sessionStorage.getItem('__opened')||'[]')[0]") or '') 
    ok('₹270' in wa and '₹8991' not in wa, 'Checkout: tampered localStorage price ignored; live Firestore price (30 x 9 = ₹270) used')
    ok('Delivery' in wa and 'Please share on WhatsApp' in wa and 'FREE' not in wa, 'Checkout: WhatsApp message asks delivery charge on WhatsApp')
    ctx.close()
    ctx, p = new(user=False); p.goto(BASE + '/checkout.html')
    p.evaluate("() => localStorage.setItem('ss_cart_v1', JSON.stringify([{id:'p3',qty:1,price:250,name:'Dry Fruit Mix'}]))"); p.reload(); p.wait_for_selector('.empty-state')
    ok('Please Login' in p.inner_text('#checkoutContainer'), 'Checkout: normal cart checkout still needs login')
    ctx.close()

    # ---------- 5. Buy Now (guest) ----------
    ctx, p = new(user=False); p.goto(BASE + '/product.html?id=p1'); p.wait_for_selector('#buyNowBtn')
    p.click('#buyNowBtn'); p.wait_for_selector('#minOrderModal')
    mt = p.inner_text('#minOrderModal')
    ok('Minimum order value is ₹250' in mt and 'Add more products to continue.' in mt and '₹30' in mt and '₹220' in mt, 'Buy Now < ₹250: shows message, current total, remaining')
    ok(p.locator('#mmPlus').count() == 1 and p.locator('#mmMore').count() == 1, 'Buy Now < ₹250: increase quantity + Add More Products options present')
    for _ in range(8): p.click('#mmPlus')
    ok(p.locator('#mmGo').count() == 1, 'Buy Now: increasing quantity to 9 (₹270) offers checkout')
    p.click('#mmGo'); p.wait_for_url('**/checkout.html?buynow=1'); p.wait_for_selector('#placeOrderBtn')
    ok('login.html' not in p.url, 'Buy Now >= ₹250: reaches checkout WITHOUT login')
    p.fill('#fullName', 'Guest Buyer'); p.fill('#phone', '9876543210'); p.fill('#address', '1 Road'); p.fill('#area', 'A'); p.fill('#city', 'Surat'); p.fill('#state', 'Gujarat'); p.fill('#pincode', '395009')
    p.click('#placeOrderBtn'); p.wait_for_url('**/order-success**')
    ok(p.evaluate("() => (JSON.parse(sessionStorage.getItem('__opened')||'[]')[0]||'').startsWith('https://wa.me/917698242215')"), 'Buy Now guest: order sent through the existing WhatsApp flow')
    ctx.close()
    ctx, p = new(user=False); p.goto(BASE + '/product.html?id=p1'); p.wait_for_selector('#buyNowBtn'); p.click('#buyNowBtn'); p.wait_for_selector('#mmMore'); p.click('#mmMore'); p.wait_for_url('**/login.html**')
    ok(True, 'Buy Now: Add More Products for a guest goes through login (cart stays login-protected)')
    ctx.close()
    ctx, p = new(user=True); p.goto(BASE + '/product.html?id=p1'); p.wait_for_selector('#buyNowBtn'); p.click('#buyNowBtn'); p.wait_for_selector('#mmMore'); p.click('#mmMore'); p.wait_for_url('**/cart.html')
    ok(p.evaluate("() => JSON.parse(localStorage.getItem('ss_cart_v1')).length") == 1, 'Buy Now: Add More Products (logged in) keeps product and opens cart')
    ctx.close()

    # ---------- 6. Full-screen viewer ----------
    ctx, p = new(user=False); p.goto(BASE + '/product.html?id=p1'); p.wait_for_selector('#mainProductImage')
    p.click('.main-image'); p.wait_for_selector('.ssv.open')
    ok(p.inner_text('.ssv-count') == '1 / 3', 'Viewer: opens full screen with image counter')
    p.click('.ssv-next'); ok(p.inner_text('.ssv-count') == '2 / 3', 'Viewer: next image works')
    p.wait_for_function("() => document.querySelector('.ssv-img').getAttribute('src')==='icon-192.png'")
    ok(True, 'Viewer: loads the original image URL (not the resized thumbnail)')
    p.click('.ssv-prev'); p.wait_for_function("() => document.querySelector('.ssv-img').getAttribute('src')==='logo.png'")
    sc = lambda: p.evaluate("() => { const m=document.querySelector('.ssv-img').style.transform.match(/scale\\(([\\d.]+)\\)/); return m?parseFloat(m[1]):1; }")
    p.mouse.dblclick(195, 400); ok(sc() > 1.5, 'Viewer: double-click/double-tap zoom (scale %.1f)' % sc())
    tr0 = p.evaluate("() => document.querySelector('.ssv-img').style.transform")
    p.mouse.move(195, 400); p.mouse.down(); p.mouse.move(235, 430, steps=4); p.mouse.up()
    ok(p.evaluate("() => document.querySelector('.ssv-img').style.transform") != tr0, 'Viewer: drag/pan while zoomed')
    p.mouse.dblclick(195, 400); ok(sc() == 1, 'Viewer: double-tap again resets zoom')
    # pinch with two synthetic pointers
    p.evaluate("""() => { const st=document.querySelector('.ssv-stage'); const ev=(t,id,x,y)=>st.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch',isPrimary:id===1}));
      ev('pointerdown',1,150,400); ev('pointerdown',2,240,400); ev('pointermove',1,100,400); ev('pointermove',2,290,400); ev('pointerup',1,100,400); ev('pointerup',2,290,400); }""")
    ok(sc() > 1.5, 'Viewer: two-finger pinch zoom (scale %.1f)' % sc())
    p.evaluate("() => document.querySelector('.ssv-stage').dispatchEvent(new WheelEvent('wheel',{deltaY:-200,clientX:195,clientY:400,bubbles:true,cancelable:true}))")
    ok(sc() > 1, 'Viewer: wheel zoom (desktop)')
    p.click('.ssv-x'); ok(not p.evaluate("() => document.querySelector('.ssv').classList.contains('open')"), 'Viewer: close button works')
    ok(p.locator('.thumbnails img').count() == 3 and p.locator('.product-gallery').count() == 1, 'Product gallery preserved')
    ctx.close()

    # ---------- 7. Footer ----------
    ctx, p = new(user=False, mobile=False); p.goto(BASE + '/index.html'); p.wait_for_selector('.ssf-brand')
    ok(p.locator('.ssf-brand img').count() == 1 and p.locator('.ssf-brand h4').count() == 0, 'Footer: logo kept, brand-name text removed')
    ok('Authentic Khattu Kharu' in p.inner_text('.ssf-brand p'), 'Footer: tagline beside logo')
    fs = p.evaluate("() => { const e=document.querySelector('.ssf-brand p'), i=document.querySelector('.ssf-brand img'); const a=e.getBoundingClientRect(), b=i.getBoundingClientRect(); return {f:getComputedStyle(e).fontFamily, size:parseFloat(getComputedStyle(e).fontSize), sameRow: a.left>b.right-2 && a.top<b.bottom && a.bottom>b.top, mid:Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)}; }")
    ok('Playfair' in fs['f'] and fs['size'] > 13 and fs['sameRow'] and fs['mid'] < 8, 'Footer: tagline uses brand-name font stack, larger, vertically aligned with logo: %s' % fs)
    ok(p.locator('.ssf-acc').count() == 4 and p.locator('.ssf-bottom').count() == 1, 'Footer: accordions and bottom bar untouched')
    ctx.close()

    # ---------- 8. Products page + related ----------
    ctx, p = new(); p.goto(BASE + '/products.html'); p.wait_for_selector('.product-card')
    ok(p.locator('.product-card .ss-enquire').count() == p.locator('.product-card').count() > 0, 'Products page: Enquire Now on every card')
    ok(p.evaluate("() => { const c=document.querySelector('.product-card'); return c.lastElementChild.classList.contains('ss-enquire'); }"), 'Products page: Enquire Now is the last element of the card')
    ctx.close()

    # ---------- 9. No decorative splash on home ----------
    ctx, p = new(); p.goto(BASE + '/index.html'); p.wait_for_selector('.product-card')
    ok(p.locator('#entryOverlay').count() == 0, 'Home: decorative splash overlay removed')
    ctx.close()
    br.close()
print('\nPASS %d  FAIL %d' % (res['pass'], res['fail'])); sys.exit(1 if res['fail'] else 0)
