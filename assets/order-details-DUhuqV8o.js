import"./main-COOvRjxt.js";/* empty css              */import{a as e,i as t,v as n}from"./index.esm-ekSlxzSr.js";import{d as r,f as i,r as a,t as o}from"./index.esm-DT2RsCkj.js";import"./presence-Bg-PH515.js";var s=n({apiKey:`AIzaSyAfGWLLJ-bmMrbkhLkdwhxIo2QrW7mYKQA`,authDomain:`sweet-and-sour-aa364.firebaseapp.com`,projectId:`sweet-and-sour-aa364`,storageBucket:`sweet-and-sour-aa364.firebasestorage.app`,messagingSenderId:`1046434031562`,appId:`1:1046434031562:web:b325998964afbfe4105133`}),c=t(s),l=i(s),u=document.getElementById(`orderContainer`);document.getElementById(`toast`);var d=document.getElementById(`avatarInitial`),f=document.getElementById(`profileIcon`),p=document.getElementById(`adminNavItem`),m=null,h=null;function g(){try{return(JSON.parse(localStorage.getItem(`ss_cart_v1`))||[]).reduce((e,t)=>e+(t.qty||1),0)}catch{return 0}}function _(){try{return(JSON.parse(localStorage.getItem(`ss_wishlist_v1`))||[]).length}catch{return 0}}async function v(e){if(!e)h=null,m=null,y(),b();else{m=e;try{let t=r(l,`users`,e.uid),n=await o(t);h=n.exists()?n.data():{name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}catch{h={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}y(),b()}}function y(){m?(f.href=`account.html`,h&&h.role===`admin`?(d.className=`avatar-initial admin`,d.textContent=`A`):h&&h.name?(d.className=`avatar-initial`,d.textContent=h.name.charAt(0).toUpperCase()):m.displayName?(d.className=`avatar-initial`,d.textContent=m.displayName.charAt(0).toUpperCase()):m.email?(d.className=`avatar-initial`,d.textContent=m.email.charAt(0).toUpperCase()):(d.className=`avatar-initial`,d.textContent=`U`)):(d.textContent=`U`,d.className=`avatar-initial`,f.href=`login.html`)}function b(){p.style.display=m&&h&&h.role===`admin`?`block`:`none`}function x(){let e=_(),t=g(),n=document.getElementById(`wishlistBadge`),r=document.getElementById(`cartBadge`),i=document.getElementById(`bottomWishlistBadge`),a=document.getElementById(`bottomCartBadge`);e>0?(n.textContent=e,n.style.display=`block`,i&&(i.textContent=e,i.style.display=`block`)):(n.style.display=`none`,i&&(i.style.display=`none`)),t>0?(r.textContent=t,r.style.display=`block`,a&&(a.textContent=t,a.style.display=`block`)):(r.style.display=`none`,a&&(a.style.display=`none`))}function S(e){let t=e.createdAt?.toDate?.()||(e.date?new Date(e.date):new Date),n=e.status||`pending`,r=e.items||[],i=``;r.forEach(e=>{let t=e.image||`placeholder-product.svg`;i+=`
                    <div class="order-item">
                        <div class="item-image"><img src="${optImg(t,160)}" alt="${e.name}" loading="lazy" decoding="async" onerror="imgErr(this,'${t}')" /></div>
                        <div class="item-details">
                            <div class="item-name">${e.name}</div>
                            <div class="item-meta">Qty: ${e.qty||1}${e.sku?` · SKU: `+e.sku:``}</div>
                        </div>
                        <div class="item-price">₹${(e.price||0)*(e.qty||1)}</div>
                    </div>
                `});let a=e.subtotal||0,o=e.discount||0;e.delivery;let s=e.total||0;u.innerHTML=`
                <div class="breadcrumb"><a href="orders.html">My Orders</a> / <span>Order #${e.orderNo||e.id}</span></div>
                <div class="order-header">
                    <div class="order-info">
                        <h1>Order #${e.orderNo||e.id}</h1>
                        <div class="order-meta">Placed on ${t.toLocaleDateString()} at ${t.toLocaleTimeString()}</div>
                    </div>
                    <span class="order-status ${n}">${n.charAt(0).toUpperCase()+n.slice(1)}</span>
                </div>

                <div class="order-content">
                    <div class="order-section order-items-section">
                        <div class="section-title"><i class="fas fa-box"></i> Items</div>
                        ${i||`<p style="color:var(--gray-500);">No items found.</p>`}
                    </div>

                    <div class="order-section order-summary-section">
                        <div class="section-title"><i class="fas fa-receipt"></i> Order Summary</div>
                        <div class="order-summary">
                            <span>Subtotal</span><span style="text-align:right;">₹${a}</span>
                            ${o>0?`<span>Discount</span><span style="text-align:right;color:var(--accent);">-₹${o}</span>`:``}
                            <span>Delivery</span><span style="text-align:right;">${typeof e.delivery==`number`&&e.delivery>0?`₹`+e.delivery:`Shared on WhatsApp`}</span>
                            <div class="total"><span>Total</span><span>₹${s}</span></div>
                        </div>
                    </div>

                    <div class="order-section address-section">
                        <div class="section-title"><i class="fas fa-map-pin"></i> Delivery Address</div>
                        <div class="address-block">
                            <div class="name">${e.customerName||`N/A`}</div>
                            <div>${e.address||`N/A`}</div>
                            <div>${e.city||``}${e.state?`, `+e.state:``} ${e.pincode||``}</div>
                            <div>${e.phone||``}</div>
                        </div>
                    </div>
                </div>
            `}var C=null;function w(){let e=new URLSearchParams(window.location.search).get(`id`);if(!e){u.innerHTML=`<p style="color:var(--gray-500);text-align:center;">Order not found.</p>`;return}C&&=(C(),null);let t=()=>{try{let t=(JSON.parse(localStorage.getItem(`ss_orders_v1`))||[]).find(t=>t.id===e);if(t){S(t);return}}catch{}u.innerHTML=`<p style="color:var(--gray-500);text-align:center;">Order not found.</p>`};C=a(r(l,`orders`,e),e=>{if(e.exists()){let t=e.data();if(t.customerId&&m&&t.customerId!==m.uid&&!(h&&h.role===`admin`)){u.innerHTML=`<p style="color:var(--gray-500);text-align:center;">Order not found.</p>`;return}S({...t,id:e.id})}else t()},e=>{console.warn(`Order listener error:`,e.message),t()})}e(c,async e=>{await v(e),e?(w(),x()):(u.innerHTML=`<div class="empty-state"><i class="fas fa-lock"></i><h3>Please Login</h3><p>Login to view order details.</p><a href="login.html" class="btn-primary">Login</a></div>`,x())});var T=document.getElementById(`menuToggle`),E=document.getElementById(`sidebarDrawer`),D=document.getElementById(`sidebarOverlay`),O=document.getElementById(`sidebarClose`);T.addEventListener(`click`,()=>{E.classList.add(`open`),D.classList.add(`open`),document.body.style.overflow=`hidden`}),O.addEventListener(`click`,()=>{E.classList.remove(`open`),D.classList.remove(`open`),document.body.style.overflow=``}),D.addEventListener(`click`,()=>{E.classList.remove(`open`),D.classList.remove(`open`),document.body.style.overflow=``});