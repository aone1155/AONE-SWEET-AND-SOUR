import"./main-COOvRjxt.js";/* empty css              */import{a as e,i as t,v as n}from"./index.esm-ekSlxzSr.js";import{d as r,f as i,t as a}from"./index.esm-DT2RsCkj.js";import"./presence-Bg-PH515.js";var o=n({apiKey:`AIzaSyAfGWLLJ-bmMrbkhLkdwhxIo2QrW7mYKQA`,authDomain:`sweet-and-sour-aa364.firebaseapp.com`,projectId:`sweet-and-sour-aa364`,storageBucket:`sweet-and-sour-aa364.firebasestorage.app`,messagingSenderId:`1046434031562`,appId:`1:1046434031562:web:b325998964afbfe4105133`}),s=t(o),c=i(o),l=document.getElementById(`cartContainer`),u=document.getElementById(`cartItemCount`),d=document.getElementById(`toast`),f=document.getElementById(`avatarInitial`),p=document.getElementById(`profileIcon`),m=document.getElementById(`adminNavItem`),h=null,g=null,_=null;function v(){try{return JSON.parse(localStorage.getItem(`ss_cart_v1`))||[]}catch{return[]}}function y(e){localStorage.setItem(`ss_cart_v1`,JSON.stringify(e))}function b(){try{return JSON.parse(localStorage.getItem(`ss_wishlist_v1`))||[]}catch{return[]}}function x(e){localStorage.setItem(`ss_wishlist_v1`,JSON.stringify(e))}async function S(e){if(!e)_=null,g=null,C(),w();else{g=e;try{let t=r(c,`users`,e.uid),n=await a(t);_=n.exists()?n.data():{name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}catch{_={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}C(),w()}}function C(){g?(p.href=`account.html`,_&&_.role===`admin`?(f.className=`avatar-initial admin`,f.textContent=`A`):_&&_.name?(f.className=`avatar-initial`,f.textContent=_.name.charAt(0).toUpperCase()):g.displayName?(f.className=`avatar-initial`,f.textContent=g.displayName.charAt(0).toUpperCase()):g.email?(f.className=`avatar-initial`,f.textContent=g.email.charAt(0).toUpperCase()):(f.className=`avatar-initial`,f.textContent=`U`)):(f.textContent=`U`,f.className=`avatar-initial`,p.href=`login.html`)}function w(){m.style.display=g&&_&&_.role===`admin`?`block`:`none`}function T(e,t=`success`){d.textContent=e,d.className=`toast-container ${t}`,d.style.display=`block`,requestAnimationFrame(()=>d.classList.add(`show`)),clearTimeout(h),h=setTimeout(()=>{d.classList.remove(`show`),setTimeout(()=>d.style.display=`none`,400)},3e3)}function E(){let e=v(),t=b(),n=e.reduce((e,t)=>e+(t.qty||1),0),r=t.length,i=document.getElementById(`wishlistBadge`),a=document.getElementById(`cartBadge`),o=document.getElementById(`bottomWishlistBadge`),s=document.getElementById(`bottomCartBadge`);r>0?(i.textContent=r,i.style.display=`block`,o&&(o.textContent=r,o.style.display=`block`)):(i.style.display=`none`,o&&(o.style.display=`none`)),n>0?(a.textContent=n,a.style.display=`block`,s&&(s.textContent=n,s.style.display=`block`)):(a.style.display=`none`,s&&(s.style.display=`none`))}function D(){let e=v();if(e.length===0){l.innerHTML=`
                    <div class="empty-state">
                        <i class="fas fa-shopping-bag"></i>
                        <h3>Your Cart is Empty</h3>
                        <p>Looks like you haven't added anything yet.</p>
                        <a href="products.html" class="btn-primary">Start Shopping</a>
                    </div>
                `,u.textContent=`0 items`,E();return}let t=0,n=0,r=`<div class="cart-layout"><div class="cart-items-section">`;e.forEach((e,i)=>{let a=e.price||0,o=e.qty||1,s=e.oldPrice||a,c=Math.max(0,(s-a)*o);t+=a*o,n+=c,r+=`
                    <div class="cart-item" data-id="${e.id}" data-index="${i}">
                        <div class="item-image"><img src="${optImg(e.image,160)||`placeholder-product.svg`}" alt="${e.name}" loading="lazy" decoding="async" onerror="imgErr(this,'${e.image||``}')" /></div>
                        <div class="item-details">
                            <div class="name">${e.name}</div>
                            <div class="category">${e.category||`Product`}${e.sku?` · `+e.sku:``}</div>
                            <div>
                                <span class="price">₹${a}</span>
                                ${s>a?`<span class="old-price">₹${s}</span>`:``}
                            </div>
                        </div>
                        <div class="item-controls">
                            <div class="qty-control">
                                <button class="qty-btn" data-id="${e.id}" data-action="decrease" ${o<=1?`disabled`:``} aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                                <span>${o}</span>
                                <button class="qty-btn" data-id="${e.id}" data-action="increase" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
                            </div>
                            <div class="item-actions">
                                <button class="move-wishlist" data-id="${e.id}"><i class="far fa-heart"></i> Move</button>
                                <button class="remove-btn" data-id="${e.id}" aria-label="Remove"><i class="fas fa-trash-alt"></i></button>
                            </div>
                        </div>
                    </div>
                `});let i=window.SSOrder,a=t,o=e.length>0&&i.meetsMinimum(a);r+=`
                </div>
                <div class="cart-summary">
                    <h3>Order Summary</h3>
                    <div class="summary-row"><span>Product total</span><span>₹${t}</span></div>
                    ${n>0?`<div class="summary-row"><span>You save</span><span class="discount-amount">₹${n}</span></div>`:``}
                    <div class="summary-row total"><span>Total</span><span>₹${a}</span></div>
                    <div class="delivery-info">${i.DELIVERY_MSG}</div>
                    ${o?``:`<div class="min-order-box" role="alert" style="margin:.6rem 0;padding:.6rem .75rem;border-radius:10px;background:#FFF4E5;border:1px solid #F5C98A;color:#8a4b00;font-size:.8rem;line-height:1.4">Minimum order value is ${i.inr(i.MIN_ORDER)}. Add ${i.inr(i.remaining(a))} more to continue.</div>`}
                    <button class="checkout-btn" ${o?``:`disabled`}>Continue to WhatsApp Order</button>
                    ${o?``:`<a class="continue-shopping-btn" href="products.html" style="display:block;text-align:center;margin-top:.6rem;font-weight:600;font-size:.85rem;color:var(--primary-blue)">Continue Shopping</a>`}
                </div>
            `,l.innerHTML=r;let s=e.reduce((e,t)=>e+(t.qty||1),0);u.textContent=`${e.length} items (${s} units)`,l.querySelectorAll(`.qty-btn`).forEach(e=>{e.addEventListener(`click`,function(e){e.stopPropagation(),O(this.dataset.id,this.dataset.action)})}),l.querySelectorAll(`.remove-btn`).forEach(e=>{e.addEventListener(`click`,function(e){e.stopPropagation(),k(this.dataset.id)})}),l.querySelectorAll(`.move-wishlist`).forEach(e=>{e.addEventListener(`click`,function(e){e.stopPropagation(),A(this.dataset.id)})}),l.querySelector(`.checkout-btn`)?.addEventListener(`click`,function(){!this.disabled&&window.SSOrder.meetsMinimum(window.SSOrder.itemsSubtotal(v()))&&(window.location.href=`checkout.html`)}),l.querySelectorAll(`.cart-item`).forEach(e=>{e.addEventListener(`click`,function(e){e.target.closest(`button`)||(window.location.href=`product.html?id=${this.dataset.id}`)})}),E()}function O(e,t){let n=v(),r=n.find(t=>t.id===e);if(!r)return;let i=r.qty||1;if(t===`increase`)i+=1;else if(t===`decrease`&&(--i,i<1)){k(e);return}r.qty=i,y(n),D()}function k(e){y(v().filter(t=>t.id!==e)),D(),T(`Removed from cart`,`success`)}function A(e){let t=v();if(!t.find(t=>t.id===e))return;let n=b();n.includes(e)||(n.push(e),x(n)),y(t.filter(t=>t.id!==e)),D(),T(`Moved to wishlist`,`success`)}e(s,async e=>{await S(e),D()}),window.addEventListener(`storage`,e=>{(e.key===`ss_cart_v1`||e.key===`ss_wishlist_v1`)&&D()});var j=document.getElementById(`menuToggle`),M=document.getElementById(`sidebarDrawer`),N=document.getElementById(`sidebarOverlay`),P=document.getElementById(`sidebarClose`);j.addEventListener(`click`,()=>{M.classList.add(`open`),N.classList.add(`open`),document.body.style.overflow=`hidden`}),P.addEventListener(`click`,()=>{M.classList.remove(`open`),N.classList.remove(`open`),document.body.style.overflow=``}),N.addEventListener(`click`,()=>{M.classList.remove(`open`),N.classList.remove(`open`),document.body.style.overflow=``});