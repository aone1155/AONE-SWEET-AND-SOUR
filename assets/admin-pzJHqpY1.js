import{A as e,O as t,T as n,_ as r,a as i,c as a,d as o,g as s,h as c,i as l,j as u,k as d,n as f,o as p,r as m,s as h,u as g,v as _,w as v,x as y}from"./main-COOvRjxt.js";/* empty css              */import{a as b,c as x,d as S,l as C,n as w,o as T,s as ee,t as te,u as ne}from"./storefront-config-C3F7IVCH.js";var re=document.getElementById(`adminContainer`),ie=document.getElementById(`toast`),E=document.getElementById(`avatarInitial`),ae=document.getElementById(`profileIcon`),oe=document.getElementById(`adminModal`),se=document.getElementById(`modalTitle`),ce=document.getElementById(`modalBody`),le=document.getElementById(`modalClose`),ue=document.getElementById(`uploadToast`),de=document.getElementById(`uploadStatus`),fe=null,pe=null,me=null,D=null,O=`dashboard`,k=[],A=[],j=[],M=[],N=[],P=[],F=[],I=``,he=!1,ge=null,_e=null,ve=null,ye=null,be=null,xe=null,Se=null,Ce=!1;function L(e,t=`success`){ie.textContent=e,ie.className=`toast-container ${t}`,ie.style.display=`block`,requestAnimationFrame(()=>ie.classList.add(`show`)),clearTimeout(fe),fe=setTimeout(()=>{ie.classList.remove(`show`),setTimeout(()=>ie.style.display=`none`,400)},3e3)}function we(e,t=!0){de.textContent=e,ue.style.display=`block`,t||(clearTimeout(pe),pe=setTimeout(()=>{ue.style.display=`none`},3e3))}function Te(){ue.style.display=`none`,clearTimeout(pe)}function Ee(){me?(ae.href=`account.html`,D&&D.role===`admin`?(E.className=`avatar-initial admin`,E.textContent=`A`):D&&D.name?(E.className=`avatar-initial`,E.textContent=D.name.charAt(0).toUpperCase()):me.email?(E.className=`avatar-initial`,E.textContent=me.email.charAt(0).toUpperCase()):(E.className=`avatar-initial`,E.textContent=`U`)):(E.textContent=`U`,E.className=`avatar-initial`,ae.href=`login.html`)}function De(){return D&&D.role===`admin`&&D.status===`active`}function R(e,t){se.textContent=e,ce.innerHTML=t,oe.classList.add(`active`),document.body.style.overflow=`hidden`}function z(){oe.classList.remove(`active`),document.body.style.overflow=``,Te()}le.addEventListener(`click`,z),oe.addEventListener(`click`,function(e){e.target===this&&z()});var Oe=[{id:`dashboard`,label:`Dashboard`,icon:`fa-chart-pie`},{id:`editor`,label:`Store Editor`,icon:`fa-sliders-h`},{id:`appearance`,label:`Appearance & Themes`,icon:`fa-palette`},{id:`products`,label:`Products`,icon:`fa-box`},{id:`categories`,label:`Categories`,icon:`fa-tags`},{id:`banners`,label:`Banners`,icon:`fa-images`},{id:`orders`,label:`Orders`,icon:`fa-shopping-bag`},{id:`users`,label:`Users`,icon:`fa-users`},{id:`reviews`,label:`Reviews`,icon:`fa-star`},{id:`announcements`,label:`Announcements`,icon:`fa-bullhorn`},{id:`inventory`,label:`Inventory`,icon:`fa-warehouse`},{id:`coupons`,label:`Coupons`,icon:`fa-ticket-alt`},{id:`export`,label:`Export Data`,icon:`fa-file-csv`},{id:`reports`,label:`Monthly Reports`,icon:`fa-chart-line`},{id:`settings`,label:`Settings`,icon:`fa-cog`}];function B(e){re.innerHTML=`
                <div class="admin-layout">
                    <div class="admin-sidebar-overlay" id="adminSidebarOverlay"></div>
                    <aside class="admin-sidebar" id="adminSidebar">
                        <div class="sidebar-brand">
                            <h3>Sweet <span>&</span> Sour</h3>
                            <p>Admin Panel</p>
                        </div>
                        <ul class="admin-nav">
                            ${Oe.map(e=>`
                                <li>
                                    <a href="#" class="${O===e.id?`active`:``}" data-tab="${e.id}">
                                        <i class="fas ${e.icon}"></i>
                                        <span>${e.label}</span>
                                    </a>
                                </li>
                            `).join(``)}
                            <div class="nav-divider"></div>
                            <li>
                                <a href="#" id="adminLogoutNav" style="color:#D32F2F;">
                                    <i class="fas fa-sign-out-alt"></i>
                                    <span>Logout</span>
                                </a>
                            </li>
                        </ul>
                    </aside>
                    <div class="admin-main">
                        <button class="admin-mobile-toggle" id="adminMobileToggle">
                            <i class="fas fa-bars"></i> Menu
                        </button>
                        <div id="adminContent">${e}</div>
                    </div>
                </div>
            `,document.querySelectorAll(`.admin-nav a[data-tab]`).forEach(e=>{e.addEventListener(`click`,function(e){e.preventDefault(),mt(this.dataset.tab),Ae()})}),document.getElementById(`adminLogoutNav`)?.addEventListener(`click`,async e=>{e.preventDefault();try{vt(),await v(l),L(`Logged out successfully`,`success`),setTimeout(()=>{window.location.href=`login.html`},600)}catch{L(`Error logging out`,`error`)}}),document.getElementById(`adminMobileToggle`)?.addEventListener(`click`,ke),document.getElementById(`adminSidebarOverlay`)?.addEventListener(`click`,Ae),ht()}function ke(){document.getElementById(`adminSidebar`)?.classList.add(`open`),document.getElementById(`adminSidebarOverlay`)?.classList.add(`active`)}function Ae(){document.getElementById(`adminSidebar`)?.classList.remove(`open`),document.getElementById(`adminSidebarOverlay`)?.classList.remove(`active`)}function je(){re.innerHTML=`<div class="admin-login-required"><i class="fas fa-lock"></i><h3>Admin Access Required</h3><p>Please login with an admin account to access the dashboard.</p><a href="login.html" class="btn-primary" style="margin-top:1rem;">Login</a></div>`}function Me(){re.innerHTML=`<div class="admin-login-required"><i class="fas fa-exclamation-triangle" style="color:var(--primary-blue);"></i><h3>Unauthorized Access</h3><p>You do not have permission to access the admin dashboard.</p><a href="index.html" class="btn-primary" style="margin-top:1rem;">Return to Home</a></div>`}function V(){if(window.__adminExt&&window.__adminExt.dashboardHtml){B(window.__adminExt.dashboardHtml()),window.__adminExt.afterDashboard();return}let e={totalProducts:k.length,activeProducts:k.filter(e=>e.isActive!==!1).length,totalCategories:A.length,totalOrders:j.length,pendingOrders:j.filter(e=>e.status===`pending`).length,deliveredOrders:j.filter(e=>e.status===`delivered`).length,cancelledOrders:j.filter(e=>e.status===`cancelled`).length,totalUsers:M.length,totalReviews:P.length,pendingReviews:P.filter(e=>e.status===`pending`).length,totalBanners:N.length,totalAnnouncements:F.length};B(`
                <div class="admin-stats">
                    <div class="admin-stat-card"><div class="stat-number">${e.totalProducts}</div><div class="stat-label">Total Products</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.activeProducts}</div><div class="stat-label">Active Products</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalCategories}</div><div class="stat-label">Categories</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalOrders}</div><div class="stat-label">Total Orders</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.pendingOrders}</div><div class="stat-label">Pending Orders</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.deliveredOrders}</div><div class="stat-label">Delivered Orders</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.cancelledOrders}</div><div class="stat-label">Cancelled Orders</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalUsers}</div><div class="stat-label">Total Customers</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalReviews}</div><div class="stat-label">Total Reviews</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.pendingReviews}</div><div class="stat-label">Pending Reviews</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalBanners}</div><div class="stat-label">Banners</div></div>
                    <div class="admin-stat-card"><div class="stat-number">${e.totalAnnouncements}</div><div class="stat-label">Announcements</div></div>
                </div>
                <div class="admin-panel">
                    <div class="panel-title">Welcome to Admin Dashboard</div>
                    <p style="color:var(--gray-500);">Manage your store from this dashboard. Use the menu on the left to navigate.</p>
                </div>
            `)}function Ne(){B(`
                <div class="admin-panel">
                    <div class="panel-title">
                        <span><i class="fas fa-box"></i> Products (${k.length})</span>
                        <button class="btn-primary" id="addProductBtn" style="padding:0.3rem 1rem;font-size:0.85rem;"><i class="fas fa-plus"></i> Add Product</button>
                    </div>
                    <div class="form-group" style="margin:0.75rem 0;">
                        <input type="search" id="adminProductSearch" placeholder="Search products by name, SKU or category..." aria-label="Search products" />
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Image</th><th>Name</th><th>SKU</th><th>Price</th><th>Category</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${k.length===0?`<tr><td colspan="8" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No products found.</td></tr>`:k.filter(e=>{let t=Ie.toLowerCase(),n=e.sku||e.SKU||e.productSku||e.productSKU||``;return!t||[e.name,n,e.categoryName].some(e=>String(e||``).toLowerCase().includes(t))}).map(e=>{let t=e.sku||e.SKU||e.productSku||e.productSKU||`—`;return`
                                    <tr>
                                        <td><img src="${e.thumbnail||e.images?.[0]?.url||`placeholder-product.svg`}" style="width:40px;height:40px;object-fit:cover;border-radius:4px;" onerror="this.src='placeholder-product.svg'" /></td>
                                        <td>${e.name}</td>
                                        <td>${t===`—`?`—`:`<span style="font-size:0.7rem;background:var(--primary-blue-light);color:var(--primary-blue);padding:0.05rem 0.5rem;border-radius:var(--radius-full);font-weight:600;">${t}</span>`}</td>
                                        <td>₹${e.price}</td>
                                        <td>${e.categoryName||`N/A`}</td>
                                        <td>${e.inStock===!1?`Out of stock`:`In stock`}</td>
                                        <td><span class="status-badge ${e.isActive===!1?`inactive`:`active`}">${e.isActive===!1?`Inactive`:`Active`}</span></td>
                                        <td>
                                            <button class="btn-sm btn-edit" data-id="${e.id}">Edit</button>
                                            <button class="btn-sm btn-toggle" data-id="${e.id}">${e.isActive===!1?`Activate`:`Deactivate`}</button>
                                            <button class="btn-sm btn-delete" data-id="${e.id}">Delete</button>
                                        </td>
                                    </tr>
                                `}).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `);let e=document.getElementById(`adminProductSearch`);e&&(e.value=Ie,e.addEventListener(`input`,()=>{Ie=e.value;let t=e.selectionStart;Ne();let n=document.getElementById(`adminProductSearch`);n?.focus(),n?.setSelectionRange(t,t)})),document.getElementById(`addProductBtn`)?.addEventListener(`click`,()=>Le()),document.querySelectorAll(`.admin-table .btn-edit`).forEach(e=>{e.addEventListener(`click`,()=>Le(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-toggle`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=k.find(e=>e.id===t);if(r)try{await n(a(p,`products`,t),{isActive:r.isActive===!1,updatedAt:f.now()}),L(`Product ${r.isActive===!1?`activated`:`deactivated`}`,`success`)}catch{L(`Error updating product`,`error`)}})}),document.querySelectorAll(`.admin-table .btn-delete`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id;if(confirm(`Are you sure you want to delete this product?`))try{await h(a(p,`products`,t)),L(`Product deleted`,`success`)}catch{L(`Error deleting product`,`error`)}})})}var Pe=null,H=[],U=[],W=[],Fe=!1,Ie=``;function Le(e=null){Pe=e;let r=e?k.find(t=>t.id===e):null;if(e&&!r){L(`Product not found`,`error`);return}H=r?.images?[...r.images]:[],U=r?.flavours?[...r.flavours]:[],W=[];let o=A.filter(e=>e.isActive!==!1).map(e=>`<option value="${e.id}" ${r?.categoryId===e.id?`selected`:``}>${e.name}</option>`).join(``),s=U.map(e=>`<span class="flavour-chip">${e} <span class="remove-flavour" data-flavour="${e}"><i class="fas fa-times"></i></span></span>`).join(``),c=H.map((e,t)=>`
                <div class="image-preview-item" data-image-index="${t}">
                    <img src="${e.url}" alt="Product image" />
                    <div class="image-actions">
                        ${t===0?`<span class="set-main" style="background:rgba(26,140,255,0.8);color:white;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:0.6rem;"><i class="fas fa-check"></i></span>`:`<button class="set-main" data-index="${t}" title="Set as main"><i class="fas fa-star"></i></button>`}
                        <button class="remove-existing-img" data-index="${t}" title="Remove"><i class="fas fa-trash"></i></button>
                    </div>
                    ${t===0?`<div class="main-badge">Main</div>`:``}
                </div>
            `).join(``),l=W.map((e,t)=>`
                <div class="image-preview-item" data-file-index="${t}">
                    <img src="${URL.createObjectURL(e)}" alt="Uploading..." />
                    <div class="image-actions"><button class="remove-selected-img" data-fileindex="${t}" title="Remove"><i class="fas fa-trash"></i></button></div>
                </div>
            `).join(``),u=`
                <form id="productForm" class="admin-form">
                    <div class="form-group full"><label for="pName">Product Name *</label><input type="text" id="pName" value="${r?.name||``}" required /></div>
                    <div class="form-group"><label for="pSku">SKU</label><input type="text" id="pSku" value="${r?.sku||r?.SKU||``}" placeholder="e.g. SS-ABC-1024" /></div>
                    <div class="form-group"><label for="pPrice">Price *</label><input type="number" id="pPrice" step="0.01" value="${r?.price||``}" required /></div>
                    <div class="form-group"><label for="pOldPrice">Original Price</label><input type="number" id="pOldPrice" step="0.01" value="${r?.oldPrice||r?.salePrice||``}" /></div>
                    <div class="form-group"><label for="pCategory">Category *</label><select id="pCategory" required><option value="">Select Category</option>${o}</select></div>
                    <div class="form-group"><label for="pBrand">Brand</label><input type="text" id="pBrand" value="${r?.brand||``}" /></div>
                    <div class="form-group"><label for="pNameGu">Gujarati name</label><input type="text" id="pNameGu" lang="gu" value="${(r?.nameGu||``).replace(/"/g,`&quot;`)}" placeholder="ગુજરાતી નામ" /></div>
                    <div class="form-group"><label for="pSubcat">Subcategory</label><input type="text" id="pSubcat" value="${(r?.subcategory||``).replace(/"/g,`&quot;`)}" /></div>
                    <div class="form-group"><label for="pWeight">Product weight</label><input type="text" id="pWeight" value="${(r?.weight||``).replace(/"/g,`&quot;`)}" placeholder="e.g. 250g" /></div>
                    <div class="form-group"><label for="pBadge">Custom badge text</label><input type="text" id="pBadge" maxlength="14" value="${(r?.badgeText||``).replace(/"/g,`&quot;`)}" placeholder="e.g. Hot, New (empty = auto % OFF)" /></div>
                    <div class="form-group"><label for="pOrder">Display order (lower = first)</label><input type="number" id="pOrder" step="1" value="${typeof r?.displayOrder==`number`?r.displayOrder:``}" placeholder="optional" /></div>
                    <div class="form-group full" style="display:flex;gap:1.2rem;flex-wrap:wrap;font-size:.85rem;">
                        <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" id="pBest" ${r?.bestSeller?`checked`:``} /> Best Seller</label>
                        <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" id="pNew" ${r?.newArrival?`checked`:``} /> New Arrival</label>
                        <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" id="pFeat" ${r?.featured?`checked`:``} /> Featured</label>
                    </div>
                    <div class="form-group"><label for="pPackSizes">Pack sizes (comma separated)</label><input type="text" id="pPackSizes" value="${(r?.packSizes||[`250g`,`500g`,`1kg`]).join(`, `)}" placeholder="250g, 500g, 1kg" /></div>
                    <div class="form-group"><label for="pStock">Stock availability</label><select id="pStock"><option value="true" ${r?.inStock===!1?``:`selected`}>In stock</option><option value="false" ${r?.inStock===!1?`selected`:``}>Out of stock</option></select></div>

                    <div class="form-group full"><label for="pDescription">Description</label><textarea id="pDescription" rows="3">${r?.description||``}</textarea></div>
                    <div class="form-group full">
                        <label>Flavours</label>
                        <div class="flavour-chips" id="flavourChips">${s}</div>
                        <div class="flavour-input-group">
                            <input type="text" id="flavourInput" placeholder="Add flavour (e.g. Chocolate)" />
                            <button type="button" id="addFlavourBtn">Add</button>
                        </div>
                    </div>
                    <div class="form-group full">
                        <label>Product Images (up to 100)</label>
                        <div class="image-upload-area" id="imageUploadArea">
                            <i class="fas fa-cloud-upload-alt"></i>
                            <p>Click or drag & drop images here</p>
                            <span class="file-count">${H.length+W.length} / 100 images</span>
                            <span style="display:block;font-size:0.65rem;color:var(--gray-400);margin-top:0.2rem;">JPG, PNG, WEBP, GIF · Max 5MB each</span>
                        </div>
                        <input type="file" id="imageFileInput" accept="image/*" multiple style="display:none;" />
                        <div class="image-preview-grid" id="imagePreviewGrid">${c}${l}</div>
                        <div class="upload-progress-container" id="uploadProgressContainer" style="display:none;">
                            <div class="progress-track"><div class="progress-fill" id="uploadProgressBar"></div></div>
                            <span class="progress-text" id="uploadProgressText">Uploading 0%</span>
                        </div>
                    </div>
                    <div class="form-group"><label for="pStatus">Status</label>
                        <select id="pStatus">
                            <option value="active" ${r?.isActive===!1?``:`selected`}>Active</option>
                            <option value="inactive" ${r?.isActive===!1?`selected`:``}>Inactive</option>
                        </select>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary" id="productSubmitBtn">${e?`Update`:`Create`} Product</button>
                        <button type="button" class="btn-secondary" onclick="document.getElementById('adminModal').classList.remove('active');document.body.style.overflow='';">Cancel</button>
                    </div>
                </form>
            `;R(`${e?`Edit`:`Add`} Product`,u),document.getElementById(`addFlavourBtn`)?.addEventListener(`click`,()=>{let e=document.getElementById(`flavourInput`),t=e.value.trim();t&&!U.includes(t)&&(U.push(t),h(),e.value=``)}),document.getElementById(`flavourInput`)?.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),document.getElementById(`addFlavourBtn`)?.click())});function h(){let e=document.getElementById(`flavourChips`);e&&(e.innerHTML=U.map(e=>`<span class="flavour-chip">${e} <span class="remove-flavour" data-flavour="${e}"><i class="fas fa-times"></i></span></span>`).join(``),e.querySelectorAll(`.remove-flavour`).forEach(e=>{e.addEventListener(`click`,function(){U=U.filter(e=>e!==this.dataset.flavour),h()})}))}let g=document.getElementById(`imageUploadArea`),_=document.getElementById(`imageFileInput`),v=document.getElementById(`uploadProgressContainer`),y=document.getElementById(`uploadProgressBar`),b=document.getElementById(`uploadProgressText`);g?.addEventListener(`click`,()=>{Fe||_?.click()}),g?.addEventListener(`dragover`,e=>{e.preventDefault(),Fe||g.classList.add(`dragover`)}),g?.addEventListener(`dragleave`,()=>{g.classList.remove(`dragover`)}),g?.addEventListener(`drop`,e=>{e.preventDefault(),g.classList.remove(`dragover`),e.dataTransfer.files.length>0&&x(Array.from(e.dataTransfer.files))}),_?.addEventListener(`change`,function(){this.files.length>0&&(x(Array.from(this.files)),this.value=``)});function x(e){let t=e.filter(e=>e.type.startsWith(`image/`));if(t.length===0){L(`Please select image files only`,`error`);return}let n=[],r=[];if(t.forEach(e=>{let t=d(e);t.valid?n.push(e):r.push({name:e.name,error:t.error})}),r.forEach(e=>L(`${e.name}: ${e.error}`,`error`)),n.length>0){let e=100-(H.length+W.length);n.length>e?(L(`Can only add ${e} more images`,`error`),W=[...W,...n.slice(0,e)]):W=[...W,...n],S(),L(`${n.length} image(s) selected`,`success`)}}function S(){let e=document.getElementById(`imagePreviewGrid`);e&&(e.innerHTML=H.map((e,t)=>`
                    <div class="image-preview-item" data-image-index="${t}">
                        <img src="${e.url}" alt="Product image" />
                        <div class="image-actions">
                            ${t===0?`<span class="set-main" style="background:rgba(26,140,255,0.8);color:white;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:0.6rem;"><i class="fas fa-check"></i></span>`:`<button class="set-main" data-index="${t}" title="Set as main"><i class="fas fa-star"></i></button>`}
                            <button class="remove-existing-img" data-index="${t}" title="Remove"><i class="fas fa-trash"></i></button>
                        </div>
                        ${t===0?`<div class="main-badge">Main</div>`:``}
                    </div>
                `).join(``)+W.map((e,t)=>`
                    <div class="image-preview-item" data-file-index="${t}">
                        <img src="${URL.createObjectURL(e)}" alt="Uploading..." />
                        <div class="image-actions"><button class="remove-selected-img" data-fileindex="${t}" title="Remove"><i class="fas fa-trash"></i></button></div>
                    </div>
                `).join(``),e.querySelectorAll(`.remove-existing-img`).forEach(e=>{e.addEventListener(`click`,function(){H.splice(parseInt(this.dataset.index),1),S(),C()})}),e.querySelectorAll(`.remove-selected-img`).forEach(e=>{e.addEventListener(`click`,function(){W.splice(parseInt(this.dataset.fileindex),1),S(),C()})}),e.querySelectorAll(`.set-main`).forEach(e=>{e.addEventListener(`click`,function(){let e=parseInt(this.dataset.index);if(e>0&&H.length>0){let t=H.splice(e,1)[0];H.unshift(t),S()}})}),C())}function C(){let e=document.querySelector(`.file-count`);e&&(e.textContent=`${H.length+W.length} / 100 images`)}document.getElementById(`productForm`)?.addEventListener(`submit`,async function(e){if(e.preventDefault(),Fe){L(`Please wait for images to finish uploading`,`warning`);return}let r=document.getElementById(`pName`).value.trim(),o=document.getElementById(`pSku`).value.trim(),s=parseFloat(document.getElementById(`pPrice`).value),c=parseFloat(document.getElementById(`pOldPrice`).value)||0,l=document.getElementById(`pCategory`).value,u=document.getElementById(`pBrand`).value.trim(),d=document.getElementById(`pPackSizes`).value.split(`,`).map(e=>e.trim()).filter(Boolean),h=document.getElementById(`pStock`).value===`true`,g=document.getElementById(`pDescription`).value.trim(),_=document.getElementById(`pStatus`).value===`active`,x=document.getElementById(`pOrder`).value.trim(),S={nameGu:document.getElementById(`pNameGu`).value.trim().slice(0,120),subcategory:document.getElementById(`pSubcat`).value.trim().slice(0,60),weight:document.getElementById(`pWeight`).value.trim().slice(0,30),badgeText:document.getElementById(`pBadge`).value.trim().slice(0,14),bestSeller:document.getElementById(`pBest`).checked,newArrival:document.getElementById(`pNew`).checked,featured:document.getElementById(`pFeat`).checked,displayOrder:x===``?null:parseInt(x,10)||0};if(!r||!s||!l){L(`Please fill in all required fields`,`error`);return}let C=A.find(e=>e.id===l),w={name:r,sku:o,price:s,oldPrice:c>s?c:0,categoryId:l,categoryName:C?.name||``,brand:u,description:g,flavours:U,packSizes:d,inStock:h,isActive:_,...S,updatedAt:f.now()},T=document.getElementById(`productSubmitBtn`);T.disabled=!0,T.classList.add(`btn-loading`),T.innerHTML=`<span class="spinner"></span><span class="btn-text">Processing...</span>`;try{let e=Pe;if(Pe?(await n(a(p,`products`,Pe),w),L(`Product updated, uploading images...`,`success`)):(w.createdAt=f.now(),e=(await m(i(p,`products`),w)).id,L(`Product created, uploading images...`,`success`)),W.length>0&&e){Fe=!0,v&&(v.style.display=`block`);let r=0,i=W.length,o=[],s=!1;for(let e=0;e<W.length;e++){let n=W[e];try{we(`Uploading image ${e+1}/${i}...`,!0);let a=await t(n,e=>{y&&(y.style.width=`${(r+e/100)/i*100}%`),b&&(b.textContent=`Uploading ${Math.round(e)}% (${r+1}/${i})`)});o.push({url:a.url,name:a.name,size:a.size,type:a.type}),r++,y&&(y.style.width=`${r/i*100}%`),b&&(b.textContent=`Uploaded ${r}/${i}`)}catch(e){console.error(`📸 ImgBB upload error:`,e),L(`Failed to upload ${n.name}: ${e.message}`,`error`),s=!0}}Te(),s&&L(`Some images failed to upload.`,`warning`);let c=[...H,...o];await n(a(p,`products`,e),{images:c,thumbnail:c.length>0?c[0].url:``,updatedAt:f.now()}),Fe=!1,v&&(v.style.display=`none`),r>0&&L(`Uploaded ${r} images successfully!`,`success`)}z(),L(Pe?`Product updated successfully!`:`Product created successfully!`,`success`)}catch(e){console.error(`❌ Error saving product:`,e),L(`Error saving product: `+(e.message||`Unknown error`),`error`),T.disabled=!1,T.classList.remove(`btn-loading`),T.innerHTML=Pe?`Update Product`:`Create Product`,Fe=!1,v&&(v.style.display=`none`),Te()}})}function Re(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-tags"></i> Categories (${A.length})</span>
                        <button class="btn-primary" id="addCategoryBtn" style="padding:0.3rem 1rem;font-size:0.85rem;"><i class="fas fa-plus"></i> Add Category</button>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Name</th><th>Icon</th><th>Sort Order</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${A.length===0?`<tr><td colspan="5" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No categories found.</td></tr>`:A.map(e=>`
                                    <tr>
                                        <td>${e.name}</td>
                                        <td><i class="fas ${e.icon||`fa-tag`}"></i></td>
                                        <td>${e.sortOrder||0}</td>
                                        <td><span class="status-badge ${e.isActive===!1?`inactive`:`active`}">${e.isActive===!1?`Inactive`:`Active`}</span></td>
                                        <td>
                                            <button class="btn-sm" data-move="categories" data-dir="-1" data-id="${e.id}" aria-label="Move up" title="Move up">↑</button><button class="btn-sm" data-move="categories" data-dir="1" data-id="${e.id}" aria-label="Move down" title="Move down">↓</button>
                                            <button class="btn-sm btn-edit" data-id="${e.id}">Edit</button>
                                            <button class="btn-sm btn-toggle" data-id="${e.id}">${e.isActive===!1?`Activate`:`Deactivate`}</button>
                                            <button class="btn-sm btn-delete" data-id="${e.id}">Delete</button>
                                        </td>
                                    </tr>
                                `).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.getElementById(`addCategoryBtn`)?.addEventListener(`click`,()=>ze()),document.querySelectorAll(`.admin-table .btn-edit`).forEach(e=>{e.addEventListener(`click`,()=>ze(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-toggle`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=A.find(e=>e.id===t);if(r)try{await n(a(p,`categories`,t),{isActive:r.isActive===!1,updatedAt:f.now()}),L(`Category ${r.isActive===!1?`activated`:`deactivated`}`,`success`)}catch{L(`Error updating category`,`error`)}})}),document.querySelectorAll(`.admin-table .btn-delete`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id;if(confirm(`Delete this category?`))try{await h(a(p,`categories`,t)),L(`Category deleted`,`success`)}catch{L(`Error deleting category`,`error`)}})})}function ze(e=null){let r=e?A.find(t=>t.id===e):null,o=`
                <form id="categoryForm" class="admin-form">
                    <div class="form-group full"><label for="cName">Category Name *</label><input type="text" id="cName" value="${r?.name||``}" required /></div>
                    <div class="form-group full"><label for="cImage">Category Image (shown only on Categories page)</label><input type="file" id="cImage" accept="image/*" /><div id="categoryImagePreview" style="margin-top:10px;display:flex;align-items:center;gap:12px;">${r?.imageUrl?`<img src="${r.imageUrl}" alt="Current category image" style="width:64px;height:64px;object-fit:cover;border-radius:14px;" />`:`<span style="font-size:.82rem;color:#888;">No image uploaded. Existing icon will be used.</span>`}</div><label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:.82rem;"><input type="checkbox" id="cRemoveImage" /> Remove current image and use icon</label></div>
                    <div class="form-group"><label for="cIcon">Fallback Icon (FontAwesome class)</label><input type="text" id="cIcon" value="${r?.icon||`fa-tag`}" placeholder="fa-tag" /></div>
                    <div class="form-group"><label style="display:flex;gap:6px;align-items:center;margin-top:1.6rem;"><input type="checkbox" id="cHome" ${r?.hideOnHome===!0?``:`checked`} /> Show in homepage "Shop by Category"</label></div>
                    <div class="form-group"><label for="cSort">Sort Order</label><input type="number" id="cSort" value="${r?.sortOrder||0}" /></div>
                    <div class="form-group"><label for="cStatus">Status</label>
                        <select id="cStatus"><option value="active" ${r?.isActive===!1?``:`selected`}>Active</option><option value="inactive" ${r?.isActive===!1?`selected`:``}>Inactive</option></select>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary">${e?`Update`:`Create`} Category</button>
                        <button type="button" class="btn-secondary" onclick="document.getElementById('adminModal').classList.remove('active');document.body.style.overflow='';">Cancel</button>
                    </div>
                </form>
            `;R(`${e?`Edit`:`Add`} Category`,o);let s=document.getElementById(`cImage`);s?.addEventListener(`change`,()=>{let e=s.files?.[0],t=document.getElementById(`categoryImagePreview`);if(!e||!t)return;if(!e.type.startsWith(`image/`)){L(`Please select an image file`,`error`),s.value=``;return}let n=new FileReader;n.onload=()=>{t.innerHTML=`<img src="${n.result}" alt="Category image preview" style="width:64px;height:64px;object-fit:cover;border-radius:14px;" /><span style="font-size:.82rem;color:#888;">Preview</span>`},n.readAsDataURL(e)}),document.getElementById(`categoryForm`)?.addEventListener(`submit`,async function(r){r.preventDefault();let o=document.getElementById(`cName`).value.trim(),c=document.getElementById(`cIcon`).value.trim()||`fa-tag`,l=parseInt(document.getElementById(`cSort`).value)||0,u=document.getElementById(`cStatus`).value===`active`,d=s?.files?.[0],h=document.getElementById(`cRemoveImage`)?.checked;if(!o){L(`Category name is required`,`error`);return}let g=this.querySelector(`[type="submit"]`);g&&(g.disabled=!0,g.textContent=`Saving...`);let _={name:o,icon:c,sortOrder:l,isActive:u,hideOnHome:!document.getElementById(`cHome`).checked,updatedAt:f.now()};try{h&&(_.imageUrl=``),d&&(we(`Uploading category image...`,!0),_.imageUrl=(await t(d)).url,Te()),e?(await n(a(p,`categories`,e),_),L(`Category updated!`,`success`)):(_.createdAt=f.now(),await m(i(p,`categories`),_),L(`Category created!`,`success`)),z()}catch(t){Te(),console.error(`Category save failed:`,t),L(`Error saving category: ${t.message||`Please try again`}`,`error`),g&&(g.disabled=!1,g.textContent=e?`Update Category`:`Create Category`)}})}function Be(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-images"></i> Banners (${N.length})</span>
                        <button class="btn-primary" id="addBannerBtn" style="padding:0.3rem 1rem;font-size:0.85rem;"><i class="fas fa-plus"></i> Add Banner</button>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Image</th><th>Title</th><th>Subtitle</th><th>Action</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${N.length===0?`<tr><td colspan="7" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No banners found.</td></tr>`:N.map(e=>{let t=`Link`;return e.action===`product`?t=`Product: ${e.productId||`N/A`}`:e.action===`category`&&(t=`Category: ${e.categoryId||`N/A`}`),`
                                    <tr>
                                        <td><img src="${e.image||`placeholder-product.svg`}" style="width:60px;height:40px;object-fit:cover;border-radius:4px;" onerror="this.src='placeholder-product.svg'" /></td>
                                        <td>${e.title||`N/A`}</td>
                                        <td>${e.subtitle||`N/A`}</td>
                                        <td style="font-size:0.7rem;">${t}</td>
                                        <td>${e.sortOrder||0}</td>
                                        <td><span class="status-badge ${e.isActive===!1?`inactive`:`active`}">${e.isActive===!1?`Inactive`:`Active`}</span></td>
                                        <td>
                                            <button class="btn-sm" data-move="banners" data-dir="-1" data-id="${e.id}" aria-label="Move up" title="Move up">↑</button><button class="btn-sm" data-move="banners" data-dir="1" data-id="${e.id}" aria-label="Move down" title="Move down">↓</button>
                                            <button class="btn-sm" data-first="${e.id}" title="Show this banner first">★ First</button>
                                            <button class="btn-sm btn-edit" data-id="${e.id}">Edit</button>
                                            <button class="btn-sm btn-toggle" data-id="${e.id}">${e.isActive===!1?`Activate`:`Deactivate`}</button>
                                            <button class="btn-sm btn-delete" data-id="${e.id}">Delete</button>
                                        </td>
                                    </tr>
                                `}).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.getElementById(`addBannerBtn`)?.addEventListener(`click`,()=>Ve()),document.querySelectorAll(`.admin-table .btn-edit`).forEach(e=>{e.addEventListener(`click`,()=>Ve(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-toggle`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=N.find(e=>e.id===t);if(r)try{await n(a(p,`banners`,t),{isActive:r.isActive===!1,updatedAt:f.now()}),L(`Banner ${r.isActive===!1?`activated`:`deactivated`}`,`success`)}catch{L(`Error updating banner`,`error`)}})}),document.querySelectorAll(`.admin-table .btn-delete`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id;if(confirm(`Delete this banner?`))try{await h(a(p,`banners`,t)),L(`Banner deleted`,`success`)}catch{L(`Error deleting banner`,`error`)}})})}function Ve(e=null){let r=e?N.find(t=>t.id===e):null,o=r?.image||``,s=null,c=k.filter(e=>e.isActive!==!1).map(e=>`<option value="${e.id}" ${r?.productId===e.id?`selected`:``}>${e.name} (${e.sku||`No SKU`})</option>`).join(``),l=A.filter(e=>e.isActive!==!1).map(e=>`<option value="${e.id}" ${r?.categoryId===e.id?`selected`:``}>${e.name}</option>`).join(``),u=r?.action||`link`,h=`
                <form id="bannerForm" class="admin-form">
                    <div class="form-group full"><label for="bTitle">Title</label><input type="text" id="bTitle" value="${r?.title||``}" /></div>
                    <div class="form-group full"><label for="bSubtitle">Subtitle</label><input type="text" id="bSubtitle" value="${r?.subtitle||``}" /></div>
                    <div class="form-group"><label for="bCta">Button Text</label><input type="text" id="bCta" value="${r?.cta||`Shop Now`}" /></div>
                    <div class="form-group"><label for="bBg">Background (CSS gradient or color)</label><input type="text" id="bBg" value="${r?.bg||`linear-gradient(135deg, #1A8CFF, #2ECC71)`}" /></div>
                    <div class="form-group"><label for="bPos">Text position</label><select id="bPos">${[[`bottom-left`,`Bottom left`],[`bottom-center`,`Bottom center`],[`bottom-right`,`Bottom right`],[`center`,`Center`],[`top-left`,`Top left`]].map(([e,t])=>`<option value="${e}" ${(r?.textPos||`bottom-left`)===e?`selected`:``}>${t}</option>`).join(``)}</select></div>
                    <div class="form-group"><label for="bAlign">Text alignment</label><select id="bAlign">${[`left`,`center`,`right`].map(e=>`<option value="${e}" ${(r?.textAlign||`left`)===e?`selected`:``}>${e}</option>`).join(``)}</select></div>
                    <div class="form-group"><label for="bTSize">Heading size (px)</label><input type="number" id="bTSize" min="14" max="64" value="${r?.titleSize||26}" /></div>
                    <div class="form-group"><label for="bTColor">Text color</label><input type="color" id="bTColor" value="${/^#[0-9a-f]{6}$/i.test(r?.textColor||``)?r.textColor:`#ffffff`}" /></div>
                    <div class="form-group"><label for="bFit">Image fit</label><select id="bFit"><option value="cover" ${(r?.fit||`cover`)===`cover`?`selected`:``}>Cover (fill)</option><option value="contain" ${r?.fit===`contain`?`selected`:``}>Contain (whole image)</option></select></div>
                    <div class="form-group"><label for="bImgPos">Image position preset</label><select id="bImgPos">${[`center`,`top`,`bottom`,`left`,`right`].map(e=>`<option value="${e}" ${(r?.position||`center`)===e?`selected`:``}>${e}</option>`).join(``)}</select></div>
                    <div class="form-group full"><label>Image adjustment – zoom and focal point</label>
                      <div class="banner-adjust-grid">
                        <label>Zoom <input type="range" id="bScale" min="1" max="2.5" step=".05" value="${r?.imageScale||1}"><output id="bScaleOut">${r?.imageScale||1}×</output></label>
                        <label>Horizontal <input type="range" id="bPosX" min="0" max="100" step="1" value="${r?.positionX??50}"><output id="bPosXOut">${r?.positionX??50}%</output></label>
                        <label>Vertical <input type="range" id="bPosY" min="0" max="100" step="1" value="${r?.positionY??50}"><output id="bPosYOut">${r?.positionY??50}%</output></label>
                        <button type="button" class="btn-secondary" id="bResetAdjust">Reset image position</button>
                      </div>
                      <div id="bannerAdjustPreview" class="banner-adjust-preview" aria-label="Draggable banner image preview"><img id="bannerAdjustImg" src="${o||``}" alt="Banner preview" style="${o?``:`display:none;`}"></div>
                      <small>Drag the image to set its focal point. Original uploaded image is preserved; adjustments are stored as display settings.</small>
                    </div>
                    <div class="form-group"><label for="bSort">Sort Order</label><input type="number" id="bSort" value="${r?.sortOrder||0}" /></div>
                    <div class="form-group"><label for="bStatus">Status</label>
                        <select id="bStatus"><option value="active" ${r?.isActive===!1?``:`selected`}>Active</option><option value="inactive" ${r?.isActive===!1?`selected`:``}>Inactive</option></select>
                    </div>
                    <div class="form-group full">
                        <label for="bAction">Banner Click Action</label>
                        <select id="bAction">
                            <option value="link" ${u===`link`?`selected`:``}>Open Custom Link</option>
                            <option value="product" ${u===`product`?`selected`:``}>Open Product</option>
                            <option value="category" ${u===`category`?`selected`:``}>Open Category</option>
                        </select>
                    </div>
                    <div class="form-group full" id="bLinkGroup" style="${u===`link`?``:`display:none;`}">
                        <label for="bLink">Custom Link</label>
                        <input type="text" id="bLink" value="${r?.link||`products.html`}" />
                    </div>
                    <div class="form-group full" id="bProductGroup" style="${u===`product`?``:`display:none;`}">
                        <label for="bProductSearch">Search product</label>
                        <input type="search" id="bProductSearch" placeholder="Type product name..." autocomplete="off" style="margin-bottom:0.5rem;" />
                        <label for="bProductSelect">Select Product</label>
                        <select id="bProductSelect">
                            <option value="">Select Product</option>
                            ${c}
                        </select>
                    </div>
                    <div class="form-group full" id="bCategoryGroup" style="${u===`category`?``:`display:none;`}">
                        <label for="bCategorySelect">Select Category</label>
                        <select id="bCategorySelect">
                            <option value="">Select Category</option>
                            ${l}
                        </select>
                    </div>
                    <div class="form-group full">
                        <label>Banner Image</label>
                        ${o?`<div style="margin-bottom:0.5rem;"><img src="${o}" style="max-width:200px;max-height:100px;border-radius:4px;border:1px solid var(--gray-200);" /></div>`:``}
                        <div class="image-upload-area" id="bannerUploadArea" style="padding:1rem;"><i class="fas fa-cloud-upload-alt"></i><p>Click to upload banner image</p><span style="display:block;font-size:0.65rem;color:var(--gray-400);margin-top:0.2rem;">JPG, PNG, WEBP · Max 5MB</span></div>
                        <input type="file" id="bannerFileInput" accept="image/*" style="display:none;" />
                        <div id="bannerPreviewContainer"></div>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary" id="bannerSubmitBtn">${e?`Update`:`Create`} Banner</button>
                        <button type="button" class="btn-secondary" onclick="document.getElementById('adminModal').classList.remove('active');document.body.style.overflow='';">Cancel</button>
                    </div>
                </form>
            `;R(`${e?`Edit`:`Add`} Banner`,h),document.getElementById(`bAction`)?.addEventListener(`change`,function(){document.getElementById(`bLinkGroup`).style.display=this.value===`link`?``:`none`,document.getElementById(`bProductGroup`).style.display=this.value===`product`?``:`none`,document.getElementById(`bCategoryGroup`).style.display=this.value===`category`?``:`none`});let g=document.getElementById(`bannerUploadArea`),_=document.getElementById(`bannerFileInput`),v=document.getElementById(`bannerPreviewContainer`),y=o||``,b=document.getElementById(`bScale`),x=document.getElementById(`bPosX`),S=document.getElementById(`bPosY`),C=document.getElementById(`bannerAdjustImg`),w=document.getElementById(`bannerAdjustPreview`);function T(){if(!C)return;let e=parseFloat(b?.value||1),t=parseInt(x?.value||50,10),n=parseInt(S?.value||50,10);C.style.transform=`scale(${e})`,C.style.objectPosition=`${t}% ${n}%`,document.getElementById(`bScaleOut`).textContent=e.toFixed(2).replace(/0+$/,``).replace(/\.$/,``)+`×`,document.getElementById(`bPosXOut`).textContent=t+`%`,document.getElementById(`bPosYOut`).textContent=n+`%`}[b,x,S].forEach(e=>e?.addEventListener(`input`,T)),document.getElementById(`bResetAdjust`)?.addEventListener(`click`,()=>{b.value=1,x.value=50,S.value=50,T()});let ee=null;w?.addEventListener(`pointerdown`,e=>{y&&(ee={x:e.clientX,y:e.clientY,px:+x.value,py:+S.value},w.setPointerCapture(e.pointerId))}),w?.addEventListener(`pointermove`,e=>{if(!ee)return;let t=w.getBoundingClientRect();x.value=Math.max(0,Math.min(100,Math.round(ee.px+(e.clientX-ee.x)/t.width*100))),S.value=Math.max(0,Math.min(100,Math.round(ee.py+(e.clientY-ee.y)/t.height*100))),T()}),w?.addEventListener(`pointerup`,()=>{ee=null});function te(e){v&&(y=URL.createObjectURL(e),C&&(C.src=y,C.style.display=`block`),v.innerHTML=`<div style="margin-top:.5rem;font-size:.8rem;color:#167a45">New image selected – preview above. Original file will be uploaded without cropping.</div>`,T())}y&&C&&T(),g?.addEventListener(`click`,()=>_?.click()),g?.addEventListener(`dragover`,e=>{e.preventDefault(),g.classList.add(`dragover`)}),g?.addEventListener(`dragleave`,()=>g.classList.remove(`dragover`)),g?.addEventListener(`drop`,e=>{if(e.preventDefault(),g.classList.remove(`dragover`),e.dataTransfer.files.length>0){let t=e.dataTransfer.files[0];if(t.type.startsWith(`image/`)){let e=d(t);e.valid?(s=t,te(t),L(`Image selected`,`success`)):L(e.error,`error`)}else L(`Please select an image file`,`error`)}}),_?.addEventListener(`change`,function(){if(this.files.length>0){let e=this.files[0],t=d(e);t.valid?(s=e,te(e),L(`Image selected`,`success`)):L(t.error,`error`)}}),document.getElementById(`bannerForm`)?.addEventListener(`submit`,async function(r){r.preventDefault();let c=document.getElementById(`bannerSubmitBtn`);c.disabled=!0,c.classList.add(`btn-loading`),c.innerHTML=`<span class="spinner"></span><span class="btn-text">Processing...</span>`;try{let r=document.getElementById(`bTitle`).value.trim(),l=document.getElementById(`bSubtitle`).value.trim(),u=document.getElementById(`bCta`).value.trim()||`Shop Now`,d=document.getElementById(`bBg`).value.trim()||`linear-gradient(135deg, #1A8CFF, #2ECC71)`,h=parseInt(document.getElementById(`bSort`).value)||0,g=document.getElementById(`bStatus`).value===`active`,_=document.getElementById(`bAction`).value,v=`products.html`,y=``,b=``;if(_===`link`)v=document.getElementById(`bLink`).value.trim()||`products.html`;else if(_===`product`){if(y=document.getElementById(`bProductSelect`).value,!y){L(`Please select a product`,`error`),c.disabled=!1,c.classList.remove(`btn-loading`),c.innerHTML=e?`Update Banner`:`Create Banner`;return}v=`product.html?id=${y}`}else if(_===`category`){if(b=document.getElementById(`bCategorySelect`).value,!b){L(`Please select a category`,`error`),c.disabled=!1,c.classList.remove(`btn-loading`),c.innerHTML=e?`Update Banner`:`Create Banner`;return}v=`products.html?category=${b}`}let x={title:r,subtitle:l,cta:u,link:v,bg:d,sortOrder:h,isActive:g,action:_,productId:y,categoryId:b,textPos:document.getElementById(`bPos`).value,textAlign:document.getElementById(`bAlign`).value,titleSize:Math.min(64,Math.max(14,parseInt(document.getElementById(`bTSize`).value,10)||26)),textColor:document.getElementById(`bTColor`).value,fit:document.getElementById(`bFit`).value,position:document.getElementById(`bImgPos`).value,imageScale:Math.min(2.5,Math.max(1,parseFloat(document.getElementById(`bScale`).value)||1)),positionX:Math.min(100,Math.max(0,parseInt(document.getElementById(`bPosX`).value,10)||50)),positionY:Math.min(100,Math.max(0,parseInt(document.getElementById(`bPosY`).value,10)||50)),updatedAt:f.now()};if(s){we(`Uploading banner image...`,!0);try{x.image=(await t(s)).url,Te(),L(`Banner image uploaded!`,`success`)}catch(t){Te(),L(`Failed to upload banner image: `+t.message,`error`),c.disabled=!1,c.classList.remove(`btn-loading`),c.innerHTML=e?`Update Banner`:`Create Banner`;return}}else if(e&&o)x.image=o;else if(!e){L(`Please select a banner image`,`error`),c.disabled=!1,c.classList.remove(`btn-loading`),c.innerHTML=`Create Banner`;return}e?(await n(a(p,`banners`,e),x),L(`Banner updated!`,`success`)):(x.createdAt=f.now(),await m(i(p,`banners`),x),L(`Banner created!`,`success`)),z()}catch(t){L(`Error saving banner: `+(t.message||`Unknown error`),`error`),c.disabled=!1,c.classList.remove(`btn-loading`),c.innerHTML=e?`Update Banner`:`Create Banner`}})}var He={pending:`Pending`,confirmed:`Confirmed`,processing:`Processing`,dispatched:`Dispatched`,delivered:`Delivered`,cancelled:`Cancelled`},Ue={pending:`We have received your order and will confirm it shortly.`,confirmed:`Your order is confirmed. We are getting it ready.`,processing:`Your order is being prepared.`,dispatched:`Your order is on its way to you.`,delivered:`Your order has been delivered. Thank you for shopping with us!`,cancelled:`Your order has been cancelled. Please message us if you have any questions.`};function We(e){let t=String(e||``).replace(/\D/g,``);return t.length===11&&t.startsWith(`0`)&&(t=t.slice(1)),t.length===10&&(t=`91`+t),t.length>=11?t:``}function Ge(e,t){let n=e.orderNo||e.id,r=`Hello ${e.customerName||`Customer`},\n\n`;return r+=`*Sweet & Sour* - Order Update
`,r+=`Order ID: *${n}*\n`,r+=`Status: *${He[t]||t}*\n`,r+=`Total: Rs. ${e.total||0}\n\n`,r+=`${Ue[t]||``}\n\n`,r+=`You can also check this on our website: My Orders.
Thank you!`,r}function Ke(){try{return window.open(`about:blank`,`_blank`)}catch{return null}}function qe(e,t){let n=We(e.phone);if(!n){t&&!t.closed&&t.close(),L(`Customer phone number is missing or invalid`,`error`);return}let r=`https://wa.me/${n}?text=${encodeURIComponent(Ge(e,e.status||`pending`))}`;t&&!t.closed?t.location.href=r:window.open(r,`_blank`)||(window.location.href=r)}async function Je(e,t,r={}){let{select:i,waWin:o}=r,s=j.find(t=>t.id===e);if(!s)return o&&!o.closed&&o.close(),L(`Order not found`,`error`),!1;i&&(i.disabled=!0);try{return await n(a(p,`orders`,e),{status:t,updatedAt:f.now()}),s.status=t,L(`Order status updated — opening WhatsApp`,`success`),qe(s,o),O===`orders`&&Ye(),!0}catch(e){return console.error(`Order status update failed:`,e),o&&!o.closed&&o.close(),L(e&&e.code===`permission-denied`?`Permission denied. Your user must have role=admin and status=active, and the Firestore rules must be published.`:`Could not update order: `+(e.message||e.code||`unknown error`),`error`),i&&(i.disabled=!1,i.value=s.status||`pending`),!1}}function Ye(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-shopping-bag"></i> Orders (${j.length})</span></div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${j.length===0?`<tr><td colspan="6" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No orders found.</td></tr>`:j.map(e=>`
                                    <tr>
                                        <td>${e.orderNo||e.id}</td>
                                        <td>${e.customerName||e.customer||`N/A`}</td>
                                        <td>₹${e.total||0}</td>
                                        <td>
                                            <select class="order-status-select" data-id="${e.id}" aria-label="Update order status">
                                                ${[`pending`,`confirmed`,`processing`,`dispatched`,`delivered`,`cancelled`].map(t=>`<option value="${t}" ${(e.status||`pending`)===t?`selected`:``}>${t.charAt(0).toUpperCase()+t.slice(1)}</option>`).join(``)}
                                            </select>
                                        </td>
                                        <td>${e.createdAt?new Date(e.createdAt.toDate?.()||e.createdAt).toLocaleDateString():`N/A`}</td>
                                        <td style="white-space:nowrap;">
                                            <button class="btn-sm btn-view" data-id="${e.id}">View</button>
                                            <button class="btn-sm btn-wa" data-id="${e.id}" title="Send status on WhatsApp" style="background:#25D366;color:#fff;"><i class="fab fa-whatsapp"></i></button>
                                            ${e.status!==`dispatched`&&e.status!==`delivered`&&e.status!==`cancelled`?`<button class="btn-sm btn-dispatch" data-id="${e.id}" data-action="dispatch">Dispatch</button>`:``}
                                            ${e.status!==`delivered`&&e.status!==`cancelled`?`<button class="btn-sm btn-deliver" data-id="${e.id}" data-action="deliver">Mark Delivered</button>`:``}
                                            ${e.status!==`cancelled`&&e.status!==`delivered`?`<button class="btn-sm btn-cancel" data-id="${e.id}" data-action="cancel">Cancel</button>`:``}
                                        </td>
                                    </tr>
                                `).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.querySelectorAll(`.order-status-select`).forEach(e=>{e.addEventListener(`change`,()=>{let t=Ke();Je(e.dataset.id,e.value,{select:e,waWin:t})})}),document.querySelectorAll(`.admin-table .btn-wa`).forEach(e=>{e.addEventListener(`click`,()=>{let t=j.find(t=>t.id===e.dataset.id);t?qe(t):L(`Order not found`,`error`)})}),document.querySelectorAll(`.admin-table .btn-view`).forEach(e=>{e.addEventListener(`click`,()=>Xe(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-dispatch`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Ke();Je(e.dataset.id,`dispatched`,{waWin:t})})}),document.querySelectorAll(`.admin-table .btn-deliver`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Ke();Je(e.dataset.id,`delivered`,{waWin:t})})}),document.querySelectorAll(`.admin-table .btn-cancel`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,n=j.find(e=>e.id===t);n?(R(`Cancel Order`,`
                        <div style="text-align:center;padding:1rem 0;">
                            <i class="fas fa-exclamation-triangle" style="font-size:2.5rem;color:#F59E0B;margin-bottom:0.8rem;"></i>
                            <h3 style="font-size:1.1rem;font-weight:700;margin-bottom:0.3rem;">Are you sure you want to cancel this order?</h3>
                            <p style="color:var(--gray-500);font-size:0.9rem;margin-bottom:1rem;">Order #${n.id} — ${n.customerName||`Customer`}</p>
                            <div style="display:flex;gap:0.8rem;justify-content:center;">
                                <button class="btn-secondary" id="cancelOrderNo" style="padding:0.5rem 1.5rem;">No, Keep Order</button>
                                <button class="btn-primary" id="cancelOrderYes" style="padding:0.5rem 1.5rem;background:#D32F2F;">Yes, Cancel Order</button>
                            </div>
                        </div>
                    `),document.getElementById(`cancelOrderNo`)?.addEventListener(`click`,z),document.getElementById(`cancelOrderYes`)?.addEventListener(`click`,async()=>{let e=Ke();z(),await Je(t,`cancelled`,{waWin:e})})):L(`Order not found`,`error`)})})}function Xe(e){let t=j.find(t=>t.id===e);if(!t){L(`Order not found`,`error`);return}let n=t.items||[],r=t.status||`pending`,i=n.map(e=>`
                <div style="display:flex;gap:0.8rem;padding:0.6rem 0;border-bottom:1px solid var(--gray-100);align-items:center;">
                    <img src="${e.image||`placeholder-product.svg`}" style="width:60px;height:60px;object-fit:contain;background:var(--gray-100);border-radius:6px;padding:4px;" onerror="this.src='placeholder-product.svg'" />
                    <div style="flex:1;min-width:0;">
                        <div style="font-weight:600;font-size:0.9rem;">${e.name||`Product`}</div>
                        <div style="font-size:0.75rem;color:var(--gray-500);">SKU: ${e.sku||`N/A`} · Qty: ${e.qty||1} · ₹${e.price||0} each</div>
                    </div>
                    <div style="font-weight:700;font-size:0.9rem;color:var(--primary-blue);white-space:nowrap;">₹${(e.price||0)*(e.qty||1)}</div>
                </div>
            `).join(``),a=`
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;">
                    <div style="background:var(--gray-50);border-radius:var(--radius-sm);padding:1rem;">
                        <h4 style="font-weight:700;font-size:0.9rem;margin-bottom:0.6rem;color:var(--dark-text);"><i class="fas fa-shopping-bag" style="color:var(--primary-blue);"></i> Order Information</h4>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Order ID:</strong> ${t.orderNo||t.id}</p>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Date:</strong> ${t.createdAt?new Date(t.createdAt.toDate?.()||t.createdAt).toLocaleString():`N/A`}</p>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Status:</strong> <span class="status-badge ${r}">${r.charAt(0).toUpperCase()+r.slice(1)}</span></p>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Total:</strong> ₹${t.total||0}</p>
                        ${t.discount?`<p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Discount:</strong> -₹${t.discount}</p>`:``}
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Delivery:</strong> ${typeof t.delivery==`number`?t.delivery===0?`To be confirmed`:`₹`+t.delivery:t.delivery||`To be confirmed`}</p>
                    </div>
                    <div style="background:var(--gray-50);border-radius:var(--radius-sm);padding:1rem;">
                        <h4 style="font-weight:700;font-size:0.9rem;margin-bottom:0.6rem;color:var(--dark-text);"><i class="fas fa-user" style="color:var(--primary-blue);"></i> Customer Details</h4>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Name:</strong> ${t.customerName||t.customer||`N/A`}</p>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Phone:</strong> ${t.phone||`N/A`}</p>
                        ${t.email?`<p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Email:</strong> ${t.email}</p>`:``}
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Address:</strong> ${t.address||`N/A`}</p>
                        ${t.area?`<p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Area:</strong> ${t.area}</p>`:``}
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>City:</strong> ${t.city||`N/A`}${t.state?`, `+t.state:``}</p>
                        <p style="font-size:0.85rem;margin-bottom:0.3rem;"><strong>Pincode:</strong> ${t.pincode||`N/A`}</p>
                    </div>
                </div>
                <div style="margin-top:1rem;">
                    <h4 style="font-weight:700;font-size:0.9rem;margin-bottom:0.6rem;color:var(--dark-text);"><i class="fas fa-box" style="color:var(--primary-blue);"></i> Products (${n.length})</h4>
                    ${i||`<p style="color:var(--gray-500);font-size:0.85rem;">No items</p>`}
                </div>
            `;R(`Order #${t.orderNo||t.id}`,a)}function Ze(){let e=I?M.filter(e=>{let t=I.toLowerCase();return e.name&&e.name.toLowerCase().includes(t)||e.email&&e.email.toLowerCase().includes(t)||e.phone&&e.phone.includes(t)||e.uid&&e.uid.includes(t)}):M;B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-users"></i> Users (${e.length})</span></div>
                    <div class="admin-search">
                        <input type="text" id="userSearchInput" placeholder="Search by name, email, phone or UID..." value="${I}" />
                        <button class="btn-primary" id="userSearchBtn"><i class="fas fa-search"></i> Search</button>
                        ${I?`<button class="btn-secondary" id="userClearSearchBtn"><i class="fas fa-times"></i> Clear</button>`:``}
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>User</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${e.length===0?`<tr><td colspan="7" style="text-align:center;color:var(--gray-500);padding:1.5rem;">${I?`No users match your search.`:`No users found.`}</td></tr>`:e.map(e=>`
                                    <tr>
                                        <td><strong>${e.name||`N/A`}</strong><br><span style="font-size:0.6rem;color:var(--gray-400);">${e.uid||e.id}</span></td>
                                        <td>${e.email||`N/A`}</td>
                                        <td>${e.phone||`N/A`}</td>
                                        <td><span class="status-badge ${e.role===`admin`?`admin`:`customer`}">${e.role||`customer`}</span></td>
                                        <td><span class="status-badge ${e.status===`active`?`active`:`inactive`}">${e.status||`active`}</span></td>
                                        <td>${e.createdAt?new Date(e.createdAt.toDate?.()||e.createdAt).toLocaleDateString():`N/A`}</td>
                                        <td>
                                            <button class="btn-sm btn-view" data-id="${e.uid||e.id}">View</button>
                                            <button class="btn-sm btn-toggle" data-id="${e.uid||e.id}">${e.status===`inactive`?`Activate`:`Deactivate`}</button>
                                            <button class="btn-sm btn-reset" data-id="${e.uid||e.id}" data-email="${e.email||``}">Reset Pwd</button>
                                        </td>
                                    </tr>
                                `).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.getElementById(`userSearchBtn`)?.addEventListener(`click`,function(){I=document.getElementById(`userSearchInput`).value.trim(),Ze()}),document.getElementById(`userSearchInput`)?.addEventListener(`keydown`,function(e){e.key===`Enter`&&(I=this.value.trim(),Ze())}),document.getElementById(`userClearSearchBtn`)?.addEventListener(`click`,function(){I=``,Ze()}),document.querySelectorAll(`.admin-table .btn-view`).forEach(e=>{e.addEventListener(`click`,()=>Qe(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-toggle`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=M.find(e=>(e.uid||e.id)===t);if(r)try{let e=r.status===`inactive`?`active`:`inactive`;await n(a(p,`users`,t),{status:e,updatedAt:f.now()}),L(`User ${e===`active`?`activated`:`deactivated`}`,`success`)}catch{L(`Error updating user`,`error`)}})}),document.querySelectorAll(`.admin-table .btn-reset`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.email;if(!t)L(`User has no email address`,`error`);else if(confirm(`Send password reset email to ${t}?`))try{await y(l,t),L(`Password reset email sent to ${t}`,`success`)}catch{L(`Failed to send password reset email.`,`error`)}})})}function Qe(e){let t=M.find(t=>(t.uid||t.id)===e);if(!t){L(`User not found`,`error`);return}let n=j.filter(n=>n.customerId===e||n.customerId===t.uid),r=n.length,i=n.reduce((e,t)=>e+(t.total||0),0),a=n.filter(e=>e.status===`pending`).length,o=n.length===0?`<p style="color:var(--gray-500);">No orders</p>`:n.map(e=>`<div class="order-item-modal"><span>#${e.id}</span><span>₹${e.total||0}</span><span class="status-badge ${e.status||`pending`}">${(e.status||`pending`).charAt(0).toUpperCase()+(e.status||`pending`).slice(1)}</span></div>`).join(``),s=`
                <div class="user-detail-grid">
                    <div class="detail-item"><strong>Name:</strong> ${t.name||`N/A`}</div>
                    <div class="detail-item"><strong>Email:</strong> ${t.email||`N/A`}</div>
                    <div class="detail-item"><strong>Phone:</strong> ${t.phone||`N/A`}</div>
                    <div class="detail-item"><strong>Role:</strong> <span class="status-badge ${t.role===`admin`?`admin`:`customer`}">${t.role||`customer`}</span></div>
                    <div class="detail-item"><strong>Status:</strong> <span class="status-badge ${t.status===`active`?`active`:`inactive`}">${t.status||`active`}</span></div>
                    <div class="detail-item"><strong>Joined:</strong> ${t.createdAt?new Date(t.createdAt.toDate?.()||t.createdAt).toLocaleDateString():`N/A`}</div>
                    <div class="detail-item" style="grid-column:1/-1;"><strong>UID:</strong> <span style="font-size:0.7rem;color:var(--gray-500);word-break:break-all;">${t.uid||t.id}</span></div>
                </div>
                <div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--gray-200);">
                    <h4 style="font-weight:600;margin-bottom:0.3rem;">Order Summary</h4>
                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.5rem;margin-bottom:0.8rem;">
                        <div style="background:var(--gray-50);padding:0.5rem;border-radius:var(--radius-sm);text-align:center;"><div style="font-size:1.2rem;font-weight:700;color:var(--primary-blue);">${r}</div><div style="font-size:0.7rem;color:var(--gray-500);">Total Orders</div></div>
                        <div style="background:var(--gray-50);padding:0.5rem;border-radius:var(--radius-sm);text-align:center;"><div style="font-size:1.2rem;font-weight:700;color:#F59E0B;">${a}</div><div style="font-size:0.7rem;color:var(--gray-500);">Pending</div></div>
                        <div style="background:var(--gray-50);padding:0.5rem;border-radius:var(--radius-sm);text-align:center;"><div style="font-size:1.2rem;font-weight:700;color:var(--accent);">₹${i}</div><div style="font-size:0.7rem;color:var(--gray-500);">Total Spent</div></div>
                    </div>
                    <h4 style="font-weight:600;margin-bottom:0.3rem;">Order History</h4>
                    <div class="orders-list-in-modal">${o}</div>
                </div>
            `;R(`User: ${t.name||`N/A`}`,s)}function $e(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-star"></i> Reviews (${P.length})</span></div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Product</th><th>User</th><th>Rating</th><th>Review</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${P.length===0?`<tr><td colspan="7" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No reviews found.</td></tr>`:P.map(e=>`
                                    <tr>
                                        <td style="font-size:0.8rem;">${e.productName||`N/A`}</td>
                                        <td style="font-size:0.8rem;">${e.userName||`User`}<br><span style="font-size:0.65rem;color:var(--gray-400);">${e.userEmail||``}</span></td>
                                        <td style="color:#F59E0B;font-size:0.9rem;white-space:nowrap;">${`★`.repeat(e.rating||0)}${`☆`.repeat(5-(e.rating||0))}</td>
                                        <td style="max-width:200px;font-size:0.75rem;">${(e.text||``).substring(0,80)}${(e.text||``).length>80?`...`:``}</td>
                                        <td style="font-size:0.75rem;">${e.createdAt?new Date(e.createdAt.toDate?.()||e.createdAt).toLocaleDateString():`N/A`}</td>
                                        <td><span class="status-badge ${e.status===`approved`?`active`:e.status===`rejected`?`inactive`:`pending`}">${e.status||`pending`}</span></td>
                                        <td style="white-space:nowrap;">
                                            ${e.status===`approved`?``:`<button class="btn-sm btn-view" data-id="${e.id}" data-action="approve" style="background:#D1FAE5;color:#065F46;">Approve</button>`}
                                            ${e.status===`rejected`?``:`<button class="btn-sm btn-edit" data-id="${e.id}" data-action="reject" style="background:#FEF3C7;color:#92400E;">Reject</button>`}
                                            <button class="btn-sm btn-delete" data-id="${e.id}" data-action="delete">Delete</button>
                                        </td>
                                    </tr>
                                `).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.querySelectorAll(`.admin-table button[data-action]`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=e.dataset.action;try{r===`approve`?(await n(a(p,`reviews`,t),{status:`approved`,updatedAt:f.now()}),L(`Review approved`,`success`)):r===`reject`?(await n(a(p,`reviews`,t),{status:`rejected`,updatedAt:f.now()}),L(`Review rejected`,`success`)):r===`delete`&&confirm(`Delete this review?`)&&(await h(a(p,`reviews`,t)),L(`Review deleted`,`success`))}catch(e){console.error(e),L(`Error updating review`,`error`)}})})}function et(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-bullhorn"></i> Announcements (${F.length})</span>
                        <button class="btn-primary" id="addAnnouncementBtn" style="padding:0.3rem 1rem;font-size:0.85rem;"><i class="fas fa-plus"></i> Add Announcement</button>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="admin-table">
                            <thead><tr><th>Title</th><th>Message</th><th>Color</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${F.length===0?`<tr><td colspan="5" style="text-align:center;color:var(--gray-500);padding:1.5rem;">No announcements found.</td></tr>`:F.map(e=>`
                                    <tr>
                                        <td><strong>${e.title||`N/A`}</strong></td>
                                        <td style="max-width:300px;font-size:0.8rem;">${(e.message||``).substring(0,100)}${(e.message||``).length>100?`...`:``}</td>
                                        <td><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${e.color===`orange`?`#FF7A00`:e.color===`green`?`#2ECC71`:`#1A8CFF`};"></span> ${e.color||`blue`}</td>
                                        <td><span class="status-badge ${e.isActive===!1?`inactive`:`active`}">${e.isActive===!1?`Inactive`:`Active`}</span></td>
                                        <td>
                                            <button class="btn-sm btn-edit" data-id="${e.id}">Edit</button>
                                            <button class="btn-sm btn-toggle" data-id="${e.id}">${e.isActive===!1?`Activate`:`Deactivate`}</button>
                                            <button class="btn-sm btn-delete" data-id="${e.id}">Delete</button>
                                        </td>
                                    </tr>
                                `).join(``)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `),document.getElementById(`addAnnouncementBtn`)?.addEventListener(`click`,()=>tt()),document.querySelectorAll(`.admin-table .btn-edit`).forEach(e=>{e.addEventListener(`click`,()=>tt(e.dataset.id))}),document.querySelectorAll(`.admin-table .btn-toggle`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id,r=F.find(e=>e.id===t);if(r)try{await n(a(p,`announcements`,t),{isActive:r.isActive===!1,updatedAt:f.now()}),L(`Announcement ${r.isActive===!1?`activated`:`deactivated`}`,`success`)}catch{L(`Error updating announcement`,`error`)}})}),document.querySelectorAll(`.admin-table .btn-delete`).forEach(e=>{e.addEventListener(`click`,async()=>{let t=e.dataset.id;if(confirm(`Delete this announcement?`))try{await h(a(p,`announcements`,t)),L(`Announcement deleted`,`success`)}catch{L(`Error deleting announcement`,`error`)}})})}function tt(e=null){let t=e?F.find(t=>t.id===e):null,r=`
                <form id="announcementForm" class="admin-form">
                    <div class="form-group full"><label for="aTitle">Title *</label><input type="text" id="aTitle" value="${t?.title||``}" required /></div>
                    <div class="form-group full"><label for="aMessage">Message *</label><textarea id="aMessage" rows="4" required>${t?.message||``}</textarea></div>
                    <div class="form-group"><label for="aColor">Banner Color</label>
                        <select id="aColor">
                            <option value="blue" ${t?.color===`blue`||!t?.color?`selected`:``}>Blue (Default)</option>
                            <option value="orange" ${t?.color===`orange`?`selected`:``}>Orange</option>
                            <option value="green" ${t?.color===`green`?`selected`:``}>Green</option>
                        </select>
                    </div>
                    <div class="form-group"><label for="aStatus">Status</label>
                        <select id="aStatus"><option value="active" ${t?.isActive===!1?``:`selected`}>Active</option><option value="inactive" ${t?.isActive===!1?`selected`:``}>Inactive</option></select>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary">${e?`Update`:`Create`} Announcement</button>
                        <button type="button" class="btn-secondary" onclick="document.getElementById('adminModal').classList.remove('active');document.body.style.overflow='';">Cancel</button>
                    </div>
                </form>
            `;R(`${e?`Edit`:`Add`} Announcement`,r),document.getElementById(`announcementForm`)?.addEventListener(`submit`,async function(t){t.preventDefault();let r=document.getElementById(`aTitle`).value.trim(),o=document.getElementById(`aMessage`).value.trim(),s=document.getElementById(`aColor`).value,c=document.getElementById(`aStatus`).value===`active`;if(!r||!o){L(`Title and message are required`,`error`);return}let l={title:r,message:o,color:s,isActive:c,updatedAt:f.now()};try{e?(await n(a(p,`announcements`,e),l),L(`Announcement updated!`,`success`)):(l.createdAt=f.now(),await m(i(p,`announcements`),l),L(`Announcement created!`,`success`)),z()}catch{L(`Error saving announcement`,`error`)}})}function nt(){let e=new Date,t=[];for(let n=0;n<12;n++){let r=new Date(e.getFullYear(),e.getMonth()-n,1),i=`${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,`0`)}`,a=r.toLocaleString(`default`,{month:`long`,year:`numeric`});t.push(`<option value="${i}" ${n===0?`selected`:``}>${a}</option>`)}B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-chart-line"></i> Monthly Reports</span></div>
                    <div style="display:flex;gap:0.8rem;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;">
                        <label style="font-weight:600;font-size:0.85rem;">Select Month:</label>
                        <select id="reportMonth" style="padding:0.4rem 0.8rem;border:2px solid var(--gray-200);border-radius:var(--radius-full);font-family:inherit;font-size:0.85rem;">
                            ${t.join(``)}
                        </select>
                        <button class="btn-primary" id="generateReportBtn" style="padding:0.4rem 1.2rem;font-size:0.85rem;"><i class="fas fa-sync"></i> Generate Report</button>
                        <button class="btn-secondary" id="printReportBtn" style="padding:0.4rem 1.2rem;font-size:0.85rem;"><i class="fas fa-print"></i> Print</button>
                    </div>
                    <div id="reportOutput">
                        <p style="color:var(--gray-500);text-align:center;padding:2rem;">Select a month and click Generate Report to view statistics.</p>
                    </div>
                </div>
            `),document.getElementById(`generateReportBtn`)?.addEventListener(`click`,()=>{rt(document.getElementById(`reportMonth`).value)}),document.getElementById(`printReportBtn`)?.addEventListener(`click`,()=>{window.print()})}function rt(e){let[t,n]=e.split(`-`).map(Number),r=new Date(t,n-1,1),i=new Date(t,n,0,23,59,59),a=j.filter(e=>{let t=e.createdAt?.toDate?.()||(e.createdAt?new Date(e.createdAt):null);return t?t>=r&&t<=i:!1}),o=a.filter(e=>e.status===`delivered`),s=a.filter(e=>e.status===`dispatched`),c=a.filter(e=>e.status===`pending`),l=a.filter(e=>e.status===`cancelled`),u=o.reduce((e,t)=>e+(t.total||0),0),d=o.reduce((e,t)=>e+(t.items?.reduce((e,t)=>e+(t.qty||1),0)||0),0),f=M.filter(e=>{let t=e.createdAt?.toDate?.()||(e.createdAt?new Date(e.createdAt):null);return t?t>=r&&t<=i:!1}),p=r.toLocaleString(`default`,{month:`long`,year:`numeric`}),m={};o.forEach(e=>{(e.items||[]).forEach(e=>{let t=e.name||`Unknown`;m[t]||(m[t]={qty:0,revenue:0}),m[t].qty+=e.qty||1,m[t].revenue+=(e.price||0)*(e.qty||1)})});let h=Object.entries(m).sort((e,t)=>t[1].qty-e[1].qty).slice(0,5),g=`
                <div id="reportContent" style="background:var(--white);padding:2rem;border-radius:var(--radius);border:1px solid var(--gray-200);">
                    <div style="text-align:center;margin-bottom:2rem;border-bottom:2px solid var(--primary-blue);padding-bottom:1rem;">
                        <h2 style="font-size:1.6rem;font-weight:800;color:var(--dark-text);">Sweet &amp; Sour</h2>
                        <p style="color:var(--gray-500);font-size:0.9rem;">Monthly Business Report</p>
                        <h3 style="font-size:1.2rem;font-weight:700;color:var(--primary-blue);margin-top:0.5rem;">${p}</h3>
                    </div>

                    <h4 style="font-weight:700;margin-bottom:0.8rem;color:var(--dark-text);border-left:4px solid var(--primary-blue);padding-left:0.6rem;">Sales Overview</h4>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1.5rem;">
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--primary-blue);">₹${u.toLocaleString()}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Total Revenue</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--primary-blue);">${a.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Total Orders</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--accent);">${o.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Delivered</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:#1E40AF;">${s.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Dispatched</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:#F59E0B;">${c.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Pending</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:#D32F2F;">${l.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Cancelled</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--primary-blue);">${d}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Items Sold</div>
                        </div>
                    </div>

                    <h4 style="font-weight:700;margin-bottom:0.8rem;color:var(--dark-text);border-left:4px solid var(--primary-blue);padding-left:0.6rem;">Users</h4>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1.5rem;">
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--primary-blue);">${f.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">New Users</div>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);text-align:center;">
                            <div style="font-size:1.8rem;font-weight:800;color:var(--primary-blue);">${M.length}</div>
                            <div style="font-size:0.75rem;color:var(--gray-500);">Total Registered Users</div>
                        </div>
                    </div>

                    <h4 style="font-weight:700;margin-bottom:0.8rem;color:var(--dark-text);border-left:4px solid var(--primary-blue);padding-left:0.6rem;">Top Selling Products</h4>
                    ${h.length===0?`<p style="color:var(--gray-500);font-size:0.85rem;margin-bottom:1.5rem;">No product sales data available for this month.</p>`:`
                    <table style="width:100%;border-collapse:collapse;font-size:0.85rem;margin-bottom:1.5rem;">
                        <thead>
                            <tr style="background:var(--gray-50);">
                                <th style="text-align:left;padding:0.5rem;border-bottom:1px solid var(--gray-200);font-weight:600;">Product</th>
                                <th style="text-align:right;padding:0.5rem;border-bottom:1px solid var(--gray-200);font-weight:600;">Qty Sold</th>
                                <th style="text-align:right;padding:0.5rem;border-bottom:1px solid var(--gray-200);font-weight:600;">Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${h.map(([e,t])=>`
                                <tr>
                                    <td style="padding:0.5rem;border-bottom:1px solid var(--gray-100);">${e}</td>
                                    <td style="padding:0.5rem;border-bottom:1px solid var(--gray-100);text-align:right;">${t.qty}</td>
                                    <td style="padding:0.5rem;border-bottom:1px solid var(--gray-100);text-align:right;">₹${t.revenue.toLocaleString()}</td>
                                </tr>
                            `).join(``)}
                        </tbody>
                    </table>
                    `}

                    <div style="text-align:center;margin-top:2rem;padding-top:1rem;border-top:1px solid var(--gray-200);color:var(--gray-400);font-size:0.75rem;">
                        Report generated on ${new Date().toLocaleString()} · Sweet &amp; Sour
                    </div>
                </div>
            `;document.getElementById(`reportOutput`).innerHTML=g}function it(){B(`
                <div class="admin-panel">
                    <div class="panel-title"><span><i class="fas fa-cog"></i> Settings</span></div>
                    <div style="display:grid;gap:1rem;max-width:600px;">
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);border:1px solid var(--gray-200);">
                            <h4 style="font-weight:700;margin-bottom:0.3rem;">Admin Information</h4>
                            <p style="font-size:0.85rem;color:var(--gray-500);">Name: ${D?.name||`N/A`}</p>
                            <p style="font-size:0.85rem;color:var(--gray-500);">Email: ${me?.email||`N/A`}</p>
                            <p style="font-size:0.85rem;color:var(--gray-500);">Role: ${D?.role||`N/A`}</p>
                        </div>
                        <div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);border:1px solid var(--gray-200);">
                            <h4 style="font-weight:700;margin-bottom:0.3rem;">Logout</h4>
                            <p style="font-size:0.85rem;color:var(--gray-500);margin-bottom:0.5rem;">Sign out from the admin account.</p>
                            <button class="btn-primary" id="adminLogoutBtn" style="padding:0.4rem 1.5rem;font-size:0.85rem;"><i class="fas fa-sign-out-alt"></i> Logout</button>
                        </div>
                    </div>
                </div>
            `),document.getElementById(`adminLogoutBtn`)?.addEventListener(`click`,async()=>{try{vt(),await v(l),L(`Logged out successfully`,`success`),setTimeout(()=>{window.location.href=`login.html`},600)}catch{L(`Error logging out`,`error`)}})}var at=[],ot=null,st=``,ct=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function lt(e,t){let n=t.map(e=>e.map(e=>`"`+String(e??``).replace(/"/g,`""`)+`"`).join(`,`)).join(`
`),r=document.createElement(`a`);r.href=URL.createObjectURL(new Blob([`﻿`+n],{type:`text/csv;charset=utf-8;`})),r.download=e+`-`+new Date().toISOString().slice(0,10)+`.csv`,document.body.appendChild(r),r.click(),r.remove(),L(`Export downloaded`,`success`)}var ut=e=>{try{return(e?.toDate?e.toDate():new Date(e)).toLocaleString(`en-IN`)}catch{return``}};function dt(){let e=st.toLowerCase(),t=k.filter(t=>!e||(t.name||``).toLowerCase().includes(e)||(t.sku||``).toLowerCase().includes(e)),r=k.filter(e=>e.inStock===!1).length;B(`
              <div class="admin-panel">
                <div class="panel-title"><span><i class="fas fa-warehouse"></i> Inventory</span>
                  <input id="invSearch" placeholder="Search product / SKU" value="${ct(st)}" style="padding:.4rem .8rem;border:1px solid var(--gray-200);border-radius:8px;font-size:.85rem;"></div>
                <p style="font-size:.85rem;color:var(--gray-500);margin-bottom:.6rem;">Total: <b>${k.length}</b> · In stock: <b style="color:#2e7d32">${k.length-r}</b> · Out of stock: <b style="color:#D32F2F">${r}</b></p>
                <div style="overflow-x:auto;"><table class="admin-table"><thead><tr><th>Product</th><th>SKU</th><th>Status</th><th>Action</th></tr></thead><tbody>
                ${t.length?t.map(e=>`<tr><td><strong>${ct(e.name)}</strong></td><td>${ct(e.sku||`-`)}</td>
                  <td>${e.inStock===!1?`<span style="color:#D32F2F;font-weight:600">Out of stock</span>`:`<span style="color:#2e7d32;font-weight:600">In stock</span>`}</td>
                  <td><button class="btn-primary inv-toggle" data-id="${e.id}" data-in="${+(e.inStock===!1)}" style="padding:.25rem .8rem;font-size:.8rem;">${e.inStock===!1?`Mark In stock`:`Mark Out of stock`}</button></td></tr>`).join(``):`<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--gray-500)">No products found.</td></tr>`}
                </tbody></table></div></div>`),document.getElementById(`invSearch`)?.addEventListener(`input`,e=>{st=e.target.value,dt();let t=document.getElementById(`invSearch`);t.focus(),t.setSelectionRange(t.value.length,t.value.length)}),document.querySelectorAll(`.inv-toggle`).forEach(e=>e.addEventListener(`click`,async()=>{try{await n(a(p,`products`,e.dataset.id),{inStock:e.dataset.in===`1`,updatedAt:f.now()});let t=k.find(t=>t.id===e.dataset.id);t&&(t.inStock=e.dataset.in===`1`),L(`Stock updated`,`success`),dt()}catch{L(`Could not update stock`,`error`)}}))}function ft(){ot||=r(i(p,`coupons`),e=>{at=e.docs.map(e=>({id:e.id,...e.data()})),O===`coupons`&&ft()},()=>{}),B(`
              <div class="admin-panel">
                <div class="panel-title"><span><i class="fas fa-ticket-alt"></i> Coupons (${at.length})</span>
                  <button class="btn-primary" id="addCouponBtn" style="padding:.3rem 1rem;font-size:.85rem;"><i class="fas fa-plus"></i> Add Coupon</button></div>
                <div style="overflow-x:auto;"><table class="admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Min order</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                ${at.length?at.map(e=>`<tr><td><strong>${ct(e.code)}</strong></td><td>${e.type===`percent`?ct(e.value)+`%`:`₹`+ct(e.value)}</td><td>₹${ct(e.minOrder||0)}</td>
                  <td>${e.isActive?`Active`:`Disabled`}</td>
                  <td><button class="btn-primary cp-toggle" data-id="${e.id}" data-on="${+!e.isActive}" style="padding:.2rem .7rem;font-size:.78rem;">${e.isActive?`Disable`:`Enable`}</button>
                      <button class="btn-primary cp-del" data-id="${e.id}" style="padding:.2rem .7rem;font-size:.78rem;background:#D32F2F;">Delete</button></td></tr>`).join(``):`<tr><td colspan="5" style="text-align:center;padding:1.5rem;color:var(--gray-500)">No coupons yet.</td></tr>`}
                </tbody></table></div></div>`),document.getElementById(`addCouponBtn`)?.addEventListener(`click`,()=>{R(`Add Coupon`,`<div class="form-group"><label>Code</label><input id="cpCode" placeholder="WELCOME10" style="text-transform:uppercase"></div>
                  <div class="form-group"><label>Type</label><select id="cpType"><option value="percent">Percent (%)</option><option value="flat">Flat (₹)</option></select></div>
                  <div class="form-group"><label>Value</label><input id="cpValue" type="number" min="1"></div>
                  <div class="form-group"><label>Minimum order (₹)</label><input id="cpMin" type="number" min="0" value="0"></div>
                  <button class="btn-primary" id="cpSave" style="width:100%;margin-top:.6rem;">Save Coupon</button>`),document.getElementById(`cpSave`).addEventListener(`click`,async()=>{let e=document.getElementById(`cpCode`).value.trim().toUpperCase(),t=Number(document.getElementById(`cpValue`).value);if(!e||!(t>0))L(`Enter code and a valid value`,`error`);else try{await m(i(p,`coupons`),{code:e,type:document.getElementById(`cpType`).value,value:t,minOrder:Number(document.getElementById(`cpMin`).value)||0,isActive:!0,createdAt:f.now()}),z(),L(`Coupon added`,`success`)}catch{L(`Could not save coupon`,`error`)}})}),document.querySelectorAll(`.cp-toggle`).forEach(e=>e.addEventListener(`click`,async()=>{try{await n(a(p,`coupons`,e.dataset.id),{isActive:e.dataset.on===`1`}),L(`Coupon updated`,`success`)}catch{L(`Update failed`,`error`)}})),document.querySelectorAll(`.cp-del`).forEach(e=>e.addEventListener(`click`,async()=>{if(confirm(`Delete this coupon?`))try{await h(a(p,`coupons`,e.dataset.id)),L(`Coupon deleted`,`success`)}catch{L(`Delete failed`,`error`)}}))}function pt(){let e=(e,t,n,r)=>`<div style="background:var(--gray-50);padding:1rem;border-radius:var(--radius-sm);border:1px solid var(--gray-200);"><h4 style="font-weight:700;margin-bottom:.3rem;"><i class="fas ${t}"></i> ${n}</h4><p style="font-size:.85rem;color:var(--gray-500);margin-bottom:.5rem;">${r}</p><button class="btn-primary" id="${e}" style="padding:.4rem 1.2rem;font-size:.85rem;"><i class="fas fa-download"></i> Download CSV</button></div>`;B(`<div class="admin-panel"><div class="panel-title"><span><i class="fas fa-file-csv"></i> Export Data</span></div>
              <div style="display:grid;gap:1rem;max-width:600px;">
              ${e(`exOrders`,`fa-shopping-bag`,`Orders (`+j.length+`)`,`Order ID, customer, phone, total, status, date.`)}
              ${e(`exUsers`,`fa-users`,`Customers (`+M.length+`)`,`Name, email, phone, role, status.`)}
              ${e(`exProducts`,`fa-box`,`Products (`+k.length+`)`,`Name, SKU, price, stock status.`)}</div></div>`),document.getElementById(`exOrders`)?.addEventListener(`click`,()=>lt(`orders`,[[`Order ID`,`Customer`,`Phone`,`Total`,`Status`,`Date`]].concat(j.map(e=>[e.orderId||e.id,e.customerName||e.name||``,e.customerPhone||e.phone||``,e.total,e.status,ut(e.createdAt)])))),document.getElementById(`exUsers`)?.addEventListener(`click`,()=>lt(`customers`,[[`Name`,`Email`,`Phone`,`Role`,`Status`]].concat(M.map(e=>[e.name,e.email,e.phone,e.role,e.status])))),document.getElementById(`exProducts`)?.addEventListener(`click`,()=>lt(`products`,[[`Name`,`SKU`,`Price`,`In stock`]].concat(k.map(e=>[e.name,e.sku,e.price,e.inStock===!1?`No`:`Yes`]))))}function mt(e){switch(O=e,e){case`dashboard`:V();break;case`products`:Ne();break;case`categories`:Re();break;case`banners`:Be();break;case`orders`:Ye();break;case`users`:Ze();break;case`reviews`:$e();break;case`announcements`:et();break;case`inventory`:dt();break;case`coupons`:ft();break;case`export`:pt();break;case`reports`:nt();break;case`settings`:it();break;case`editor`:case`appearance`:window.__adminExt?window.__adminExt.render(e):L(`Editor is still loading, please try again`,`warning`);break;default:V()}}function ht(){document.querySelectorAll(`.admin-nav a[data-tab]`).forEach(e=>{e.addEventListener(`click`,function(e){e.preventDefault(),mt(this.dataset.tab)})})}function gt(e,t,n){t.code===`permission-denied`?console.warn(`🔒 ${e}: permission denied — check admin session + rules`):t.code===`failed-precondition`?console.warn(`⚠️ ${e}: index missing — deploy firestore.indexes.json`):t.code===`unavailable`?console.warn(`⚠️ ${e}: network unavailable`):console.warn(`⚠️ ${e} listener error:`,t.message),n&&n(),O===e.toLowerCase()?mt(O):O===`dashboard`&&V()}function _t(){if(!Ce){if(!he)console.warn(`🔒 Admin listeners NOT started — admin not authorized`);else{Ce=!0,console.log(`✅ Admin verified — starting listeners`),ge&&=(ge(),null);try{let e=_(i(p,`products`));ge=r(e,e=>{k=[],e.forEach(e=>{let t=e.data();k.push({id:e.id,...t,sku:t.sku||t.SKU||t.productSku||t.productSKU||``})}),O===`products`&&Ne(),O===`dashboard`&&V()},e=>gt(`Products`,e,()=>{k=[]}))}catch(e){console.warn(`Products listener setup error:`,e.message)}_e&&=(_e(),null);try{let e=_(i(p,`categories`));_e=r(e,e=>{A=[],e.forEach(e=>A.push({id:e.id,...e.data()})),A.sort((e,t)=>(e.sortOrder||0)-(t.sortOrder||0)),O===`categories`&&Re(),O===`dashboard`&&V()},e=>gt(`Categories`,e,()=>{A=[]}))}catch(e){console.warn(`Categories listener setup error:`,e.message)}be&&=(be(),null);try{let e=_(i(p,`banners`));be=r(e,e=>{N=[],e.forEach(e=>N.push({id:e.id,...e.data()})),N.sort((e,t)=>(e.sortOrder||0)-(t.sortOrder||0)),O===`banners`&&Be(),O===`dashboard`&&V()},e=>gt(`Banners`,e,()=>{N=[]}))}catch(e){console.warn(`Banners listener setup error:`,e.message)}ve&&=(ve(),null);try{let e=_(i(p,`orders`));ve=r(e,e=>{j=[],e.forEach(e=>{let t=e.data();j.push({...t,orderNo:t.orderNo||t.id||e.id,id:e.id})}),j.sort((e,t)=>{let n=e.createdAt?.toDate?.()||e.createdAt||0,r=t.createdAt?.toDate?.()||t.createdAt||0;return new Date(r)-new Date(n)}),O===`orders`&&Ye(),O===`dashboard`&&V()},e=>gt(`Orders`,e,()=>{j=[]}))}catch(e){console.warn(`Orders listener setup error:`,e.message)}ye&&=(ye(),null);try{let e=_(i(p,`users`));ye=r(e,e=>{if(M=[],e.forEach(e=>{let t=e.data();M.push({id:e.id,uid:e.id,...t})}),M.sort((e,t)=>{let n=e.createdAt?.toDate?.()||e.createdAt||0,r=t.createdAt?.toDate?.()||t.createdAt||0;return new Date(r)-new Date(n)}),O===`users`&&Ze(),O===`dashboard`&&V(),me){let e=M.find(e=>e.id===me.uid);e&&(D=e,Ee())}},e=>gt(`Users`,e,()=>{M=[]}))}catch(e){console.warn(`Users listener setup error:`,e.message)}xe&&=(xe(),null);try{let e=_(i(p,`reviews`));xe=r(e,e=>{P=[],e.forEach(e=>P.push({id:e.id,...e.data()})),P.sort((e,t)=>{let n=e.createdAt?.toDate?.()||e.createdAt||0,r=t.createdAt?.toDate?.()||t.createdAt||0;return new Date(r)-new Date(n)}),O===`reviews`&&$e(),O===`dashboard`&&V()},e=>gt(`Reviews`,e,()=>{P=[]}))}catch(e){console.warn(`Reviews listener setup error:`,e.message)}Se&&=(Se(),null);try{let e=_(i(p,`announcements`));Se=r(e,e=>{F=[],e.forEach(e=>F.push({id:e.id,...e.data()})),O===`announcements`&&et(),O===`dashboard`&&V()},e=>gt(`Announcements`,e,()=>{F=[]}))}catch(e){console.warn(`Announcements listener setup error:`,e.message)}}}}function vt(){Ce=!1,ge&&=(ge(),null),_e&&=(_e(),null),be&&=(be(),null),ve&&=(ve(),null),ye&&=(ye(),null),xe&&=(xe(),null),Se&&=(Se(),null)}s(l,async e=>{if(me=e,!e)vt(),he=!1,Ee(),je();else try{let t=a(p,`users`,e.uid),n=await g(t);n.exists()?(D=n.data(),D.emailVerified=e.emailVerified||!1,Ee(),D.role===`admin`&&D.status===`active`?(he=!0,console.log(`✅ Admin authorized — starting listeners`),_t(),V()):(he=!1,vt(),Me())):(D={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`,emailVerified:e.emailVerified||!1},he=!1,Ee(),vt(),Me())}catch(t){t.code===`permission-denied`?console.warn(`🔒 Admin check: user doc read denied`):console.warn(`⚠️ Admin check error:`,t.message),D={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`},he=!1,Ee(),vt(),Me()}});var yt=document.getElementById(`menuToggle`),bt=document.getElementById(`sidebarDrawer`),xt=document.getElementById(`sidebarOverlay`),St=document.getElementById(`sidebarClose`);yt?.addEventListener(`click`,()=>{bt.classList.add(`open`),xt.classList.add(`open`),document.body.style.overflow=`hidden`}),St?.addEventListener(`click`,()=>{bt.classList.remove(`open`),xt.classList.remove(`open`),document.body.style.overflow=``}),xt?.addEventListener(`click`,()=>{bt.classList.remove(`open`),xt.classList.remove(`open`),document.body.style.overflow=``}),window.addEventListener(`beforeunload`,vt),window.__adminApi={db:p,auth:l,Timestamp:f,get products(){return k},get categories(){return A},get orders(){return j},get users(){return M},get banners(){return N},get reviews(){return P},get tab(){return O},renderLayout:B,showToast:L,isAdmin:De,openModal:R,closeModal:z,uploadImageToImgBB:t,validateImageFile:d,rerender:()=>mt(O),switchTab:mt},window.dispatchEvent(new Event(`admin-api-ready`));var G=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),K=window.__adminApi||null;window.addEventListener(`admin-api-ready`,()=>{K=window.__adminApi});var Ct=(e,t=`success`)=>K&&K.showToast(e,t),wt=document.createElement(`style`);wt.textContent=`
.ed-bar{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin-bottom:.9rem;position:sticky;top:0;z-index:20;background:var(--white,#fff);padding:.6rem;border:1px solid var(--gray-200);border-radius:12px}
.ed-bar .sp{flex:1}.ed-dirty{font-size:.75rem;color:#b45309;background:#fef3c7;border-radius:20px;padding:.15rem .6rem}.ed-clean{font-size:.75rem;color:#065f46;background:#d1fae5;border-radius:20px;padding:.15rem .6rem}
.ed-btn{border:1px solid var(--gray-300);background:#fff;border-radius:10px;padding:.45rem .9rem;font:500 .8rem Poppins,sans-serif;cursor:pointer}.ed-btn.pri{background:var(--primary-blue);color:#fff;border-color:transparent}.ed-btn:disabled{opacity:.6;cursor:default}
.ed-btn.loading::after{content:"";display:inline-block;width:12px;height:12px;margin-left:.45rem;border:2px solid rgba(128,128,128,.5);border-top-color:currentColor;border-radius:50%;animation:edSpin .7s linear infinite;vertical-align:-2px}@keyframes edSpin{to{transform:rotate(360deg)}}
.ed-grid{display:grid;grid-template-columns:minmax(300px,380px) 1fr;gap:1rem;align-items:start}@media(max-width:1000px){.ed-grid{grid-template-columns:1fr}}
.ed-panel{border:1px solid var(--gray-200);border-radius:12px;background:#fff;margin-bottom:.7rem;overflow:hidden}
.ed-panel>summary{padding:.7rem .9rem;font-weight:600;font-size:.88rem;cursor:pointer;list-style:none;display:flex;justify-content:space-between}.ed-panel>summary::-webkit-details-marker{display:none}
.ed-body{padding:.2rem .9rem .9rem;display:grid;gap:.6rem}
.ed-f{display:grid;gap:.2rem;font-size:.75rem;color:var(--gray-600)}.ed-f input[type=text],.ed-f input[type=number],.ed-f select{width:100%;padding:.45rem .55rem;border:1px solid var(--gray-300);border-radius:8px;font:400 .82rem Poppins,sans-serif}.ed-f input[type=color]{width:100%;height:34px;padding:2px;border:1px solid var(--gray-300);border-radius:8px}.ed-f input[type=range]{width:100%}
.ed-row2{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.ed-sec{display:flex;gap:.4rem;align-items:center;border:1px solid var(--gray-200);border-radius:10px;padding:.45rem .55rem;background:#fafafa;cursor:grab}.ed-sec.drag{opacity:.4}.ed-sec.over{outline:2px dashed var(--gray-400)}
.ed-sec .h{font-size:.82rem;font-weight:500;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ed-sec button{border:0;background:none;cursor:pointer;padding:.25rem .4rem;font-size:.85rem}
.ed-secset{border:1px solid var(--gray-200);border-radius:10px;padding:.6rem;display:none;gap:.5rem}.ed-secset.open{display:grid}
.ed-preview{position:sticky;top:64px;border:1px solid var(--gray-200);border-radius:12px;background:#f3f4f6;padding:.6rem}
.ed-devs{display:flex;gap:.4rem;margin-bottom:.5rem}.ed-devs .on{background:#111;color:#fff}
.ed-frame-wrap{display:flex;justify-content:center;overflow:auto}.ed-frame-wrap iframe{border:1px solid var(--gray-300);border-radius:10px;background:#fff;height:calc(100vh - 190px);min-height:520px;width:100%;max-width:100%}.ed-frame-wrap.mobile iframe{width:390px}
.th-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:.8rem}.ed-devs .on{background:#111;color:#fff}.th-card{border:2px solid var(--gray-200);border-radius:14px;padding:.8rem;background:#fff}.th-card.sel{border-color:#111}.th-mini{border-radius:10px;overflow:hidden;border:1px solid var(--gray-200);margin-bottom:.6rem}.th-mini .nv{height:22px;display:flex;align-items:center;justify-content:center;font-size:.62rem;font-weight:600}.th-mini .bd{padding:8px;display:grid;gap:6px}.th-mini .pc{border:1px solid #e5e7eb;border-radius:6px;padding:6px;background:#fff;font-size:.6rem}.th-mini .ab{margin-top:4px;border-radius:5px;color:#fff;text-align:center;padding:3px 0;font-size:.6rem}.th-sw{display:flex;gap:4px;margin:.3rem 0}.th-sw i{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}
.lv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem;margin-bottom:.9rem}.lv-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#22c55e;margin-right:6px;animation:lvp 1.6s infinite}@keyframes lvp{0%,100%{opacity:1}50%{opacity:.35}}
.dx-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:.9rem;margin-bottom:.9rem}.dx-bar{height:8px;border-radius:5px;background:var(--gray-200);overflow:hidden}.dx-bar i{display:block;height:100%;background:var(--primary-blue)}
.dx-li{display:flex;justify-content:space-between;gap:.6rem;font-size:.8rem;padding:.35rem 0;border-bottom:1px solid var(--gray-100)}.dx-li:last-child{border:0}.dx-muted{color:var(--gray-500);font-size:.75rem}
`,document.head.appendChild(wt);var q=e=>{try{return e?.toMillis?e.toMillis():e?.toDate?e.toDate().getTime():e?new Date(e).getTime():0}catch{return 0}},Tt=(e,t)=>new Date(e).toDateString()===new Date(t).toDateString(),Et=e=>`₹`+Math.round(e||0).toLocaleString(`en-IN`),Dt=e=>{let t=Math.max(0,Math.round((Date.now()-e)/1e3));return t<60?t+`s ago`:t<3600?Math.round(t/60)+` min ago`:Math.round(t/3600)+` h ago`},Ot=[],kt=null,At=null;function jt(){let e=K.orders,t=K.products,n=K.users,r=e.filter(e=>e.status!==`cancelled`),i=Date.now(),a=t=>e.filter(e=>(e.status||`pending`)===t).length,o=e.filter(e=>Tt(q(e.createdAt||e.date),i)),s=e=>e.filter(e=>e.status===`delivered`).reduce((e,t)=>e+(+t.total||0),0),c=(e,t)=>`<div class="admin-stat-card"><div class="stat-number">${e}</div><div class="stat-label">${t}</div></div>`,l={};r.forEach(e=>(e.items||[]).forEach(e=>{let t=e.id||e.name;t&&((l[t]=l[t]||{name:e.name||`Product`,qty:0}).qty+=+e.qty||1)}));let u=Object.values(l).sort((e,t)=>t.qty-e.qty).slice(0,5),d=e.slice().sort((e,t)=>q(t.createdAt||t.date)-q(e.createdAt||e.date)).slice(0,5),f=n.filter(e=>e.role!==`admin`).slice().sort((e,t)=>q(t.createdAt)-q(e.createdAt)).slice(0,5),p=[...Array(7)].map((e,t)=>{let n=new Date;return n.setHours(0,0,0,0),n.setDate(n.getDate()-(6-t)),n}),m=p.map(e=>s(r.filter(t=>Tt(q(t.createdAt||t.date),e)))),h=Math.max(1,...m),g=m.map((e,t)=>{let n=Math.round(e/h*70);return`<g><rect x="${t*44+8}" y="${80-n}" width="28" height="${n}" rx="4" fill="var(--primary-blue)"/><text x="${t*44+22}" y="94" font-size="9" text-anchor="middle" fill="#6b7280">${p[t].toLocaleDateString(`en-IN`,{weekday:`short`})}</text><text x="${t*44+22}" y="${76-n}" font-size="8" text-anchor="middle" fill="#374151">${e?Math.round(e):``}</text></g>`}).join(``),_=[`pending`,`confirmed`,`processing`,`dispatched`,`delivered`,`cancelled`],v=Math.max(1,e.length),y=t.filter(e=>e.inStock===!1),b=t.filter(e=>e.isActive!==!1);return`
  <div class="admin-panel" id="lvPanel"><div class="panel-title"><span><span class="lv-dot"></span>Live visitors</span><span class="dx-muted" id="lvUpdated">connecting…</span></div>
    <div class="lv-grid">
      <div class="admin-stat-card"><div class="stat-number" id="lvNow">–</div><div class="stat-label">Active now (2 min)</div></div>
      <div class="admin-stat-card"><div class="stat-number" id="lv5">–</div><div class="stat-label">Last 5 minutes</div></div>
      <div class="admin-stat-card"><div class="stat-number" id="lvMobile">–</div><div class="stat-label">On mobile now</div></div>
    </div>
    <div id="lvList" class="dx-muted">Waiting for visitor data…</div>
    <div class="dx-muted" style="margin-top:.4rem">Anonymous sessions only – no names, emails or phone numbers. Sessions expire automatically 2 minutes after the last heartbeat.</div>
  </div>
  <div class="admin-stats">
    ${c(e.length,`Total orders`)}${c(o.length,`Today's orders`)}${c(a(`pending`),`Pending`)}${c(a(`processing`),`Processing`)}
    ${c(a(`dispatched`),`Dispatched`)}${c(a(`delivered`),`Delivered`)}${c(a(`cancelled`),`Cancelled`)}
    ${c(t.length,`Total products`)}${c(b.length,`Active products`)}${c(y.length,`Out of stock`)}
    ${c(n.filter(e=>e.role!==`admin`).length,`Total customers`)}${c(Et(s(o)),`Today's delivered revenue`)}${c(Et(s(e)),`Total delivered revenue`)}
  </div>
  <div class="dx-2">
    <div class="admin-panel"><div class="panel-title">Sales – last 7 days</div><svg viewBox="0 0 316 100" width="100%" role="img" aria-label="Sales last 7 days">${g}</svg></div>
    <div class="admin-panel"><div class="panel-title">Order analytics</div>${_.map(e=>`<div style="margin:.4rem 0"><div class="dx-li" style="border:0;padding:0"><span style="text-transform:capitalize">${e}</span><b>${a(e)}</b></div><div class="dx-bar"><i style="width:${Math.round(a(e)/v*100)}%"></i></div></div>`).join(``)}</div>
  </div>
  <div class="dx-2">
    <div class="admin-panel"><div class="panel-title">Best-selling products</div>${u.length?u.map(e=>`<div class="dx-li"><span>${G(e.name)}</span><b>${e.qty} sold</b></div>`).join(``):`<div class="dx-muted">No sales yet.</div>`}</div>
    <div class="admin-panel"><div class="panel-title">Inventory alerts</div>${y.length?y.slice(0,8).map(e=>`<div class="dx-li"><span>${G(e.name)}</span><b style="color:#b91c1c">Out of stock</b></div>`).join(``)+(y.length>8?`<div class="dx-muted">+${y.length-8} more</div>`:``):`<div class="dx-muted">No out-of-stock products.</div>`}</div>
  </div>
  <div class="dx-2">
    <div class="admin-panel"><div class="panel-title">Recent orders</div>${d.length?d.map(e=>`<div class="dx-li"><span>${G(e.orderId||e.id)} <span class="dx-muted">· ${G(e.status||`pending`)}</span></span><b>${Et(e.total)}</b></div>`).join(``):`<div class="dx-muted">No orders yet.</div>`}</div>
    <div class="admin-panel"><div class="panel-title">Recent registrations</div>${f.length?f.map(e=>`<div class="dx-li"><span>${G(String(e.name||`Customer`).split(` `)[0])}</span><span class="dx-muted">${q(e.createdAt)?new Date(q(e.createdAt)).toLocaleDateString(`en-IN`):``}</span></div>`).join(``):`<div class="dx-muted">No customers yet.</div>`}</div>
  </div>`}function Mt(){let e=Date.now(),t=Ot.map(t=>({...t,ms:t.ms||e})).filter(t=>e-t.ms<=3e5).sort((e,t)=>t.ms-e.ms),n=t.filter(t=>e-t.ms<=12e4),r=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)};r(`lvNow`,n.length),r(`lv5`,t.length),r(`lvMobile`,n.filter(e=>e.device===`mobile`).length),r(`lvUpdated`,`updated `+new Date().toLocaleTimeString(`en-IN`));let i=document.getElementById(`lvList`);i&&(i.innerHTML=t.length?t.slice(0,8).map(e=>`<div class="dx-li"><span>${G(e.page)} <span class="dx-muted">· ${e.device===`mobile`?`Mobile`:`Desktop`} · ${e.signedIn?`Member`:`Guest`}</span></span><span class="dx-muted">${Dt(e.ms)}</span></div>`).join(``):`<span class="dx-muted">No visitors in the last 5 minutes.</span>`),K.tab!==`dashboard`&&Nt()}function Nt(){kt&&=(kt(),null),At&&=(clearInterval(At),null)}function Pt(){if(kt)Mt();else{try{let t=f.fromMillis(Date.now()-3e5);kt=r(_(i(p,`presence`),e(`lastSeen`,`>`,t)),e=>{Ot=e.docs.map(e=>{let t=e.data();return{id:e.id,page:t.page||``,device:t.device,signedIn:!!t.signedIn,ms:q(t.lastSeen)}}),Mt()},e=>{let t=document.getElementById(`lvList`);t&&(t.textContent=e.code===`permission-denied`?`Live visitors need the updated Firestore rules (see setup guide).`:`Live visitors unavailable: `+(e.message||e.code))}),At=setInterval(Mt,15e3),o(_(i(p,`presence`),e(`lastSeen`,`<`,f.fromMillis(Date.now()-18e5)),c(40))).then(e=>e.forEach(e=>h(e.ref).catch(()=>{}))).catch(()=>{})}catch(e){console.warn(`presence listener failed`,e)}Mt()}}window.addEventListener(`beforeunload`,Nt);var J=null,Y=null,Ft=``,X=!1,It=null,Lt=null,Rt=e=>JSON.parse(JSON.stringify(e));async function zt(e){if(!J||e){try{Y=await ee();let e=null;try{e=await T()}catch(e){console.warn(`draft read`,e.code||e.message)}J=x(e||Y)}catch{J=x(null),Ct(`Could not load saved settings – showing defaults`,`warning`)}Ft=JSON.stringify(J),X=!1}}function Z(){X=JSON.stringify(J)!==Ft;let e=document.getElementById(`edState`);e&&(e.className=X?`ed-dirty`:`ed-clean`,e.textContent=X?`Unsaved changes`:`All changes saved`),Bt()}function Bt(){clearTimeout(It),It=setTimeout(Vt,120)}function Vt(){let e=document.getElementById(`thFrame`),t=e||document.getElementById(`edFrame`);e||(Lt=null),t&&t.contentWindow&&t.contentWindow.postMessage({type:`ss-preview`,config:Lt||J},location.origin)}window.addEventListener(`message`,e=>{e.origin===location.origin&&e.data&&e.data.type===`ss-ready`&&Vt()}),window.addEventListener(`beforeunload`,e=>{X&&(e.preventDefault(),e.returnValue=``)}),document.addEventListener(`click`,e=>{let t=e.target.closest(`.admin-nav a[data-tab]`);t&&X&&[`editor`,`appearance`].includes(K.tab)&&![`editor`,`appearance`].includes(t.dataset.tab)&&(confirm(`You have unsaved changes in the editor. Leave without saving?`)?X=!1:(e.preventDefault(),e.stopImmediatePropagation()))},!0);var Ht=(e,t)=>t.split(`.`).reduce((e,t)=>e==null?e:e[t],e);function Ut(e,t,n){let r=t.split(`.`),i=e;r.slice(0,-1).forEach(e=>{i[e]=i[e]||{},i=i[e]}),i[r[r.length-1]]=n}function Wt(e){let t=w[J.activeTheme]||w.default;return J.colors&&J.colors[e]||t[e]}async function Gt(e,t){if(!e.disabled){e.disabled=!0,e.classList.add(`loading`);try{await t()}catch(e){console.error(e),Ct(e.code===`permission-denied`?`Permission denied – deploy the updated firestore.rules`:`Failed: `+(e.message||e),`error`)}finally{e.disabled=!1,e.classList.remove(`loading`)}}}async function Kt(){await S(J),Ft=JSON.stringify(J),X=!1,Z(),Ct(`Draft saved`)}async function qt(){confirm(`Publish these changes to the live website?`)&&(await S(J),Y=await C(J),Ft=JSON.stringify(J),X=!1,Z(),Ct(`Published – live on the website`))}function Jt(){return`<div class="ed-bar"><span id="edState" class="ed-clean">All changes saved</span><span class="sp"></span>
    <button class="ed-btn" id="edReset">Reset to default</button><button class="ed-btn" id="edSave">Save changes</button><button class="ed-btn pri" id="edPublish">Publish changes</button></div>`}function Yt(){document.getElementById(`edSave`)?.addEventListener(`click`,e=>Gt(e.currentTarget,Kt)),document.getElementById(`edPublish`)?.addEventListener(`click`,e=>Gt(e.currentTarget,qt)),document.getElementById(`edReset`)?.addEventListener(`click`,()=>{if(!confirm(`Reset all storefront settings to the default (current) design? Nothing is published until you press Publish.`))return;let e=J.defaultTheme||`default`;J=b(),J.defaultTheme=e,J.activeTheme=e,Z(),an(K.tab)})}var Q=(e,t,n=`text`,r=``)=>{let i=Ht(J,t);if(n===`bool`)return`<label class="ed-f" style="grid-template-columns:auto 1fr;align-items:center;gap:.5rem"><input type="checkbox" data-path="${t}" data-type="bool" ${i?`checked`:``}/> ${e}</label>`;let a=n===`color`?ne(i,`#ffffff`):i??``;return n===`color`?`<label class="ed-f">${e}<span class="ed-color-pair"><input type="color" data-path="${t}" data-type="color" value="${G(a)}" aria-label="${G(e)} colour picker"/><input type="text" data-path="${t}" data-type="hex" value="${G(a)}" maxlength="7" placeholder="#RRGGBB" aria-label="${G(e)} HEX code"/></span><small class="ed-hex-error" aria-live="polite"></small></label>`:`<label class="ed-f">${e}<input type="${n}" data-path="${t}" data-type="${n}" value="${G(a)}" ${r}/></label>`},$=(e,t,n)=>`<label class="ed-f">${e}<select data-path="${t}" data-type="text">${n.map(([e,n])=>`<option value="${e}" ${String(Ht(J,t))===String(e)?`selected`:``}>${n}</option>`).join(``)}</select></label>`;function Xt(e){e.querySelectorAll(`[data-path]`).forEach(e=>{e.addEventListener(e.tagName===`SELECT`||e.type===`checkbox`||e.type===`color`?`change`:`input`,()=>{let t=e.type===`checkbox`?e.checked:e.value;if((e.dataset.type===`number`||e.type===`range`)&&(t=parseFloat(t)||0),e.dataset.type===`hex`||e.type===`color`){if(!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(t))){let t=e.closest(`.ed-f`)?.querySelector(`.ed-hex-error`);t&&(t.textContent=`Enter a valid #RGB or #RRGGBB colour.`),e.setAttribute(`aria-invalid`,`true`);return}t=ne(t);let n=e.closest(`.ed-color-pair`);n&&n.querySelectorAll(`[data-path]`).forEach(e=>{e.value=t,e.removeAttribute(`aria-invalid`)});let r=e.closest(`.ed-f`)?.querySelector(`.ed-hex-error`);r&&(r.textContent=``)}Ut(J,e.dataset.path,t),Z()})})}function Zt(e){let t=w[e],n=J.activeTheme===e,r=(Y?.activeTheme||`default`)===e,i=(J.defaultTheme||`default`)===e,a=e=>t[e]||``;return`<div class="th-card ${n?`sel`:``}" data-theme="${e}">
    <div class="th-mini" style="background:${t.background}"><div class="nv" style="background:${t.navBg};color:${t.navText}">Sweet &amp; Sour</div>
      <div class="bd" style="background:${t.background}">
        <div style="display:flex;gap:4px"><i style="flex:1;height:10px;border-radius:3px;background:${a(`sec1`)||t.secondary}"></i><i style="flex:1;height:10px;border-radius:3px;background:${a(`sec2`)||t.secondary}"></i><i style="flex:1;height:10px;border-radius:3px;background:${a(`sec3`)||t.secondary}"></i></div>
        <div class="pc" style="background:${t.card};border-color:${t.border||`#e5e7eb`}"><b style="color:${t.text}">Imli</b><div style="color:${t.primary};font-weight:700">₹30</div><div class="ab" style="background:${t.primary};color:${t.onPrimary||`#fff`}">Add +</div></div></div></div>
    <div style="font-weight:600;font-size:.88rem">${G(t.label)} ${r?`<span class="ed-clean">Live</span>`:``} ${i?`<span class="ed-dirty" style="background:#e0e7ff;color:#3730a3">Default</span>`:``}</div>
    <div class="th-sw"><i style="background:${t.primary}"></i><i style="background:${t.secondary}"></i><i style="background:${t.background}"></i><i style="background:${t.text}"></i></div>
    <div style="display:flex;gap:.4rem;margin-top:.5rem;flex-wrap:wrap"><button class="ed-btn" data-act="pick">${n?`Selected`:`Select`}</button><button class="ed-btn" data-act="prev">Preview</button><button class="ed-btn" data-act="def" ${i?`disabled`:``}>${i?`Is default`:`Set default`}</button></div></div>`}function Qt(){let e=`${Jt()}
  <div class="admin-panel"><div class="panel-title">Themes</div>
    <div class="dx-muted" style="margin-bottom:.6rem">Published theme: <b>${G((w[Y?.activeTheme||`default`]||w.default).label)}</b>. Select a theme, preview it on the real site, then press <b>Publish changes</b>.</div>
    <div class="th-grid">${Object.keys(w).filter(e=>w[e].group!==`legacy`).map(Zt).join(``)}</div>
    <div style="margin-top:.8rem"><button class="ed-btn" id="thRestore">Restore previous theme (${G((w[Y?.previousTheme||`default`]||w.default).label)})</button></div>
  </div>
  <div class="admin-panel"><div class="panel-title">Colors</div>
    <div class="ed-body" style="padding:0;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
      ${[`primary`,`secondary`,`background`,`text`,`card`].map(e=>`<label class="ed-f">${e[0].toUpperCase()+e.slice(1)}<span class="ed-color-pair"><input type="color" data-color="${e}" value="${Wt(e)}"/><input type="text" data-color-hex="${e}" value="${Wt(e)}" maxlength="7" placeholder="#RRGGBB"/></span><small class="ed-hex-error" aria-live="polite"></small></label>`).join(``)}
    </div><div style="margin-top:.6rem"><button class="ed-btn" id="thClearColors">Clear custom colors</button></div></div>
  <div class="admin-panel"><div class="panel-title">Buttons &amp; typography</div>
    <div class="ed-body" style="padding:0;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
      ${Q(`Button corner radius (px)`,`button.radius`,`number`,`min="0" max="30"`)}${$(`Button style`,`button.style`,[[`solid`,`Solid`],[`outline`,`Outline`]])}${Q(`Add button text`,`button.text`,`text`,`maxlength="16"`)}
      ${$(`Heading font`,`typography.heading`,[[`Poppins`,`Poppins`],[`Playfair`,`Playfair Display`]])}${$(`Body font`,`typography.body`,[[`Poppins`,`Poppins`]])}${Q(`Base font size (px)`,`typography.baseSize`,`number`,`min="13" max="18"`)}
    </div></div>`;K.renderLayout(e),Yt();let t=document.getElementById(`adminContent`);Xt(t),t.querySelectorAll(`.th-card`).forEach(e=>{e.querySelector(`[data-act="pick"]`).addEventListener(`click`,()=>{J.activeTheme=e.dataset.theme,J.colors={},Z(),Qt()}),e.querySelector(`[data-act="def"]`).addEventListener(`click`,()=>{J.defaultTheme=e.dataset.theme,Z(),Qt()}),e.querySelector(`[data-act="prev"]`).addEventListener(`click`,()=>$t(w[e.dataset.theme].label,e.dataset.theme))}),t.querySelectorAll(`[data-color]`).forEach(e=>e.addEventListener(`change`,()=>{if(!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.value))return;let n=ne(e.value);J.colors=J.colors||{},J.colors[e.dataset.color]=n;let r=t.querySelector(`[data-color-hex="`+e.dataset.color+`"]`);r&&(r.value=n),Z()})),t.querySelectorAll(`[data-color-hex]`).forEach(e=>e.addEventListener(`input`,()=>{let n=e.closest(`.ed-f`)?.querySelector(`.ed-hex-error`);if(!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.value)){n&&(n.textContent=`Enter a valid #RGB or #RRGGBB colour.`),e.setAttribute(`aria-invalid`,`true`);return}let r=ne(e.value),i=e.dataset.colorHex;e.removeAttribute(`aria-invalid`),n&&(n.textContent=``);let a=t.querySelector(`[data-color="`+i+`"]`);a&&(a.value=r),J.colors=J.colors||{},J.colors[i]=r,Z()})),document.getElementById(`thClearColors`)?.addEventListener(`click`,()=>{J.colors={},Z(),Qt()}),document.getElementById(`thRestore`)?.addEventListener(`click`,e=>Gt(e.currentTarget,async()=>{let e=Y?.previousTheme||`default`;confirm(`Publish the previous theme (`+(w[e]||w.default).label+`) now?`)&&(J.activeTheme=e,J.colors={},await S(J),Y=await C(J),Ft=JSON.stringify(J),X=!1,Ct(`Previous theme restored and published`),Qt())})),Z()}function $t(e,t){Lt={...Rt(J),activeTheme:t,colors:{}},K.openModal(`Preview: `+e+` (not published)`,`<div class="ed-devs"><button class="ed-btn on" data-pdev="desktop">Desktop</button><button class="ed-btn" data-pdev="mobile">Mobile</button></div><div class="ed-frame-wrap" id="thWrap"><iframe id="thFrame" src="index.html?ssEditor=1" title="Theme preview" style="height:70vh"></iframe></div><div class="dx-muted" style="margin-top:.5rem">This is the real homepage with the theme applied temporarily. Close this window, then use <b>Select</b> and <b>Publish changes</b> to make it live.</div>`),document.querySelectorAll(`[data-pdev]`).forEach(e=>e.addEventListener(`click`,()=>{document.querySelectorAll(`[data-pdev]`).forEach(t=>t.classList.toggle(`on`,t===e)),document.getElementById(`thWrap`).classList.toggle(`mobile`,e.dataset.pdev===`mobile`)}))}function en(){return J.sections.map((e,t)=>{let n=te.find(t=>t.id===e.id)||{},r=!!n.filter;return`<div class="ed-secwrap" data-i="${t}">
      <div class="ed-sec" draggable="true" data-i="${t}"><span aria-hidden="true">⠿</span><input type="checkbox" class="sx-en" ${e.enabled===!1?``:`checked`} aria-label="Show section"/><span class="h">${G(e.title||n.title)}</span>
        <button class="sx-up" aria-label="Move up">↑</button><button class="sx-dn" aria-label="Move down">↓</button><button class="sx-ed" aria-label="Settings">⚙</button></div>
      <div class="ed-secset" data-i="${t}">
        <label class="ed-f">Heading<input type="text" class="sx-title" maxlength="40" value="${G(e.title)}"/></label>
        <div class="ed-row2"><label class="ed-f">Products shown (0 = default)<input type="number" class="sx-limit" min="0" max="200" value="${+e.limit||0}" ${r||e.id===`allProducts`?``:`disabled`}/></label>
        <label class="ed-f">Spacing (px)<input type="number" class="sx-sp" min="0" max="80" value="${+e.spacing||0}"/></label></div>
        <label class="ed-f">Background<input type="color" class="sx-bg" value="${ne(e.bg,`#ffffff`)}"/></label>
        <div><button class="ed-btn sx-nobg">No background</button> ${r?`<button class="ed-btn sx-pick">Choose products (${(e.productIds||[]).length})</button>`:``}</div>
      </div></div>`}).join(``)}function tn(){let e=`${Jt()}
  <div class="ed-grid">
    <div>
      <details class="ed-panel" open><summary>Homepage sections <span class="dx-muted">drag to reorder</span></summary><div class="ed-body" id="edSections">${en()}</div></details>
      <details class="ed-panel"><summary>Theme &amp; colors</summary><div class="ed-body">${$(`Theme`,`activeTheme`,Object.keys(w).map(e=>[e,w[e].label]))}<div class="dx-muted">Custom colors, buttons and fonts: <a href="#" id="goAppearance">Appearance &amp; Themes</a></div></div></details>
      <details class="ed-panel"><summary>Banners</summary><div class="ed-body">
        ${Q(`Banner height (px)`,`banner.height`,`range`,`min="140" max="600" step="10"`)}${$(`Image fit`,`banner.fit`,[[`cover`,`Cover`],[`contain`,`Contain`]])}
        ${$(`Image position`,`banner.position`,[`center`,`top`,`bottom`,`left`,`right`].map(e=>[e,e]))}
        <div class="ed-row2">${Q(`Seconds per slide`,`banner.interval`,`number`,`min="2500" max="15000" step="500" title="milliseconds"`)}${Q(`Fade (ms)`,`banner.fadeMs`,`number`,`min="300" max="2000" step="100"`)}</div>
        ${$(`Default text position`,`banner.textPos`,[[`bottom-left`,`Bottom left`],[`bottom-center`,`Bottom center`],[`bottom-right`,`Bottom right`],[`center`,`Center`],[`top-left`,`Top left`]])}
        <div class="ed-row2">${Q(`Heading size (px)`,`banner.titleSize`,`number`,`min="14" max="64"`)}${Q(`Text color`,`banner.color`,`color`)}</div>
        <div class="dx-muted">Interval is in milliseconds (5000 = 5 s). Upload, edit, reorder and ★ set-first in <a href="#" id="goBanners">Banners</a>.</div></div></details>
      <details class="ed-panel"><summary>Categories</summary><div class="ed-body"><div class="dx-muted">Add, rename, reorder, hide and upload images in <a href="#" id="goCats">Categories</a>. The first circle is always <b>ALL</b> (your logo).</div></div></details>
      <details class="ed-panel"><summary>Product cards</summary><div class="ed-body">
        ${$(`Image shape`,`card.aspect`,[[`1 / 1`,`Square`],[`4 / 5`,`Portrait`],[`4 / 3`,`Landscape`]])}${$(`Image fit`,`card.imageFit`,[[`cover`,`Fill (crop)`],[`contain`,`Whole image`]])}
        ${$(`Layout`,`card.layout`,[[`vertical`,`Standard`],[`compact`,`Compact (hide category line)`]])}
        ${Q(`Corner radius (px)`,`card.radius`,`range`,`min="0" max="30"`)}<div class="ed-row2">${Q(`Border color`,`card.borderColor`,`color`)}${Q(`Card background`,`card.bg`,`color`)}</div>
        <div class="ed-row2">${Q(`Title colour`,`card.titleColor`,`color`)}${Q(`Price colour`,`card.priceColor`,`color`)}</div>
        <div class="ed-row2">${Q(`Original price colour`,`card.originalPriceColor`,`color`)}${Q(`Discount badge background`,`card.badgeBg`,`color`)}</div>
        <div class="ed-row2">${Q(`Discount badge text`,`card.badgeText`,`color`)}${Q(`Add to Cart background`,`card.buttonBg`,`color`)}</div>
        <div class="ed-row2">${Q(`Add to Cart text`,`card.buttonText`,`color`)}${Q(`Wishlist icon colour`,`card.wishlistColor`,`color`)}</div>
        <div class="ed-row2">${Q(`Product image background`,`card.imageBg`,`color`)}${Q(`Card spacing (px)`,`card.spacing`,`number`,`min="0" max="40"`)}</div>
        <div class="ed-row2">${Q(`Name size (px)`,`card.nameSize`,`number`,`min="11" max="20"`)}${Q(`Price size (px)`,`card.priceSize`,`number`,`min="12" max="24"`)}</div>
        <div class="ed-row2">${Q(`Per row – desktop`,`card.perRowDesktop`,`number`,`min="2" max="6"`)}${Q(`Per row – mobile`,`card.perRowMobile`,`number`,`min="1" max="3"`)}</div>
        ${Q(`Show discount badge`,`card.badge`,`bool`)}${Q(`Add button text`,`button.text`,`text`,`maxlength="16"`)}${$(`Add button style`,`button.style`,[[`solid`,`Solid`],[`outline`,`Outline`]])}${Q(`Button radius (px)`,`button.radius`,`range`,`min="0" max="30"`)}
        <div class="dx-muted">Per-product badge, order and flags are set in Products.</div></div></details>
      <details class="ed-panel"><summary>Header</summary><div class="ed-body">${Q(`Header height (px)`,`header.height`,`range`,`min="56" max="120"`)}</div></details>
      <details class="ed-panel"><summary>Footer</summary><div class="ed-body">${Q(`Footer tagline`,`footer.tagline`,`text`,`maxlength="60" placeholder="Authentic khattu kharu since 1998"`)}${Q(`Footer background (optional)`,`footer.bg`,`color`)}<div class="dx-muted">Footer tagline/background apply on next page load.</div></div></details>
      <details class="ed-panel"><summary>Typography</summary><div class="ed-body">${$(`Heading font`,`typography.heading`,[[`Poppins`,`Poppins`],[`Playfair`,`Playfair Display`]])}${Q(`Base font size (px)`,`typography.baseSize`,`number`,`min="13" max="18"`)}</div></details>
    </div>
    <div class="ed-preview"><div class="ed-devs"><button class="ed-btn on" data-dev="desktop">Desktop</button><button class="ed-btn" data-dev="mobile">Mobile</button><span class="sp" style="flex:1"></span><button class="ed-btn" id="edOpen">Open site</button></div>
      <div class="ed-frame-wrap" id="edWrap"><iframe id="edFrame" src="index.html?ssEditor=1" title="Live preview"></iframe></div></div>
  </div>`;K.renderLayout(e),Yt();let t=document.getElementById(`adminContent`);Xt(t),nn(t),t.querySelectorAll(`[data-path="activeTheme"]`).forEach(e=>e.addEventListener(`change`,()=>{J.colors={},Z()})),document.getElementById(`goAppearance`)?.addEventListener(`click`,e=>{e.preventDefault(),K.switchTab(`appearance`)}),document.getElementById(`goBanners`)?.addEventListener(`click`,e=>{e.preventDefault(),K.switchTab(`banners`)}),document.getElementById(`goCats`)?.addEventListener(`click`,e=>{e.preventDefault(),K.switchTab(`categories`)}),document.getElementById(`edOpen`)?.addEventListener(`click`,()=>window.open(`index.html`,`_blank`,`noopener`)),t.querySelectorAll(`[data-dev]`).forEach(e=>e.addEventListener(`click`,()=>{t.querySelectorAll(`[data-dev]`).forEach(t=>t.classList.toggle(`on`,t===e)),document.getElementById(`edWrap`).classList.toggle(`mobile`,e.dataset.dev===`mobile`)})),Z()}function nn(e){let t=e.querySelector(`#edSections`);if(!t)return;let n=()=>{t.innerHTML=en(),nn(e),Z()},r=(e,t)=>{if(t<0||t>=J.sections.length||e===t)return;let[r]=J.sections.splice(e,1);J.sections.splice(t,0,r),J.sections.forEach((e,t)=>{e.order=t}),n()};t.querySelectorAll(`.ed-secwrap`).forEach(e=>{let t=+e.dataset.i,n=J.sections[t],i=e.querySelector(`.ed-sec`),a=e.querySelector(`.ed-secset`);e.querySelector(`.sx-en`).addEventListener(`change`,e=>{n.enabled=e.target.checked,Z()}),e.querySelector(`.sx-up`).addEventListener(`click`,()=>r(t,t-1)),e.querySelector(`.sx-dn`).addEventListener(`click`,()=>r(t,t+1)),e.querySelector(`.sx-ed`).addEventListener(`click`,()=>a.classList.toggle(`open`)),e.querySelector(`.sx-title`).addEventListener(`input`,t=>{n.title=t.target.value.slice(0,40),e.querySelector(`.h`).textContent=n.title,Z()}),e.querySelector(`.sx-limit`).addEventListener(`input`,e=>{n.limit=Math.max(0,parseInt(e.target.value,10)||0),Z()}),e.querySelector(`.sx-sp`).addEventListener(`input`,e=>{n.spacing=Math.min(80,Math.max(0,parseInt(e.target.value,10)||0)),Z()}),e.querySelector(`.sx-bg`).addEventListener(`change`,e=>{n.bg=e.target.value,Z()}),e.querySelector(`.sx-nobg`).addEventListener(`click`,()=>{n.bg=``,Z()}),e.querySelector(`.sx-pick`)?.addEventListener(`click`,()=>rn(n,t)),i.addEventListener(`dragstart`,e=>{e.dataTransfer.setData(`text/plain`,String(t)),e.dataTransfer.effectAllowed=`move`,i.classList.add(`drag`)}),i.addEventListener(`dragend`,()=>i.classList.remove(`drag`)),i.addEventListener(`dragover`,e=>{e.preventDefault(),i.classList.add(`over`)}),i.addEventListener(`dragleave`,()=>i.classList.remove(`over`)),i.addEventListener(`drop`,e=>{e.preventDefault(),i.classList.remove(`over`),r(parseInt(e.dataTransfer.getData(`text/plain`),10),t)})})}function rn(e,t){let n=K.products.filter(e=>e.isActive!==!1),r=new Set(e.productIds||[]),i=(e.productIds||[]).slice();K.openModal(`Choose products – `+(e.title||e.id),`<input type="search" id="pkSearch" placeholder="Search products…" style="width:100%;padding:.5rem;border:1px solid var(--gray-300);border-radius:8px;margin-bottom:.6rem"/>
    <div id="pkList" style="max-height:50vh;overflow:auto"></div>
    <div class="dx-muted" style="margin:.5rem 0">Leave empty to use the automatic rule (product flags). Products show in the order you tick them.</div>
    <button class="ed-btn pri" id="pkDone">Done</button> <button class="ed-btn" id="pkClear">Use automatic rule</button>`);let a=document.getElementById(`pkList`),o=()=>{let e=(document.getElementById(`pkSearch`).value||``).toLowerCase();a.innerHTML=n.filter(t=>!e||String(t.name).toLowerCase().includes(e)).map(e=>`<label class="dx-li" style="cursor:pointer"><span><input type="checkbox" data-id="${G(e.id)}" ${r.has(e.id)?`checked`:``}/> ${G(e.name)}</span><span class="dx-muted">₹${G(e.price)}</span></label>`).join(``)||`<div class="dx-muted">No products.</div>`};o(),document.getElementById(`pkSearch`).addEventListener(`input`,o),a.addEventListener(`change`,e=>{let t=e.target.dataset.id;if(t){if(e.target.checked)r.add(t),i.push(t);else{r.delete(t);let e=i.indexOf(t);e>-1&&i.splice(e,1)}}}),document.getElementById(`pkDone`).addEventListener(`click`,()=>{e.productIds=i.filter(e=>r.has(e)),K.closeModal(),Z(),tn()}),document.getElementById(`pkClear`).addEventListener(`click`,()=>{e.productIds=[],K.closeModal(),Z(),tn()})}document.addEventListener(`click`,async e=>{let t=e.target.closest(`[data-move]`),n=e.target.closest(`[data-first]`);if(!t&&!n||!K)return;let r=t?t.dataset.move:`banners`,i=t?t.dataset.id:n.dataset.first,o=(r===`banners`?K.banners:K.categories).slice().sort((e,t)=>(e.sortOrder||0)-(t.sortOrder||0)),s=o.findIndex(e=>e.id===i);if(s<0)return;if(t){let e=s+parseInt(t.dataset.dir,10);if(e<0||e>=o.length)return;[o[s],o[e]]=[o[e],o[s]]}else{let[e]=o.splice(s,1);o.unshift(e)}let c=t||n;c.disabled=!0;try{let e=u(p),t=0;o.forEach((n,i)=>{(n.sortOrder||0)!==i*10&&(e.update(a(p,r,n.id),{sortOrder:i*10,updatedAt:f.now()}),t++)}),t&&await e.commit(),Ct(`Order updated`)}catch(e){Ct(`Could not reorder: `+(e.message||e.code),`error`)}finally{c.disabled=!1}});async function an(e){K||=window.__adminApi,Nt(),K.renderLayout(`<div class="admin-panel"><div class="dx-muted"><span class="lv-dot"></span>Loading editor…</div></div>`),await zt(),K.tab===e&&(e===`appearance`?Qt():tn())}window.__adminExt={render:an,dashboardHtml:jt,afterDashboard:Pt};