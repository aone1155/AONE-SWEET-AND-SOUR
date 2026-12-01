import{C as e,c as t,f as n,g as r,i,n as a,o,u as s}from"./main-COOvRjxt.js";/* empty css              */import"./presence-Bg-PH515.js";var c=document.getElementById(`checkoutContainer`),l=document.getElementById(`toast`),u=document.getElementById(`avatarInitial`),d=document.getElementById(`profileIcon`),f=null,p=null,m=null,h=!1,g=window.SSOrder.WHATSAPP;function _(){try{return JSON.parse(localStorage.getItem(`ss_cart_v1`))||[]}catch{return[]}}function v(e){localStorage.setItem(`ss_cart_v1`,JSON.stringify(e))}function y(){try{return JSON.parse(sessionStorage.getItem(`ss_buynow_v1`))||[]}catch{return[]}}function b(){sessionStorage.removeItem(`ss_buynow_v1`)}function x(){if(h){let e=y();return e.length>0?e:[]}return _()}async function S(e){if(!e)m=null,p=null,C();else{p=e;try{let n=t(o,`users`,e.uid),r=await s(n);m=r.exists()?r.data():{name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}catch(t){t.code===`permission-denied`&&console.warn(`🔒 User doc read denied — using fallback data`),m={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}C()}}function C(){p?(d.href=`account.html`,m&&m.role===`admin`?(u.className=`avatar-initial admin`,u.textContent=`A`):m&&m.name?(u.className=`avatar-initial`,u.textContent=m.name.charAt(0).toUpperCase()):p.email&&(u.className=`avatar-initial`,u.textContent=p.email.charAt(0).toUpperCase())):(u.textContent=`U`,u.className=`avatar-initial`,d.href=`login.html`)}function w(e,t=`error`){l.textContent=e,l.className=`toast-container ${t}`,l.style.display=`block`,requestAnimationFrame(()=>l.classList.add(`show`)),clearTimeout(f),f=setTimeout(()=>{l.classList.remove(`show`),setTimeout(()=>l.style.display=`none`,400)},3e3)}function T(e){let t=0,n=0;return e.forEach(e=>{let r=e.price||0,i=e.qty||1,a=e.oldPrice||r;t+=r*i,n+=Math.max(0,(a-r)*i)}),{subtotal:t,totalDiscount:n,total:t}}function E(){let e=x();if(e.length===0){if(h){b(),h=!1,window.location.href=`cart.html`;return}c.innerHTML=`<div class="empty-state"><i class="fas fa-shopping-bag"></i><h3>Your Cart is Empty</h3><p>Add items to your cart before checking out.</p><a href="products.html" class="btn-primary">Continue Shopping</a></div>`;return}if(!p&&!h){c.innerHTML=`<div class="empty-state"><i class="fas fa-lock"></i><h3>Please Login</h3><p>Login to proceed with checkout.</p><a href="login.html?redirect=checkout.html" class="btn-primary">Login</a></div>`;return}let t=T(e),n=window.SSOrder;if(!n.meetsMinimum(t.subtotal)){let e=n.remaining(t.subtotal);c.innerHTML=`<div class="empty-state"><i class="fas fa-shopping-bag"></i><h3>Minimum order value is ${n.inr(n.MIN_ORDER)}</h3>
                    <p>Add more products to continue. Your product total is ${n.inr(t.subtotal)}; add ${n.inr(e)} more.</p>
                    ${h?`<p><a class="btn-primary" href="javascript:history.back()" style="display:inline-block;padding:.6rem 1.2rem;border-radius:10px;text-decoration:none;margin:.3rem">Increase quantity</a>`:`<p>`}
                    <a class="btn-primary" href="cart.html" style="display:inline-block;padding:.6rem 1.2rem;border-radius:10px;text-decoration:none;margin:.3rem">${h?`Add More Products`:`Go to Cart`}</a>
                    <a href="products.html" style="display:inline-block;padding:.6rem 1.2rem;text-decoration:none;margin:.3rem;font-weight:600">Continue Shopping</a></p></div>`;return}let r=e.map(e=>`
                <div class="checkout-item">
                    <div class="item-img"><img src="${e.image||`placeholder-product.svg`}" alt="${e.name}" onerror="this.src='placeholder-product.svg'" /></div>
                    <div class="item-info">
                        <div class="item-name">${e.name}</div>
                        <div class="item-meta">Qty: ${e.qty}${e.sku?` · SKU: `+e.sku:``}</div>
                    </div>
                    <div class="item-price">₹${(e.price*e.qty).toFixed(0)}</div>
                </div>
            `).join(``);c.innerHTML=`
                <div class="checkout-layout">
                    <div class="checkout-left">
                        <div class="checkout-section">
                            <div class="section-title"><i class="fas fa-user"></i> Customer Details</div>
                            ${h?`<div class="buynow-badge"><i class="fas fa-bolt"></i> Direct Buy Now — existing cart will remain untouched</div>`:``}
                            <form id="checkoutForm">
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="fullName">Full Name *</label>
                                        <input type="text" id="fullName" placeholder="John Doe" value="${m?.name||``}" required />
                                    </div>
                                    <div class="form-group">
                                        <label for="phone">Phone Number *</label>
                                        <input type="tel" id="phone" placeholder="9876543210" value="${m?.phone||``}" required />
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label for="email">Email Address</label>
                                    <input type="email" id="email" placeholder="your@email.com" value="${p?.email||``}" />
                                </div>
                                <div class="form-group">
                                    <label for="address">Full Delivery Address *</label>
                                    <textarea id="address" placeholder="House/Flat No, Street, Landmark, Area..." required></textarea>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="area">Area / Locality *</label>
                                        <input type="text" id="area" placeholder="e.g. Bhagal, City Masala Exit" required />
                                    </div>
                                    <div class="form-group">
                                        <label for="city">City *</label>
                                        <input type="text" id="city" placeholder="Surat" required />
                                    </div>
                                </div>
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="state">State *</label>
                                        <input type="text" id="state" placeholder="Gujarat" required />
                                    </div>
                                    <div class="form-group">
                                        <label for="pincode">Pincode *</label>
                                        <input type="text" id="pincode" placeholder="395001" required />
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                    <div class="checkout-summary">
                        <h3>Order Summary</h3>
                        <div class="summary-items">${r}</div>
                        <div class="summary-item"><span>Product total</span><span>₹${t.subtotal.toFixed(0)}</span></div>
                        ${t.totalDiscount>0?`<div class="summary-item" style="color:var(--accent);"><span>You save</span><span>₹${t.totalDiscount.toFixed(0)}</span></div>`:``}
                        <div class="summary-item total"><span>Total</span><span>₹${t.total.toFixed(0)}</span></div>
                        <div class="delivery-note">
                            <i class="fas fa-info-circle"></i>
                            <span>${n.DELIVERY_MSG}</span>
                        </div>
                        <button class="place-order-btn" id="placeOrderBtn">
                            <span class="spinner" style="border-top-color:white;"></span>
                            <span class="btn-text"><i class="fab fa-whatsapp"></i> Order on WhatsApp</span>
                        </button>
                        <p style="font-size:0.7rem;color:var(--gray-500);text-align:center;margin-top:0.5rem;">
                            <i class="fas fa-shield-alt" style="color:var(--accent);"></i> Your order is secure
                        </p>
                    </div>
                </div>
            `,document.getElementById(`placeOrderBtn`).addEventListener(`click`,O)}async function D(e){let n=[];for(let r of e){let e;try{e=await s(t(o,`products`,String(r.id)))}catch{e=null}if(e&&e.exists()){let t=e.data();if(t.isActive===!1||t.inStock===!1)throw Error((t.name||r.name||`A product`)+` is currently unavailable. Please remove it and try again.`);n.push({...r,price:Number(t.price)||0,oldPrice:Number(t.oldPrice)||0,name:t.name||r.name,qty:Math.floor(Number(r.qty)||1)})}else if(e&&!e.exists())throw Error((r.name||`A product`)+` is no longer available.`);else n.push({...r,price:Number(r.price)||0,qty:Math.floor(Number(r.qty)||1)})}if(n.some(e=>!(e.price>0)))throw Error(`A product price could not be verified. Please try again.`);return n}async function O(){let r=document.getElementById(`fullName`).value.trim(),i=document.getElementById(`phone`).value.trim(),s=document.getElementById(`email`).value.trim(),c=document.getElementById(`address`).value.trim(),l=document.getElementById(`area`).value.trim(),u=document.getElementById(`city`).value.trim(),d=document.getElementById(`state`).value.trim(),f=document.getElementById(`pincode`).value.trim();if(!r||!i||!c||!l||!u||!d||!f){w(`Please fill in all required fields`,`error`);return}if(!/^[0-9]{10}$/.test(i)){w(`Please enter a valid 10-digit phone number`,`error`);return}if(!/^[0-9]{6}$/.test(f)){w(`Please enter a valid 6-digit pincode`,`error`);return}if(!window.SSOrder.validName(r)){w(`Please enter a valid name`,`error`);return}let m=x();if(m.length===0){w(`Your cart is empty`,`error`);return}if(!p&&!h){w(`Please login to continue`,`error`);return}if(m.some(e=>!window.SSOrder.validQty(e.qty||1))){w(`Invalid quantity in your order`,`error`);return}let _=document.getElementById(`placeOrderBtn`);_.classList.add(`btn-loading`),_.disabled=!0;let y;try{y=await D(m)}catch(e){_.classList.remove(`btn-loading`),_.disabled=!1,w(e.message||`Could not verify products. Please try again.`,`error`);return}let S=T(y);if(!window.SSOrder.meetsMinimum(S.subtotal)){_.classList.remove(`btn-loading`),_.disabled=!1,w(`Minimum order value is `+window.SSOrder.inr(window.SSOrder.MIN_ORDER)+`. Add more products to continue.`,`error`),E();return}let C=`SS`+Date.now().toString().slice(-8),O={orderNo:C,date:new Date().toISOString(),status:`pending`,customerId:p?p.uid:`guest`,customerName:r,phone:i,email:s||``,address:c,area:l,city:u,state:d,pincode:f,items:y.map(e=>({id:e.id,name:e.name,price:e.price,qty:e.qty,image:e.image||``,sku:e.sku||``})),subtotal:S.subtotal,discount:S.totalDiscount,delivery:`To be confirmed`,total:S.total,createdAt:a.now(),updatedAt:a.now()},k=_;try{p&&await e(t(o,`orders`,C),O)}catch(e){e.code===`permission-denied`?(console.warn(`🔒 Order write denied — proceeding with WhatsApp order`),w(`Order saved locally. Sending via WhatsApp...`,`info`)):console.warn(`Order save error:`,e.message)}try{let e=JSON.parse(localStorage.getItem(`ss_orders_v1`))||[];e.push({...O,id:C,createdAt:O.date,updatedAt:O.date}),localStorage.setItem(`ss_orders_v1`,JSON.stringify(e))}catch(e){console.warn(`Could not save to localStorage:`,e)}h?b():v([]);let A=document.getElementById(`cartBadge`);A&&!h&&(A.style.display=`none`);let j=y.map(e=>{let t=n(e.id);return`• ${e.name}\n  SKU: ${e.sku||`N/A`}\n  Qty: ${e.qty} × ₹${e.price} = ₹${(e.price*e.qty).toFixed(0)}\n  Link: ${t}\n  Image: ${e.image||`N/A`}`}).join(`

`),M=`🍬 *New Order — Sweet & Sour* 🍬

`;M+=`📋 *Order ID:* ${C}\n\n`,M+=`🛒 *Products:*\n${j}\n\n`,M+=`📊 *Subtotal:* ₹${S.subtotal.toFixed(0)}\n`,S.totalDiscount>0&&(M+=`💰 *Discount:* -₹${S.totalDiscount.toFixed(0)}\n`),M+=`🚚 *Delivery Charge:* Please share on WhatsApp
`,M+=`💳 *Product total (excluding delivery):* ₹${S.total.toFixed(0)}\n\n`,M+=`👤 *Customer:*\n${r}\n📞 ${i}\n📧 ${s||`N/A`}\n\n`,M+=`📍 *Delivery Address:*\n${c}\nArea: ${l}\n${u}, ${d} - ${f}\n\n`,M+=`🙏 Thank you for ordering from Sweet & Sour!`;let N=`https://wa.me/${g}?text=${encodeURIComponent(M)}`,P=window.open(N,`_blank`);k.classList.remove(`btn-loading`),k.disabled=!1,P?window.location.href=`order-success.html?id=`+C:window.location.href=N}function k(){let e=_().reduce((e,t)=>e+(t.qty||1),0),t=document.getElementById(`cartBadge`);t&&(e>0?(t.textContent=e,t.style.display=`block`):t.style.display=`none`)}h=new URLSearchParams(window.location.search).get(`buynow`)===`1`,r(i,async e=>{await S(e),E(),k()}),window.addEventListener(`storage`,e=>{e.key===`ss_cart_v1`&&!h&&E()}),k();