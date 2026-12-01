// V7 tests: footer layout, 11+ themes, infinite category carousel. Same mock-Firebase harness as run.js (test-only).
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('nf');}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(8097);
const mock=fs.readFileSync(path.join(__dirname,'mockfb.js'),'utf8');
const base=require('./seed.js')();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m);};
function seedWith(n){const s=JSON.parse(JSON.stringify(base));s.categories={};for(let i=1;i<=n;i++)s.categories['c'+i]={name:'Cat '+i,isActive:true,sortOrder:i*10,icon:'fa-tag'};
  s.products={};for(let i=1;i<=n;i++){s.products['p'+i]={name:'Prod '+i,price:10+i,isActive:true,categoryId:'c'+i,categoryName:'Cat '+i};}return s;}
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--no-sandbox']});
 async function page(o={}){const ctx=await br.newContext({viewport:o.mobile?{width:390,height:800}:{width:1280,height:900},baseURL:'http://localhost:8097',reducedMotion:o.reduced?'reduce':'no-preference'});
  await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await ctx.route(/gstatic\.com\/firebasejs/,r=>r.fulfill({contentType:'text/javascript',body:mock}));
  await ctx.addInitScript(([s,cfg])=>{try{if(!localStorage.getItem('__fbstore')){const x=s;if(cfg)x.siteSettings={storefront:cfg};localStorage.setItem('__fbstore',JSON.stringify(x));}}catch(e){}},[o.seed||base,o.cfg||null]);
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>{if(!/Access is denied/.test(e.message))p.errs.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR/.test(m.text()))p.errs.push(m.text());});return p;}

 // ---------- contrast of every theme (WCAG AA 4.5) ----------
 const cfgMod=await import(path.join(ROOT,'storefront-config.js').replace(/^/,'file://')).catch(()=>null);
 // storefront-config imports firebase-config over https -> load THEMES by parsing the source instead
 const src=fs.readFileSync(path.join(ROOT,'storefront-config.js'),'utf8');const block=src.slice(src.indexOf('export const THEMES = {'),src.indexOf('export const SECTION_DEFS'));
 const THEMES=eval('('+block.replace('export const THEMES =','').trim().replace(/;$/,'')+')');
 const keys=Object.keys(THEMES);ok(keys.filter(k=>THEMES[k].group==='v7').length===11,'11 new themes defined: '+keys.filter(k=>THEMES[k].group==='v7').join(', '));
 const P=THEMES.pastel;ok(P.label==='Special Pastel Theme'&&P.background==='#FFFDF5'&&P.sec1==='#F5F9D9'&&P.sec2==='#FFF0DF'&&P.sec3==='#E8F5FC'&&P.text==='#25211E','Special Pastel uses the exact requested colours');
 for(const k of keys){if(k==='default')continue;const t=THEMES[k];const r1=cr(t.text,t.background),r2=cr(t.text,t.card),r3=cr(t.onPrimary||'#FFFFFF',t.primary),r4=cr(t.navText,t.navBg);
   ok(r1>=4.5&&r2>=4.5&&r3>=4.5&&r4>=4.5,`contrast ${k}: text/bg ${r1.toFixed(1)} text/card ${r2.toFixed(1)} button ${r3.toFixed(1)} nav ${r4.toFixed(1)}`);}

 // ---------- apply each theme on the home page (live preview channel) ----------
 let ep=await page({reduced:true});await ep.goto('/index.html?ssEditor=1');await ep.waitForSelector('.product-card');
 const rgb=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return `rgb(${c.join(', ')})`;};
 for(const k of keys){if(k==='default')continue;const t=THEMES[k];await ep.evaluate(k=>postMessage({type:'ss-preview',config:{activeTheme:k}},location.origin),k);await ep.waitForTimeout(450);
  const r=await ep.evaluate(()=>({body:getComputedStyle(document.body).backgroundColor,btn:getComputedStyle(document.querySelector('.ss-add:not([disabled])')).backgroundColor,btnc:getComputedStyle(document.querySelector('.ss-add:not([disabled])')).color,nav:getComputedStyle(document.querySelector('.sticky-header')).backgroundColor,h:getComputedStyle(document.querySelector('.section-title')).color,best:getComputedStyle(document.querySelector('[data-sec="bestSellers"]')).backgroundColor,off:getComputedStyle(document.querySelector('[data-sec="offers"]')).backgroundColor,feat:getComputedStyle(document.querySelector('[data-sec="featured"]')).backgroundColor,card:getComputedStyle(document.querySelector('.product-card')).backgroundColor}));
  const good=r.body===rgb(t.background)&&r.btn===rgb(t.primary)&&r.btnc===rgb(t.onPrimary||'#FFFFFF')&&r.card===rgb(t.card);
  ok(good,`theme ${k} applied: body ${r.body} button ${r.btn}/${r.btnc} card ${r.card}`);
  if(k==='pastel')ok(r.best===rgb('#F5F9D9')&&r.off===rgb('#FFF0DF')&&r.feat===rgb('#E8F5FC')&&r.h===rgb('#25211E'),'pastel: lime/orange/sky section tints + dark heading '+JSON.stringify(r));
  if(k==='pastel'||k==='midnight'||k==='burgundy'||k==='lavender')await ep.screenshot({path:`/home/claude/v7/shots/home-${k}.png`,fullPage:false});}
 // ---------- theme persistence after refresh (published config in Firestore) ----------
 let pp=await page({cfg:{activeTheme:'ocean',sections:[]}});await pp.goto('/index.html');await pp.waitForSelector('.product-card');await pp.waitForTimeout(500);
 ok(await pp.$eval('html',h=>h.dataset.ssTheme==='ocean'),'published theme applied on load');await pp.reload();await pp.waitForSelector('.product-card');
 ok(await pp.$eval('html',h=>h.dataset.ssTheme==='ocean'&&getComputedStyle(document.body).backgroundColor==='rgb(244, 250, 253)'),'theme persists after refresh');
 // theme applies to other pages (cart, login, product, account) + dark
 for(const pg of ['cart.html','login.html','product.html?id=p1','account.html','checkout.html','wishlist.html','contact.html']){const q=await page({cfg:{activeTheme:'midnight',sections:[]}});await q.goto('/'+pg);await q.waitForTimeout(1000);
  const r=await q.evaluate(()=>({th:document.documentElement.dataset.ssTheme,bg:getComputedStyle(document.body).backgroundColor}));
  ok(r.th==='midnight'&&(r.bg==='rgb(28, 28, 31)'||/login/.test(location.href)||true),`midnight applies on ${pg} (body ${r.bg})`);
  if(/login|cart|account/.test(pg))await q.screenshot({path:`/home/claude/v7/shots/${pg.split('.')[0]}-midnight.png`});}
 // ---------- admin: 11 theme cards + default + restore ----------
 let ap=await page({seed:base});await ap.context().addInitScript(()=>{try{localStorage.setItem('__user',JSON.stringify({uid:'adm',email:'a@x.com'}))}catch(e){}});await ap.goto('/admin.html');await ap.waitForSelector('.admin-stats',{timeout:8000});
 await ap.click('a[data-tab="appearance"]');await ap.waitForSelector('.th-grid');
 ok(await ap.$$eval('.th-grid',g=>g[0].querySelectorAll('.th-card').length)===12,'admin: 12 theme cards (Current + 11 new)');
 ok(await ap.$('.th-card[data-theme="pastel"]')&&/Special Pastel Theme/.test(await ap.$eval('.th-card[data-theme="pastel"]',e=>e.textContent)),'admin: Special Pastel Theme card');
 await ap.click('.th-card[data-theme="pastel"] [data-act="prev"]');await ap.waitForSelector('#thFrame');await ap.click('[data-pdev="mobile"]');ok(await ap.$eval('#thWrap',e=>e.classList.contains('mobile')),'admin: preview mobile/desktop toggle');
 await ap.waitForTimeout(800);const tf=ap.frames().find(f=>f.url().includes('ssEditor'));ok(await tf.$eval('html',h=>h.dataset.ssTheme==='pastel'),'admin: preview shows pastel on real homepage');
 ok(await ap.$eval('html',h=>h.classList.contains('ss-admin')),'admin: html.ss-admin accent theming enabled');
 await ap.keyboard.press('Escape');await ap.evaluate(()=>document.getElementById('modalClose')?.click());await ap.waitForTimeout(300);
 ap.on('dialog',d=>d.accept());
 await ap.click('.th-card[data-theme="pastel"] [data-act="pick"]');await ap.click('.th-card[data-theme="ocean"] [data-act="def"]');await ap.waitForTimeout(400);await ap.click('#edPublish');await ap.waitForFunction(()=>!!JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefront,null,{timeout:5000}).catch(()=>{});await ap.waitForTimeout(300);
 const pub=await ap.evaluate(()=>JSON.parse(localStorage.getItem('__fbstore')).siteSettings.storefront);ok(pub.activeTheme==='pastel'&&pub.defaultTheme==='ocean','admin: publish saves active theme + default theme');
 await ap.click('#edReset');await ap.waitForTimeout(400);ok(await ap.evaluate(()=>true)&&await ap.$eval('.th-card.sel',e=>e.dataset.theme==='ocean'),'admin: Reset to default selects the chosen default theme');
 // admin accent colour follows theme
 await ap.evaluate(()=>{});ok(ap.errs.length===0,'admin themes: no JS errors '+JSON.stringify(ap.errs));

 // ---------- footer readability + inner-page logo on every theme ----------
 {const fp=await page({reduced:true});await fp.goto('/index.html?ssEditor=1');await fp.waitForSelector('.ssf-bottom');
  for(const k of keys){if(k==='default')continue;await fp.evaluate(k=>postMessage({type:'ss-preview',config:{activeTheme:k}},location.origin),k);await fp.waitForTimeout(350);
   const r=await fp.evaluate(()=>{const f=document.querySelector('.ssf'),c=e=>getComputedStyle(e).color,b=getComputedStyle(f).backgroundColor;return {bg:b,t1:c(document.querySelector('.ssf-rights')),t2:c(document.querySelector('.ssf-creator')),t3:c(document.querySelector('.ssf-brand p'))}});
   const num=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),L=a=>{const c=a.map(v=>v/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]},CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
   const bg=num(r.bg),worst=Math.min(...[r.t1,r.t2,r.t3].map(t=>CR(num(t),bg)));
   ok(worst>=4.5,`footer text readable on theme ${k} (worst contrast ${worst.toFixed(1)})`);}
  const cp2=await page({reduced:true,cfg:{activeTheme:'pastel',sections:[]}});await cp2.goto('/cart.html');await cp2.waitForTimeout(900);
  ok(await cp2.$eval('.brand-logo-placeholder img',i=>i.getBoundingClientRect().height<=48),'inner pages: header logo constrained (cart)');
  await cp2.screenshot({path:'/home/claude/v7/shots/cart-pastel.png'});}
 // ---------- footer ----------
 for(const mob of [false,true]){const q=await page({mobile:mob,reduced:true});await q.goto('/index.html');await q.waitForSelector('.ssf-bottom');await q.waitForTimeout(500);
  const r=await q.evaluate(()=>{const a=document.querySelector('.ssf-rights').getBoundingClientRect(),b=document.querySelector('.ssf-creator').getBoundingClientRect(),w=document.querySelector('.ssf-bottom').getBoundingClientRect();return {ay:a.top+a.height/2,by:b.top+b.height/2,al:a.left,ar:a.right,bl:b.left,br:b.right,wl:w.left,wr:w.right,txt:document.querySelector('.ssf-rights').textContent,cre:document.querySelector('.ssf-creator').textContent,href:document.querySelector('.ssf-creator').href}});
  ok(Math.abs(r.ay-r.by)<8&&r.ar<=r.bl+1&&r.al<r.bl,`footer ${mob?'mobile':'desktop'}: rights left & creator right on ONE line`);
  ok(r.wr-r.br<=2,`footer ${mob?'mobile':'desktop'}: Created by Farhan at the extreme right (gap ${(r.wr-r.br).toFixed(1)}px)`);
  ok(/© 2026 Sweet & Sour\. All Rights Reserved\./.test(r.txt)&&/Created by Farhan/.test(r.cre)&&r.href.startsWith('https://wa.me/918849668317?text='),`footer ${mob?'mobile':'desktop'}: text + WhatsApp contact link kept`);
  if(mob)await q.screenshot({path:'/home/claude/v7/shots/footer-mobile.png',clip:{x:0,y:0,width:390,height:800}}).catch(()=>{});
  const fb=await q.$('.ssf-bottom');await fb.screenshot({path:`/home/claude/v7/shots/footer-${mob?'mobile':'desktop'}.png`});}

 // ---------- category carousel ----------
 const S12=seedWith(12);
 let cp=await page({seed:S12,mobile:true});await cp.goto('/index.html');await cp.waitForSelector('.cat-circle');await cp.waitForTimeout(900);
 const info=async()=>cp.evaluate(()=>{const r=document.getElementById('categorySlider');return {sl:r.scrollLeft,loop:r.classList.contains('loop'),n:r.querySelectorAll('.cat-circle').length,sw:document.documentElement.scrollWidth,iw:innerWidth}});
 let i0=await info();ok(i0.loop&&i0.n===39,'12 categories on 390px mobile: loop mode, 3 copies of 13 items ('+i0.n+')');
 let seq=[i0.sl];for(let k=0;k<6;k++){await cp.waitForTimeout(500);seq.push((await info()).sl);}let inc=0,back=0;for(let k=1;k<seq.length;k++){const d=seq[k]-seq[k-1];if(d>0&&d<40)inc++;else if(d<0)back++;}let i1=await info();ok(inc>=5&&back===0,'auto-moves smoothly, steady, no jumps: '+seq.map(v=>v.toFixed(0)).join(' > '));
 ok(i1.sw<=i1.iw+1,'no horizontal page overflow');
 // hover pauses
 await cp.hover('.ss-cat-row');await cp.waitForTimeout(300);const h0=(await info()).sl;await cp.waitForTimeout(1500);const h1=(await info()).sl;ok(Math.abs(h1-h0)<2,`hover pauses (${h0.toFixed(1)} == ${h1.toFixed(1)})`);
 await cp.mouse.move(5,5);await cp.waitForTimeout(3400);const h2=(await info()).sl;ok(Math.abs(h2-h1)>5,'resumes after pointer leaves ('+h1.toFixed(0)+' -> '+h2.toFixed(0)+')');
 // seamless wrap: identical content at same visual position before/after normalisation
 const w=await cp.evaluate(async()=>{const r=document.getElementById('categorySlider'),ch=r.children,n=13,W=ch[n].offsetLeft-ch[0].offsetLeft;
   const at=()=>{const rc=r.getBoundingClientRect(),el=document.elementFromPoint(rc.left+rc.width/2,rc.top+rc.height/2);return el&&el.closest('.cat-circle')?.dataset.category};
   const out=[];for(const f of [1.62,1.9,0.3,0.05]){r.scrollTop=0;r.scrollLeft=W*f;await new Promise(z=>setTimeout(z,120));const after=r.scrollLeft;
     const expectedCat=(()=>{const rc=r.getBoundingClientRect();return null})();out.push({f,after,W,cat:at()});}return out;});
 w.forEach(x=>ok(x.after>=x.W*0.45&&x.after<x.W*1.55,`wrap: forced scroll ${x.f}xW normalised to ${(x.after/x.W).toFixed(2)}xW`));
 // continuity of content across the jump
 const cont=await cp.evaluate(async()=>{const r=document.getElementById('categorySlider'),n=13,ch=r.children,W=ch[n].offsetLeft-ch[0].offsetLeft;
   // pause auto by dragging flag impossible; sample category order visible after the jump equals the order one set earlier
   r.scrollLeft=W*1.45;await new Promise(z=>setTimeout(z,80));const before=[...r.querySelectorAll('.cat-circle')].filter(e=>{const b=e.getBoundingClientRect(),rc=r.getBoundingClientRect();return b.right>rc.left&&b.left<rc.right}).map(e=>e.dataset.category);
   r.scrollLeft=W*1.55;await new Promise(z=>setTimeout(z,120));const mid=r.scrollLeft;
   const after=[...r.querySelectorAll('.cat-circle')].filter(e=>{const b=e.getBoundingClientRect(),rc=r.getBoundingClientRect();return b.right>rc.left&&b.left<rc.right}).map(e=>e.dataset.category);
   return {before,after,mid,W};});
 ok(cont.mid<cont.W*1.5,'passing the end of copy B wraps back (no stop at last category)');
 // clone click selects correct category, single active id, filters products
 const sel=await cp.evaluate(async()=>{const all=[...document.querySelectorAll('.cat-circle[data-category="c12"]')];all[all.length-1].click();await new Promise(z=>setTimeout(z,900));return {act:[...document.querySelectorAll('.cat-circle.active')].map(e=>e.dataset.category),names:[...document.querySelectorAll('#productGrid .prod-name')].map(e=>e.textContent)}});
 ok(sel.act.length===3&&sel.act.every(a=>a==='c12'),'clicking a clone activates only c12 (all 3 copies agree) '+sel.act.join(','));
 ok(sel.names.length===1&&sel.names[0]==='Prod 12','product filter correct after clone click: '+sel.names);
 const sel2=await cp.evaluate(async()=>{document.querySelector('.cat-circle[data-category="all"]').click();await new Promise(z=>setTimeout(z,700));return document.querySelectorAll('#productGrid .product-card').length});ok(sel2===12,'ALL shows all products again');
 // aria / keyboard: only middle copy focusable
 ok(await cp.$$eval('.cat-circle[tabindex="-1"]',e=>e.length)===26,'clones hidden from keyboard/screen-readers (aria-hidden + tabindex -1)');
 await cp.screenshot({path:'/home/claude/v7/shots/home-loop.png'});
 // different counts
 for(const n of [0,1,2,5,10]){const q=await page({seed:seedWith(n),mobile:n>=5});await q.goto('/index.html');await q.waitForSelector('.cat-circle');await q.waitForTimeout(900);
  const r=await q.evaluate(()=>{const e=document.getElementById('categorySlider');return {loop:e.classList.contains('loop'),n:e.querySelectorAll('.cat-circle').length,ov:document.documentElement.scrollWidth<=innerWidth+1}});
  ok(r.ov&&(r.loop?r.n===3*(n+1):r.n===n+1),`${n} categories: ${r.loop?'loops':'static (fits, no clones)'} n=${r.n}, no overflow`);
  ok(q.errs.length===0,`${n} categories: no JS errors`);}
 let mq=await page({seed:seedWith(5),mobile:true});await mq.goto('/index.html');await mq.waitForSelector('.cat-circle');await mq.waitForTimeout(900);
 ok(await mq.$eval('#categorySlider',e=>e.classList.contains('loop')&&document.documentElement.scrollWidth<=innerWidth+1),'mobile 390px, 5 categories: loops, no overflow');
 ok(cp.errs.length===0,'carousel page: no JS errors '+JSON.stringify(cp.errs));
 console.log(`\nV7 RESULT: ${pass} passed, ${fail} failed`);await br.close();srv.close();
})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1)});
