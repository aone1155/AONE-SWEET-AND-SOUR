const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.ico':'image/x-icon'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('nf');}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(8099);
const mock=fs.readFileSync('/home/claude/test/mockfb.js','utf8');
const seed=require('./seed.js')();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m);};
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--no-sandbox']});
 async function page(opts={}){const ctx=await br.newContext({viewport:opts.mobile?{width:390,height:800}:{width:1280,height:900},baseURL:'http://localhost:8099'});
  await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await ctx.route(/gstatic\.com\/firebasejs/,r=>r.fulfill({contentType:'text/javascript',body:mock}));
  await ctx.addInitScript(([s,u])=>{try{if(!localStorage.getItem('__fbstore'))localStorage.setItem('__fbstore',JSON.stringify(s));if(u)localStorage.setItem('__user',JSON.stringify(u));}catch(e){}},[seed,opts.user||null]);
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>{if(!/Access is denied/.test(e.message))p.errs.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR/.test(m.text()))p.errs.push(m.text());});return p;}
 // ---------- HOME ----------
 let p=await page({user:{uid:'u1',email:'a@b.c',displayName:'A'}});await p.goto('/index.html');await p.waitForSelector('.product-card',{timeout:8000});await p.waitForTimeout(1200);
 ok(p.errs.length===0,'home: no JS errors '+JSON.stringify(p.errs));
 ok(await p.$eval('html',h=>!h.classList.contains('ss-themed')),'home: default theme keeps current design (no overrides)');
 ok(await p.$$eval('.cat-circle',e=>e[0].dataset.category==='all'&&e[0].classList.contains('active')),'categories: ALL first & selected by default');
 ok(await p.$eval('.cat-circle .cc-img.logo img',i=>/logo\.png/.test(i.src)),'categories: logo inside ALL');
 ok(await p.$$eval('#productGrid .product-card',e=>e.length)===4,'all products shown (4/4), no Load More');
 ok(!(await p.$('#loadMoreBtn')),'load more button removed');
 await p.evaluate(()=>document.querySelector('.cat-circle[data-category="c1"]').click());await p.waitForTimeout(500);
 ok(await p.$$eval('#productGrid .product-card',e=>e.length)===2,'category filter works (Imli=2)');
 ok(await p.$$eval('.cat-circle.active',e=>e.length>=1&&e.every(x=>x.dataset.category==='c1')),'selected category highlighted (all copies agree)');
 await p.evaluate(()=>document.querySelector('.cat-circle[data-category="all"]').click());await p.waitForTimeout(400);
 ok(await p.$$eval('#productGrid .product-card',e=>e.length)===4,'ALL shows every product');
 ok(await p.$$eval('[data-sec="bestSellers"] .product-card',e=>e.length)===1,'Best Sellers section from flags');
 ok(await p.$$eval('[data-sec="newArrivals"] .product-card',e=>e.length)===1,'New Arrivals section');
 ok(await p.$$eval('[data-sec="offers"] .product-card',e=>e.length)===2,'Offers section (discounted)');
 ok(await p.$eval('[data-sec="reviews"]',e=>!e.hidden),'Reviews section shows approved review');
 ok(await p.$eval('.product-card .prod-name-gu',e=>e.textContent==='ચમચમ'),'Gujarati name displayed');
 ok(await p.$$eval('.product-card .ss-add',e=>e.some(b=>b.disabled&&/Out of stock/.test(b.textContent))),'out-of-stock button disabled');
 // search
 ok(await p.$eval('#ssSearchPanel',e=>!e.classList.contains('open')),'search closed initially');
 await p.click('#ssSearchToggle');await p.waitForTimeout(500);
 ok(await p.$eval('#ssSearchPanel',e=>e.classList.contains('open')),'search opens');
 await p.fill('#searchInput','imli');await p.waitForTimeout(300);
 ok(await p.$eval('#searchSuggestions',e=>e.classList.contains('show')&&/Imli/.test(e.textContent)),'live search suggestions still work');
 await p.click('#ssSearchToggle');await p.waitForTimeout(500);
 ok(await p.$eval('#ssSearchPanel',e=>!e.classList.contains('open')),'search closes');
 // hero fade
 ok(await p.$$eval('.hero-slide',e=>e.length)===2&&await p.$$eval('.hero-slide.is-active',e=>e.length)===1,'hero: 2 slides, exactly one active (fade)');
 const a0=await p.$eval('.hero-slide.is-active h3',e=>e.textContent);await p.waitForTimeout(5600);
 const a1=await p.$eval('.hero-slide.is-active h3',e=>e.textContent);ok(a0!==a1,'hero auto-advances by fade ('+a0+' -> '+a1+')');
 ok(await p.$eval('.hero-slide[data-pos="bottom-right"]',e=>!!e),'banner per-slide text position honoured');
 ok(await p.$eval('.hero-slide:first-child .hero-content',e=>getComputedStyle(e).bottom==='0px'),'banner text bottom-left default');
 // sounds
 ok(await p.evaluate(()=>{try{ssSound('select');ssSound('slide');ssSay('Product added to cart');return typeof ssSound==='function';}catch(e){return false}}),'sound API safe before/after gesture');
 await p.click('body');ok(await p.evaluate(()=>{ssSound('select');ssSound('slide');return true}),'sound after gesture, no throw');
 // footer
 ok(await p.$eval('#ssfCreator',e=>e.href.startsWith('https://wa.me/918849668317?text=')&&decodeURIComponent(e.href).includes('Hello Farhan, I visited the Sweet & Sour website and would like to connect with you.')),'footer: creator WhatsApp link + message');
 ok(await p.$eval('.ssf-creator',e=>/Created by Farhan/.test(e.textContent)&&e.title==='Tap to Contact'),'footer: Created by Farhan (title Tap to Contact)');
 // presence
 await p.waitForTimeout(2500);ok(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('__fbstore')).presence||{}).length>=1),'presence heartbeat written');
 const pres=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('__fbstore')).presence)[0]);ok(!('email' in pres)&&!('uid' in pres)&&!('name' in pres),'presence doc has no personal data '+Object.keys(pres));
 // add to cart
 await p.click('#productGrid .product-card:first-child .ss-add');await p.waitForTimeout(400);ok(await p.$eval('#quantityModal',e=>e.classList.contains('active')||e.classList.contains('show')||getComputedStyle(e).display!=='none'),'Add opens quantity modal (logged in)');
 await p.click('#qtyAddToCart');await p.waitForTimeout(500);ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ss_cart_v1')||'[]').length>=1),'cart gets item');
 // live theme preview via postMessage (editor frame)
 let ep=await page();await ep.goto('/index.html?ssEditor=1');await ep.waitForSelector('.product-card');
 for(const t of ['maroon','green','clean','default']){await ep.evaluate(t=>postMessage({type:'ss-preview',config:{activeTheme:t}},location.origin),t);await ep.waitForTimeout(250);
  const r=await ep.evaluate(()=>({th:document.documentElement.dataset.ssTheme,p:getComputedStyle(document.documentElement).getPropertyValue('--primary-blue').trim(),btn:getComputedStyle(document.querySelector('.ss-add')).backgroundColor,nav:getComputedStyle(document.querySelector('.sticky-header')).backgroundColor}));
  console.log('   theme',t,JSON.stringify(r));
  if(t==='maroon')ok(r.btn==='rgb(122, 31, 43)','theme A maroon applies (button #7A1F2B)');
  if(t==='green')ok(r.btn==='rgb(31, 111, 67)','theme B green applies');
  if(t==='clean')ok(r.btn==='rgb(214, 40, 40)','theme C red button applies');
  if(t==='default')ok(r.th==='default','switch back to default w/o reload');}
 // mobile
 let mp=await page({mobile:true});await mp.goto('/index.html');await mp.waitForSelector('.product-card');await mp.waitForTimeout(2200);
 ok(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile: no horizontal overflow');
 ok(await mp.$eval('#productGrid',g=>getComputedStyle(g).gridTemplateColumns.split(' ').length===2),'mobile: 2 columns');
 await mp.screenshot({path:'/home/claude/test/home-mobile.png'});
 await p.screenshot({path:'/home/claude/test/home-desktop.png'});
 // ---------- LOGIN / SIGNUP ----------
 let lp=await page();await lp.goto('/login.html');await lp.waitForSelector('#loginForm');
 ok(await lp.$('#googleLoginBtn')&&await lp.$('#appleLoginBtn')&&await lp.$('.divider')&&await lp.$('#forgotLink'),'login: Google, Apple, OR divider, forgot password present');
 await lp.fill('#email','new@user.com');await lp.fill('#password','secret12');
 await lp.click('#loginBtn');await lp.waitForTimeout(300);ok(await lp.$eval('#privacyCheckWrap',e=>e.classList.contains('error')),'login: privacy acceptance still required');
 await lp.check('#privacyCheck');await lp.evaluate(()=>localStorage.setItem('__signinErr','auth/user-not-found'));
 await Promise.all([lp.waitForURL(/signup\.html/),lp.click('#loginBtn')]);
 ok(/email=new%40user\.com/.test(lp.url()),'new user -> signup.html with email preserved: '+lp.url());
 await lp.waitForSelector('#signupForm');ok(await lp.$eval('#email',e=>e.value==='new@user.com')&&await lp.$eval('#newUserWelcome',e=>e.classList.contains('show')),'signup: email prefilled + welcome banner');
 ok(await lp.$('#appleSignupBtn')&&await lp.$('#googleSignupBtn'),'signup: Google + Apple buttons');
 await lp.check('#privacyCheck');await lp.click('#appleSignupBtn');await lp.waitForTimeout(500);
 ok(await lp.$eval('#toast',e=>/Apple sign-in is not set up/.test(e.textContent)),'Apple not configured -> clear setup message');
 let l2=await page();await l2.goto('/login.html');await l2.waitForSelector('#loginForm');await l2.fill('#email','x@y.com');await l2.fill('#password','badpass1');await l2.check('#privacyCheck');
 await l2.evaluate(()=>localStorage.setItem('__signinErr','auth/invalid-credential'));await l2.click('#loginBtn');await l2.waitForTimeout(400);
 ok(await l2.$eval('#newUserHint',e=>e.classList.contains('show')),'invalid-credential: shows error + "create account" hint (enumeration protection)');
 await l2.evaluate(()=>localStorage.setItem('__signinErr','auth/network-request-failed'));await l2.click('#loginBtn');await l2.waitForTimeout(400);ok(await l2.$eval('#toast',e=>/Network error/.test(e.textContent)),'network error message');
 await l2.screenshot({path:'/home/claude/test/login.png'});
 ok(lp.errs.length+l2.errs.length===0,'auth pages: no JS errors '+JSON.stringify(lp.errs.concat(l2.errs)));
 // ---------- ADMIN ----------
 let ap=await page({user:{uid:'adm',email:'admin@x.com'}});await ap.goto('/admin.html');await ap.waitForSelector('.admin-stats',{timeout:8000});await ap.waitForTimeout(800);
 ok(await ap.$('#lvPanel')&&await ap.$eval('#lvNow',e=>e.textContent!=='–'),'admin dashboard + live visitors panel renders');
 ok(await ap.$$eval('.admin-stat-card',e=>e.length)>=15,'dashboard stat cards (orders/products/customers/revenue)');
 const dash=await ap.$eval('#adminContent',e=>e.textContent);ok(/Imli Candy/.test(dash)&&!/@/.test(dash),'dashboard: best sellers real, no emails exposed');
 ok(/₹420/.test(dash),'dashboard: total revenue computed from real orders (₹420)');
 await ap.click('a[data-tab="editor"]');await ap.waitForSelector('.ed-grid');await ap.waitForTimeout(800);
 ok(await ap.$$eval('.ed-secwrap',e=>e.length)===9,'editor: 9 homepage sections listed');
 ok(await ap.$eval('#edFrame',f=>f.src.includes('ssEditor=1')),'editor: live preview iframe');
 // reorder: move first section down
 await ap.click('.ed-secwrap[data-i="0"] .sx-dn');await ap.waitForTimeout(500);
 const fr=ap.frames().find(f=>f.url().includes('ssEditor'));await fr.waitForTimeout(500);
 ok(await fr.$eval('[data-sec="newArrivals"]',e=>e.style.order==='0'),'editor: reorder reflected live in preview');
 await ap.click('.ed-secwrap[data-i="3"] .sx-ed');await ap.fill('.ed-secset.open .sx-title','Every Product');await ap.waitForTimeout(500);
 ok(await fr.$eval('[data-sec="allProducts"] .ss-title-text',e=>e.textContent==='Every Product'),'editor: heading change live');
 ok(await ap.$eval('#edState',e=>/Unsaved/.test(e.textContent)),'editor: unsaved-changes indicator');
 await ap.click('summary:has-text("Theme & colors")');await ap.selectOption('[data-path="activeTheme"]','maroon');await ap.waitForTimeout(500);
 ok(await fr.$eval('html',h=>h.dataset.ssTheme==='maroon'),'editor: theme switch in preview');
 await ap.click('#edSave');await ap.waitForTimeout(600);
 ok(await ap.evaluate(()=>!!JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefrontDraft),'Save writes siteSettings/storefrontDraft');
 ok(await ap.evaluate(()=>!JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefront),'Save does NOT publish');
 ap.on('dialog',d=>d.accept());await ap.click('#edPublish');await ap.waitForTimeout(800);
 const pubd=await ap.evaluate(()=>JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefront);ok(pubd&&pubd.activeTheme==='maroon'&&pubd.sections[0].id==='newArrivals','Publish writes siteSettings/storefront (theme + order)');
 // public site now reflects published config
 let pub=await ctxPageSharing(br,ap);
 async function ctxPageSharing(){const st=await ap.evaluate(()=>localStorage.getItem('__fbstore'));const q=await page();await q.context().addInitScript(s=>{try{localStorage.setItem('__fbstore',s)}catch(e){}},st);await q.goto('/index.html');await q.waitForSelector('.product-card');await q.waitForTimeout(600);return q;}
 ok(await pub.$eval('html',h=>h.dataset.ssTheme==='maroon'&&h.classList.contains('ss-themed')),'public site applies published theme');
 ok(await pub.$eval('[data-sec="allProducts"] .ss-title-text',e=>e.textContent==='Every Product'),'public site applies published heading');
 // appearance + restore previous
 await ap.click('a[data-tab="appearance"]');await ap.waitForSelector('.th-grid');ok(await ap.$$eval('.th-card',e=>e.length)===15,'appearance: 15 theme cards (12 + 3 earlier)');
 await ap.click('.th-card[data-theme="ocean"] [data-act="pick"]');await ap.click('#edPublish');await ap.waitForTimeout(800);
 await ap.click('#thRestore');await ap.waitForTimeout(800);
 ok(await ap.evaluate(()=>JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefront.activeTheme)==='maroon','restore previous theme (ocean -> maroon)');
 // product manager new fields
 await ap.click('a[data-tab="products"]');await ap.waitForSelector('#addProductBtn');await ap.click('#addProductBtn');await ap.waitForSelector('#pNameGu');
 ok(await ap.$('#pBest')&&await ap.$('#pNew')&&await ap.$('#pFeat')&&await ap.$('#pOrder')&&await ap.$('#pBadge')&&await ap.$('#pPackSizes')&&await ap.$('#pStock'),'product form: new flags + existing packSizes/stock preserved');
 await ap.screenshot({path:'/home/claude/test/admin-product.png'});

 await ap.fill('#pName','Test Sev');await ap.fill('#pPrice','55');await ap.selectOption('#pCategory','c1');await ap.fill('#pNameGu','સેવ');await ap.check('#pBest');await ap.fill('#pOrder','1');await ap.fill('#pBadge','Hot');
 await ap.click('#productSubmitBtn');await ap.waitForTimeout(1200);
 const np=await ap.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('__fbstore')).products).find(p=>p.name==='Test Sev'));
 ok(np&&np.bestSeller===true&&np.nameGu==='સેવ'&&np.displayOrder===1&&np.badgeText==='Hot'&&Array.isArray(np.packSizes)&&np.inStock===true,'product save stores new fields + keeps packSizes/inStock '+JSON.stringify(np&&{b:np.bestSeller,o:np.displayOrder,ps:np.packSizes,s:np.inStock}));
 await ap.click('a[data-tab="categories"]');await ap.waitForSelector('[data-move="categories"]');await ap.click('[data-move="categories"][data-id="c2"][data-dir="-1"]');await ap.waitForTimeout(700);
 const so=await ap.evaluate(()=>{const c=JSON.parse(localStorage.getItem('__fbstore')).categories;return [c.c1.sortOrder,c.c2.sortOrder]});ok(so[1]<so[0],'category reorder ↑ swaps order '+so);
 await ap.click('a[data-tab="banners"]');await ap.waitForSelector('[data-first]');await ap.click('[data-first="b2"]');await ap.waitForTimeout(700);
 const bo=await ap.evaluate(()=>{const c=JSON.parse(localStorage.getItem('__fbstore')).banners;return [c.b1.sortOrder,c.b2.sortOrder]});ok(bo[1]<bo[0],'banner ★ First moves banner to front '+bo);
 await ap.click('#addBannerBtn');await ap.waitForSelector('#bPos');ok(await ap.$('#bAlign')&&await ap.$('#bTSize')&&await ap.$('#bTColor')&&await ap.$('#bFit'),'banner form: text position/align/size/color/fit controls');
 ok(ap.errs.length===0,'admin: no JS errors '+JSON.stringify(ap.errs));
 // other pages load w/o errors
 for(const f of ['products','categories','cart','checkout','orders','account','wishlist','contact','about','privacy-policy','refund-shipping-policy','forgot-password','product','order-success','account-setup']){const q=await page({user:{uid:'u1',email:'a@b.c'}});await q.goto('/'+f+'.html'+(f==='product'?'?id=p1':''));await q.waitForTimeout(900);ok(q.errs.length===0,'page '+f+'.html no JS errors '+JSON.stringify(q.errs).slice(0,200));}
 console.log(`\nRESULT: ${pass} passed, ${fail} failed`);await br.close();srv.close();
})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
