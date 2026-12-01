import{A as e,_ as t,a as n,c as r,f as i,g as a,i as o,l as s,n as c,o as l,r as u,u as d,v as f}from"./main-COOvRjxt.js";/* empty css              */import"./presence-Bg-PH515.js";var p=document.getElementById(`productContainer`),m=document.getElementById(`toast`),h=document.getElementById(`avatarInitial`),g=document.getElementById(`profileIcon`),_=document.getElementById(`adminNavItem`),v=null,y=null,b=null,x=null,S=0,C=null;function w(){try{return JSON.parse(localStorage.getItem(`ss_cart_v1`))||[]}catch{return[]}}function T(e){localStorage.setItem(`ss_cart_v1`,JSON.stringify(e))}function E(){try{return JSON.parse(localStorage.getItem(`ss_wishlist_v1`))||[]}catch{return[]}}function D(e){localStorage.setItem(`ss_wishlist_v1`,JSON.stringify(e))}async function O(e){if(!e)b=null,y=null,k(),A();else{y=e;try{let t=r(l,`users`,e.uid),n=await d(t);b=n.exists()?n.data():{name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}catch(t){t.code===`permission-denied`&&console.warn(`🔒 User doc read denied — treating as guest`),b={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`}}k(),A()}}function k(){y?(g.href=`account.html`,b&&b.role===`admin`?(h.className=`avatar-initial admin`,h.textContent=`A`):b&&b.name?(h.className=`avatar-initial`,h.textContent=b.name.charAt(0).toUpperCase()):y.displayName?(h.className=`avatar-initial`,h.textContent=y.displayName.charAt(0).toUpperCase()):y.email?(h.className=`avatar-initial`,h.textContent=y.email.charAt(0).toUpperCase()):(h.className=`avatar-initial`,h.textContent=`U`)):(h.textContent=`U`,h.className=`avatar-initial`,g.href=`login.html`)}function A(){_.style.display=y&&b&&b.role===`admin`?`block`:`none`}function j(e,t=`success`){m.textContent=e,m.className=`toast-container ${t}`,m.style.display=`block`,requestAnimationFrame(()=>m.classList.add(`show`)),clearTimeout(v),v=setTimeout(()=>{m.classList.remove(`show`),setTimeout(()=>m.style.display=`none`,400)},3e3)}function M(){let e=E(),t=w(),n=e.length,r=t.reduce((e,t)=>e+(t.qty||1),0),i=document.getElementById(`wishlistBadge`),a=document.getElementById(`cartBadge`),o=document.getElementById(`bottomWishlistBadge`),s=document.getElementById(`bottomCartBadge`);n>0?(i&&(i.textContent=n,i.style.display=`block`),o&&(o.textContent=n,o.style.display=`block`)):(i&&(i.style.display=`none`),o&&(o.style.display=`none`)),r>0?(a&&(a.textContent=r,a.style.display=`block`),s&&(s.textContent=r,s.style.display=`block`)):(a&&(a.style.display=`none`),s&&(s.style.display=`none`))}function N(e){return E().includes(e)}function P(e){let t=Math.floor(e),n=+(e%1>=.5),r=5-t-n;return`★`.repeat(t)+(n?`☆`:``)+`☆`.repeat(r)}function F(e){let t=``;for(let n=1;n<=5;n++)t+=n<=e?`<i class="fas fa-star"></i>`:`<i class="far fa-star"></i>`;return t}function I(e){if(!e)return``;let t=document.createElement(`div`);return t.textContent=e,t.innerHTML}function L(e,t){let n=document.getElementById(`relatedSection`);if(!n)return;if(!e||e.length===0){n.style.display=`none`;return}n.style.display=`block`;let r=document.getElementById(`relatedScroll`);r.innerHTML=``,e.forEach(e=>{let t=e.oldPrice&&e.oldPrice>e.price?Math.round((e.oldPrice-e.price)/e.oldPrice*100):0,n=e.thumbnail||e.images?.[0]?.url||`placeholder-product.svg`,i=N(e.id),a=e.rating||0,o=document.createElement(`div`);o.className=`product-card`,o.dataset.id=e.id,o.innerHTML=`
                    ${t>0?`<span class="discount-badge">${t}% OFF</span>`:``}
                    <div class="card-top-actions">
                        <button class="wishlist-btn ${i?`active`:``}" data-id="${e.id}" aria-label="Wishlist">
                            <i class="${i?`fas`:`far`} fa-heart"></i>
                        </button>
                        <button class="cart-btn" data-id="${e.id}" aria-label="Add to Cart">
                            <i class="fas fa-shopping-bag"></i>
                        </button>
                    </div>
                    <div class="product-img">
                        <img src="${optImg(n,400)}" alt="${e.name}" width="300" height="300" loading="lazy" decoding="async" onerror="imgErr(this,'${n}')" />
                    </div>
                    <div class="prod-name">${e.name}</div>
                    <div class="prod-category">${e.categoryName||`Product`}</div>
                    <div class="prod-rating">${a>0?P(a):`☆☆☆☆☆`}</div>
                    <div>
                        <span class="prod-price">₹${e.price}</span>
                        ${e.oldPrice&&e.oldPrice>e.price?`<span class="prod-oldprice">₹${e.oldPrice}</span>`:``}
                    </div>
                `,window.SSEnquire&&o.appendChild(window.SSEnquire.button(e)),o.addEventListener(`click`,function(t){t.target.closest(`button`)||(window.location.href=`product.html?id=${e.id}`)}),o.querySelector(`.wishlist-btn`).addEventListener(`click`,function(e){e.stopPropagation();let t=this.dataset.id,n=E(),r=n.indexOf(t);r>-1?(n.splice(r,1),this.classList.remove(`active`),this.innerHTML=`<i class="far fa-heart"></i>`,j(`Removed from wishlist`,`success`)):(n.push(t),this.classList.add(`active`),this.innerHTML=`<i class="fas fa-heart"></i>`,j(`Added to wishlist`,`success`)),D(n),M()}),o.querySelector(`.cart-btn`).addEventListener(`click`,function(t){if(t.stopPropagation(),!y){j(`Please login to add items to cart`,`error`);return}let n=w(),r=n.find(t=>t.id===e.id);r?r.qty=(r.qty||1)+1:n.push({id:e.id,qty:1,price:e.price||0,name:e.name||`Product`,image:e.thumbnail||``,oldPrice:e.oldPrice||0,sku:e.sku||e.SKU||``}),T(n),M(),j(`Added to cart!`,`success`)}),r.appendChild(o)})}async function R(r,i){let a=document.getElementById(`relatedSection`);if(a){C&&=(C(),null);try{let o;o=r?f(n(l,`products`),e(`categoryId`,`==`,r),e(`isActive`,`==`,!0)):f(n(l,`products`),e(`isActive`,`==`,!0)),C=t(o,e=>{let t=[];e.forEach(e=>{if(e.id===i)return;let n=e.data();t.push({id:e.id,...n,thumbnail:n.thumbnail||n.images?.[0]?.url||``,oldPrice:n.oldPrice||n.salePrice||0,categoryName:n.categoryName||n.category||``,sku:n.sku||n.SKU||n.productSku||n.productSKU||``})}),L(t.slice(0,10),i)},e=>{e.code===`permission-denied`?console.warn(`🔒 Related products: permission denied`):e.code===`failed-precondition`?console.warn(`⚠️ Related products: index missing`):console.warn(`⚠️ Related products error:`,e.message),a.style.display=`none`})}catch{a.style.display=`none`}}}async function z(e){if(!e){p.innerHTML=`
                    <div class="empty-state">
                        <i class="fas fa-box-open"></i>
                        <h3>Product not found</h3>
                        <p>The product you're looking for doesn't exist or has been removed.</p>
                        <a href="products.html" class="btn-primary">Browse Products</a>
                    </div>
                `;return}let t=`${e.name||`Product`} | Sweet & Sour`,n=String(e.description||`Shop ${e.name||`this product`} at Sweet & Sour, Surat. View price and order through WhatsApp.`).replace(/\s+/g,` `).slice(0,300);document.title=t;let r=(e,t,n,r,i)=>{let a=document.querySelector(e);a||(a=document.createElement(`meta`),a.setAttribute(r,i),document.head.appendChild(a)),a.setAttribute(t,n)};r(`meta[name="description"]`,`content`,n,`name`,`description`),r(`meta[property="og:title"]`,`content`,t,`property`,`og:title`),r(`meta[property="og:description"]`,`content`,n,`property`,`og:description`),r(`meta[property="og:url"]`,`content`,`${window.location.origin}/product.html?id=${encodeURIComponent(e.id)}`,`property`,`og:url`),r(`meta[property="og:image"]`,`content`,e.thumbnail||e.images?.[0]?.url||`${window.location.origin}/logo.png`,`property`,`og:image`);let a=document.querySelector(`link[rel="canonical"]`);a||(a=document.createElement(`link`),a.rel=`canonical`,document.head.appendChild(a)),a.href=`https://aonesweetandsour.com/product.html?id=${encodeURIComponent(e.id)}`;let o=document.getElementById(`dynamicProductSchema`);o||(o=document.createElement(`script`),o.id=`dynamicProductSchema`,o.type=`application/ld+json`,document.head.appendChild(o)),o.textContent=JSON.stringify({"@context":`https://schema.org`,"@type":`Product`,name:e.name||`Product`,image:e.thumbnail||e.images?.[0]?.url||void 0,description:n,sku:e.sku||e.SKU||void 0,offers:{"@type":`Offer`,price:String(e.price||0),priceCurrency:`INR`,availability:e.inStock===!1?`https://schema.org/OutOfStock`:`https://schema.org/InStock`,url:a.href}});let s=e.oldPrice&&e.oldPrice>e.price?Math.round((e.oldPrice-e.price)/e.oldPrice*100):0,c=N(e.id),l=e.images||[],u=l.length>0?l[0].url:e.thumbnail||`placeholder-product.svg`,d=e.flavours||[],f=e.sku||e.SKU||e.productSku||e.productSKU||``,m=``;l.length>1&&(m=`<div class="thumbnails">`,l.forEach((t,n)=>{m+=`<img src="${optImg(t.url,150)}" alt="${e.name} ${n+1}" data-index="${n}" data-full="${t.url}" loading="lazy" decoding="async" class="${n===0?`active`:``}" />`}),m+=`</div>`);let h=``;d.length>0&&(h=`<div class="product-flavours">`,d.forEach(e=>{h+=`<span class="flavour-tag">${e}</span>`}),h+=`</div>`),p.innerHTML=`
                <div class="breadcrumb">
                    <a href="index.html">Home</a> /
                    <a href="products.html">Products</a> /
                    <span>${e.name}</span>
                </div>
                <div class="product-details-layout">
                    <div class="product-gallery">
                        <div class="main-image">
                            <img src="${optImg(u,800)}" data-full="${u}" alt="${e.name}" id="mainProductImage" fetchpriority="high" decoding="async" onerror="imgErr(this,'${u}')" />
                        </div>
                        ${m}
                    </div>
                    <div class="product-info">
                        <h1 class="product-name">${e.name}</h1>
                        ${f?`<div class="product-sku">SKU: <span class="sku-value">${f}</span></div>`:``}
                        <div class="product-rating" id="productRatingDisplay">
                            <span class="loading-spinner" style="width:16px;height:16px;border-width:2px;"></span>
                            <span class="review-count">Loading reviews...</span>
                        </div>
                        <div class="product-price">
                            <span class="current">₹${e.price}</span>
                            ${e.oldPrice&&e.oldPrice>e.price?`<span class="old">₹${e.oldPrice}</span>`:``}
                            ${s>0?`<span class="discount">${s}% OFF</span>`:``}
                        </div>
                        ${h}
                        <div class="product-description">${e.description||`No description available.`}</div>

                        <div class="product-actions">
                            <div class="qty-control">
                                <button id="qtyMinus" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                                <span id="qtyValue">1</span>
                                <button id="qtyPlus" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
                            </div>
                            <button class="btn-primary" id="addToCartBtn"><i class="fas fa-shopping-bag"></i> Add to Cart</button>
                            <button class="btn-buy-now" id="buyNowBtn"><i class="fas fa-bolt"></i> Buy Now</button>
                            <button class="btn-wishlist ${c?`active`:``}" id="wishlistBtn">
                                <i class="${c?`fas`:`far`} fa-heart"></i> ${c?`Remove`:`Wishlist`}
                            </button>
                            <button class="btn-share" id="shareBtn"><i class="fas fa-share-alt"></i> Share</button>
                        </div>

                        <div class="product-meta">
                            <span><strong>Category:</strong> ${e.categoryName||e.category||`N/A`}</span>
                            <span><strong>Brand:</strong> ${e.brand||`N/A`}</span>
                            ${f?`<span><strong>SKU:</strong> ${f}</span>`:``}
                        </div>
                    </div>
                </div>

                <div class="reviews-section" id="reviewsSection">
                    <h3><i class="fas fa-star"></i> What Customers Say</h3>
                    <div id="reviewsContainer">
                        <div style="text-align:center;padding:1rem;"><div class="loading-spinner" style="width:32px;height:32px;"></div></div>
                    </div>
                </div>

                <div class="related-section" id="relatedSection" style="display:none;">
                    <div class="related-header">
                        <h3><i class="fas fa-th-large"></i> You May Also Like</h3>
                    </div>
                    <div class="related-scroll" id="relatedScroll"></div>
                </div>
            `;let g=p.querySelectorAll(`.thumbnails img`),_=document.getElementById(`mainProductImage`),v=l.length?l.map(e=>e.url).filter(Boolean):[u],b=0;_?.closest(`.main-image`)?.addEventListener(`click`,()=>{window.SSViewer&&window.SSViewer.open(v,b,e.name)}),_?.closest(`.main-image`)?.setAttribute(`style`,`cursor:zoom-in`),g.length>0&&g.forEach(e=>{e.addEventListener(`click`,function(){if(g.forEach(e=>e.classList.remove(`active`)),this.classList.add(`active`),b=Number(this.dataset.index)||0,_){let e=this.dataset.full||this.getAttribute(`src`);_.dataset.triedOrig=``,_.onerror=function(){imgErr(_,e)},_.src=optImg(e,800),_.dataset.full=e}})});let x=1,S=document.getElementById(`qtyValue`);document.getElementById(`qtyMinus`).addEventListener(`click`,()=>{x>1&&(x--,S.textContent=x)}),document.getElementById(`qtyPlus`).addEventListener(`click`,()=>{x++,S.textContent=x}),document.getElementById(`addToCartBtn`).addEventListener(`click`,function(){if(!y){j(`Please login to add items to cart`,`error`);return}let t=w(),n=t.find(t=>t.id===e.id);n?n.qty=(n.qty||1)+x:t.push({id:e.id,qty:x,price:e.price||0,name:e.name||`Product`,image:e.thumbnail||e.images?.[0]?.url||``,oldPrice:e.oldPrice||0,sku:f}),T(t),M(),j(`Added ${x} item(s) to cart!`,`success`)});let C=window.SSOrder,O=()=>({id:e.id,qty:x,price:e.price||0,name:e.name||`Product`,image:e.thumbnail||e.images?.[0]?.url||``,oldPrice:e.oldPrice||0,sku:f});function k(){document.getElementById(`minOrderModal`)?.remove(),document.body.style.overflow=``}function A(){k();let t=C.lineTotal(e.price,x),n=C.meetsMinimum(t),r=document.createElement(`div`);r.id=`minOrderModal`,r.setAttribute(`style`,`position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:1rem`),r.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Minimum order value" style="background:var(--white,#fff);color:var(--dark-text,#25211E);border-radius:16px;max-width:380px;width:100%;padding:1.2rem;font-family:Poppins,sans-serif">
                    <h3 style="margin:0 0 .4rem;font-size:1.05rem">${n?`Minimum order met`:`Minimum order value is `+C.inr(C.MIN_ORDER)}</h3>
                    <p style="margin:0 0 .8rem;font-size:.85rem">${n?`You can continue to checkout now.`:`Add more products to continue.`}</p>
                    <div style="font-size:.85rem;line-height:1.7">Current product total: <b>${C.inr(t)}</b><br>${n?``:`Remaining amount required: <b>`+C.inr(C.remaining(t))+`</b>`}</div>
                    <div style="display:flex;align-items:center;justify-content:center;gap:.8rem;margin:.9rem 0">
                        <button type="button" id="mmMinus" aria-label="Decrease quantity" style="width:38px;height:38px;border-radius:50%;border:1.5px solid var(--gray-200,#e5e7eb);background:none;font-size:1rem;color:inherit" ${x<=1?`disabled`:``}>&minus;</button>
                        <b style="min-width:2rem;text-align:center">${x}</b>
                        <button type="button" id="mmPlus" aria-label="Increase quantity" style="width:38px;height:38px;border-radius:50%;border:1.5px solid var(--gray-200,#e5e7eb);background:none;font-size:1rem;color:inherit">+</button>
                    </div>
                    ${n?`<button type="button" id="mmGo" class="btn-buy-now" style="width:100%;margin-bottom:.5rem">Continue to checkout</button>`:``}
                    <button type="button" id="mmMore" class="btn-primary" style="width:100%;margin-bottom:.5rem">Add More Products</button>
                    <button type="button" id="mmClose" style="width:100%;background:none;border:0;padding:.5rem;font-weight:600;color:inherit">Close</button></div>`,document.body.appendChild(r),document.body.style.overflow=`hidden`,r.addEventListener(`click`,e=>{e.target===r&&k()}),r.querySelector(`#mmClose`).addEventListener(`click`,k),r.querySelector(`#mmMinus`).addEventListener(`click`,()=>{x>1&&(x--,S.textContent=x,A())}),r.querySelector(`#mmPlus`).addEventListener(`click`,()=>{x<999&&(x++,S.textContent=x,A())}),r.querySelector(`#mmGo`)?.addEventListener(`click`,()=>{k(),P()}),r.querySelector(`#mmMore`).addEventListener(`click`,()=>{if(!y){j(`Please login to use the cart`,`error`),setTimeout(()=>{window.location.href=`login.html?redirect=cart.html`},700);return}let t=w(),n=t.find(t=>t.id===e.id);n?n.qty=(n.qty||1)+x:t.push(O()),T(t),M(),window.location.href=`cart.html`})}function P(){e.inStock===!1||e.isActive===!1?j(`This product is currently unavailable`,`error`):!C.validQty(x)||!(Number(e.price)>0)?j(`Invalid quantity or price`,`error`):C.meetsMinimum(C.lineTotal(e.price,x))?(sessionStorage.setItem(`ss_buynow_v1`,JSON.stringify([O()])),window.location.href=`checkout.html?buynow=1`):A()}document.getElementById(`buyNowBtn`).addEventListener(`click`,P),document.getElementById(`wishlistBtn`).addEventListener(`click`,function(){let t=E(),n=t.indexOf(e.id);n>-1?(t.splice(n,1),D(t),this.classList.remove(`active`),this.innerHTML=`<i class="far fa-heart"></i> Wishlist`,j(`Removed from wishlist`,`success`)):(t.push(e.id),D(t),this.classList.add(`active`),this.innerHTML=`<i class="fas fa-heart"></i> Remove`,j(`Added to wishlist`,`success`)),M()}),document.getElementById(`shareBtn`).addEventListener(`click`,async function(t){t.stopPropagation();let n=i(e.id),r=e.thumbnail||e.images?.[0]?.url||``,a={title:e.name,text:e.description||`Check out ${e.name} on Sweet & Sour!`,url:n};if(navigator.share)try{if(navigator.canShare&&r)try{let t=await(await fetch(r)).blob(),n=new File([t],`${e.name.replace(/[^a-z0-9]/gi,`_`)}.jpg`,{type:t.type||`image/jpeg`});if(navigator.canShare({files:[n]})){await navigator.share({...a,files:[n]});return}}catch(e){console.warn(`File share not supported, falling back:`,e)}await navigator.share(a)}catch(e){e.name!==`AbortError`&&j(`Share cancelled`,`info`)}else F(this,n,e.name,r)});function F(e,t,n,r){let i=document.querySelector(`.share-menu`);i&&i.remove();let a=document.createElement(`div`);a.className=`share-menu show`,a.innerHTML=`
                    <div class="share-item" data-action="copy"><i class="fas fa-link"></i> Copy Link</div>
                    <div class="share-item" data-action="whatsapp"><i class="fab fa-whatsapp"></i> Share on WhatsApp</div>
                    <div class="share-item" data-action="facebook"><i class="fab fa-facebook"></i> Share on Facebook</div>
                    <div class="share-item" data-action="twitter"><i class="fab fa-twitter"></i> Share on Twitter</div>
                `,document.body.appendChild(a);let o=e.getBoundingClientRect();a.style.position=`fixed`,a.style.top=Math.min(o.bottom+8,window.innerHeight-200)+`px`,a.style.left=Math.min(o.left,window.innerWidth-200)+`px`,a.querySelectorAll(`.share-item`).forEach(e=>{e.addEventListener(`click`,async function(){let e=this.dataset.action;if(e===`copy`)try{await navigator.clipboard.writeText(t),j(`Link copied!`,`success`)}catch{j(`Could not copy link`,`error`)}else if(e===`whatsapp`){let e=n;r&&(e+=`\n${r}`),e+=`\n${t}`,window.open(`https://wa.me/?text=${encodeURIComponent(e)}`,`_blank`)}else e===`facebook`?window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(t)}`,`_blank`):e===`twitter`&&window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(n)}&url=${encodeURIComponent(t)}`,`_blank`);a.remove()})}),setTimeout(()=>{document.addEventListener(`click`,function e(t){a.contains(t.target)||(a.remove(),document.removeEventListener(`click`,e))})},100)}B(e.id),R(e.categoryId,e.id)}async function B(e){let t=document.getElementById(`reviewsContainer`),n=document.getElementById(`productRatingDisplay`);if(!t)return;let r=await s(e);if(!r.success)t.innerHTML=`
                    <div class="reviews-unavailable">
                        <i class="fas fa-exclamation-circle"></i>
                        Reviews are temporarily unavailable.
                    </div>
                `,n&&(n.innerHTML=`<span class="review-count">Reviews unavailable</span>`);else{if(n){let e=r.averageRating,t=r.totalCount;n.innerHTML=t>0?`
                        ${P(e)}
                        <span class="review-count">${e.toFixed(1)} (${t} review${t>1?`s`:``})</span>
                    `:`
                        <span class="review-count">No reviews</span>
                    `}V(r.reviews)}}function V(e){let t=document.getElementById(`reviewsContainer`);if(!t)return;let r=e.length,i=e.reduce((e,t)=>e+(t.rating||0),0),a=r>0?i/r:0,o=[0,0,0,0,0];e.forEach(e=>{let t=Math.min(5,Math.max(1,Math.round(e.rating||0)))-1;o[t]++});let s=``;r>0&&(s=`
                    <div class="review-summary">
                        <div class="avg-box">
                            <div class="avg-num">${a.toFixed(1)}</div>
                            <div class="avg-stars">${F(Math.round(a))}</div>
                            <div class="avg-count">${r} review${r>1?`s`:``}</div>
                        </div>
                        <div class="rating-bars">
                            ${[5,4,3,2,1].map(e=>{let t=o[e-1];return`<div class="rb-row">
                                    <span class="rb-label">${e} ★</span>
                                    <span class="rb-bar"><span class="rb-fill" style="width:${r>0?t/r*100:0}%"></span></span>
                                    <span class="rb-count">${t}</span>
                                </div>`}).join(``)}
                        </div>
                    </div>
                `);let d=``;d=y?`
                    <div class="review-form" id="reviewForm">
                        <h4>Write a Review</h4>
                        <div class="star-input" id="starInput">
                            <i class="far fa-star" data-rating="1"></i>
                            <i class="far fa-star" data-rating="2"></i>
                            <i class="far fa-star" data-rating="3"></i>
                            <i class="far fa-star" data-rating="4"></i>
                            <i class="far fa-star" data-rating="5"></i>
                        </div>
                        <textarea id="reviewText" placeholder="Share your thoughts about this product..."></textarea>
                        <button class="btn-primary" id="submitReviewBtn"><i class="fas fa-paper-plane"></i> Submit Review</button>
                    </div>
                `:`
                    <div class="review-login-prompt">
                        <i class="fas fa-lock" style="color:var(--primary-blue);"></i>
                        Please <a href="login.html">login</a> to write a review.
                    </div>
                `;let f=``;f=r===0?`<div class="no-reviews"><i class="far fa-comment-dots" style="font-size:2rem;color:var(--gray-300);display:block;margin-bottom:0.5rem;"></i>No reviews yet. Be the first to review!</div>`:e.map(e=>{let t=e.userName||`User`,n=t.charAt(0).toUpperCase(),r=e.createdAt?new Date(e.createdAt.toDate?.()||e.createdAt).toLocaleDateString():``;return`
                        <div class="review-item">
                            <div class="rev-header">
                                <div class="rev-user">
                                    <div class="rev-avatar">${n}</div>
                                    <div class="rev-user-info">
                                        <div class="rev-name">${I(t)}</div>
                                        <div class="rev-date">${r}</div>
                                    </div>
                                </div>
                                <div class="rev-stars">${F(e.rating||0)}</div>
                            </div>
                            <div class="rev-text">${I(e.text||``)}</div>
                        </div>
                    `}).join(``),t.innerHTML=s+d+f;let p=document.getElementById(`starInput`);if(p){let e=p.querySelectorAll(`i`);p.addEventListener(`mouseover`,function(t){if(t.target.tagName===`I`){let n=parseInt(t.target.dataset.rating);e.forEach((e,t)=>{e.classList.toggle(`active`,t<n)})}}),p.addEventListener(`mouseout`,function(){e.forEach((e,t)=>{e.classList.toggle(`active`,t<S)})}),p.addEventListener(`click`,function(t){t.target.tagName===`I`&&(S=parseInt(t.target.dataset.rating),e.forEach((e,t)=>{e.classList.toggle(`active`,t<S)}))})}let m=document.getElementById(`submitReviewBtn`);m&&m.addEventListener(`click`,async function(){if(!y){j(`Please login to submit a review`,`error`);return}if(S<1){j(`Please select a star rating`,`error`);return}let e=document.getElementById(`reviewText`).value.trim();if(!e)j(`Please write your review`,`error`);else{m.disabled=!0,m.innerHTML=`<span class="spinner"></span><span class="btn-text">Submitting...</span>`;try{await u(n(l,`reviews`),{productId:x.id,productName:x.name||``,userId:y.uid,userName:b?.name||y.displayName||y.email?.split(`@`)[0]||`User`,userEmail:y.email||``,rating:S,text:e,status:`pending`,createdAt:c.now(),updatedAt:c.now()}),j(`Review submitted! It will appear after admin approval.`,`success`),document.getElementById(`reviewText`).value=``,S=0,p.querySelectorAll(`i`).forEach(e=>e.classList.remove(`active`))}catch(e){e.code===`permission-denied`?j(`You do not have permission to submit reviews.`,`error`):j(`Failed to submit review. Please try again.`,`error`)}finally{m.disabled=!1,m.innerHTML=`<i class="fas fa-paper-plane"></i> Submit Review`}}})}async function H(){let e=new URLSearchParams(window.location.search).get(`id`);if(!e)p.innerHTML=`
                    <div class="empty-state">
                        <i class="fas fa-box-open"></i>
                        <h3>Product not found</h3>
                        <p>No product ID specified.</p>
                        <a href="products.html" class="btn-primary">Browse Products</a>
                    </div>
                `;else try{p.innerHTML=`
                    <div style="display:flex;justify-content:center;padding:3rem 0;">
                        <div class="loading-spinner"></div>
                    </div>
                `;let t=r(l,`products`,e),n=await d(t);if(n.exists()){let e=n.data();x={id:n.id,...e,thumbnail:e.thumbnail||e.images?.[0]?.url||``,oldPrice:e.oldPrice||e.salePrice||0,categoryName:e.categoryName||e.category||``,sku:e.sku||e.SKU||e.productSku||e.productSKU||``},z(x)}else p.innerHTML=`
                        <div class="empty-state">
                            <i class="fas fa-box-open"></i>
                            <h3>Product not found</h3>
                            <p>The product you're looking for doesn't exist or has been removed.</p>
                            <a href="products.html" class="btn-primary">Browse Products</a>
                        </div>
                    `}catch(e){let t=`Please try again later.`;e.code===`permission-denied`?t=`You do not have permission to view this product.`:e.code===`unavailable`&&(t=`Network unavailable. Please check your connection.`),p.innerHTML=`
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle" style="color:var(--primary-blue);"></i>
                        <h3>Error loading product</h3>
                        <p>${t}</p>
                        <a href="products.html" class="btn-primary">Browse Products</a>
                    </div>
                `}}a(o,async e=>{await O(e),H(),M()}),window.addEventListener(`storage`,M);var U=document.getElementById(`menuToggle`),W=document.getElementById(`sidebarDrawer`),G=document.getElementById(`sidebarOverlay`),K=document.getElementById(`sidebarClose`);U.addEventListener(`click`,()=>{W.classList.add(`open`),G.classList.add(`open`),document.body.style.overflow=`hidden`}),K.addEventListener(`click`,()=>{W.classList.remove(`open`),G.classList.remove(`open`),document.body.style.overflow=``}),G.addEventListener(`click`,()=>{W.classList.remove(`open`),G.classList.remove(`open`),document.body.style.overflow=``});