import{D as e,E as t,T as n,b as r,c as i,g as a,i as o,n as s,o as c,u as l,w as u}from"./main-COOvRjxt.js";/* empty css              */import"./presence-Bg-PH515.js";var d=document.getElementById(`accountContainer`),f=document.getElementById(`toast`),p=document.getElementById(`avatarInitial`),m=document.getElementById(`profileIcon`),h=document.getElementById(`adminNavItem`),g=null,_=null,v=null,y=!1;function b(){_?(m.href=`account.html`,v&&v.role===`admin`?(p.className=`avatar-initial admin`,p.textContent=`A`):v&&v.name?(p.className=`avatar-initial`,p.textContent=v.name.charAt(0).toUpperCase()):_.email?(p.className=`avatar-initial`,p.textContent=_.email.charAt(0).toUpperCase()):(p.className=`avatar-initial`,p.textContent=`U`)):(p.textContent=`U`,p.className=`avatar-initial`,m.href=`login.html`)}function x(){h.style.display=v&&v.role===`admin`?`block`:`none`}function S(){try{return(JSON.parse(localStorage.getItem(`ss_cart_v1`))||[]).reduce((e,t)=>e+(t.qty||1),0)}catch{return 0}}function C(){try{return(JSON.parse(localStorage.getItem(`ss_wishlist_v1`))||[]).length}catch{return 0}}function w(){let e=document.getElementById(`wishlistBadge`),t=document.getElementById(`cartBadge`),n=document.getElementById(`bottomWishlistBadge`),r=document.getElementById(`bottomCartBadge`),i=C(),a=S();i>0?(e.textContent=i,e.style.display=`block`,n&&(n.textContent=i,n.style.display=`block`)):(e.style.display=`none`,n&&(n.style.display=`none`)),a>0?(t.textContent=a,t.style.display=`block`,r&&(r.textContent=a,r.style.display=`block`)):(t.style.display=`none`,r&&(r.style.display=`none`))}function T(e,t=`success`){f.textContent=e,f.className=`toast-container ${t}`,f.style.display=`block`,requestAnimationFrame(()=>f.classList.add(`show`)),clearTimeout(g),g=setTimeout(()=>{f.classList.remove(`show`),setTimeout(()=>f.style.display=`none`,400)},3e3)}function E(e){let t=e.replace(/[\s\-\(\)]/g,``);return/^(\+91)?[6-9]\d{9}$/.test(t)?{valid:!0,formatted:t}:{valid:!1,formatted:e}}function D(){d.innerHTML=`
                <div class="empty-state">
                    <i class="fas fa-lock"></i>
                    <h3>Please Login</h3>
                    <p>Login to access your account.</p>
                    <a href="login.html" class="btn-primary">Login</a>
                </div>
            `,b(),x(),w()}function O(e){let t=e||{},n=t.name||`User`,i=_?.email||``,a=t.phone||`Not provided`,s=(t.role||`customer`)===`admin`,c=t.profileComplete===!0,l=_?.emailVerified||!1,f=t.createdAt?new Date(t.createdAt.toDate?.()||t.createdAt):null,p=s?`avatar admin`:`avatar`,m=s?`role-badge admin`:`role-badge`,h=l?`status-badge verified`:`status-badge unverified`,g=l?`Verified`:`Unverified`;d.innerHTML=`
                <div class="account-header">
                    <div class="${p}">${s?`A`:n.charAt(0).toUpperCase()}</div>
                    <div class="user-info">
                        <h2>${n} <span class="${m}">${s?`Admin`:`Customer`}</span>
                            <span class="${h}">${g}</span>
                        </h2>
                        <p>${i}</p>
                        <p style="font-size:0.75rem;color:var(--gray-400);">
                            <i class="fas fa-phone"></i> ${a}
                            ${c?``:` · <span style="color:#F59E0B;"><i class="fas fa-exclamation-triangle"></i> Profile incomplete</span>`}
                        </p>
                        ${f?`<p style="font-size:0.65rem;color:var(--gray-400);">Joined: ${f.toLocaleDateString()}</p>`:``}
                    </div>
                </div>

                <div class="account-grid">
                    <div class="account-card" onclick="window.location.href='orders.html'">
                        <i class="fas fa-shopping-bag"></i><h4>My Orders</h4><p>View order history</p>
                    </div>
                    <div class="account-card" onclick="window.location.href='wishlist.html'">
                        <i class="far fa-heart"></i><h4>Wishlist</h4><p>Your saved items</p>
                    </div>
                    <div class="account-card" onclick="window.location.href='cart.html'">
                        <i class="fas fa-shopping-cart"></i><h4>Cart</h4><p>View your cart</p>
                    </div>
                    <div class="account-card" onclick="window.location.href='contact.html'">
                        <i class="fas fa-headset"></i><h4>Support</h4><p>Get help</p>
                    </div>
                    ${s?`
                    <div class="account-card" onclick="window.location.href='admin.html'" style="grid-column:1/-1;background:#FFF8E1;border-color:#FFC107;">
                        <i class="fas fa-shield-alt" style="color:#FF6F00;"></i>
                        <h4>Admin Dashboard</h4>
                        <p>Manage your store</p>
                    </div>
                    `:``}
                </div>

                <div class="profile-edit-section">
                    <div class="edit-toggle">
                        <button id="toggleEditBtn" class="${y?`active`:``}">
                            <i class="fas ${y?`fa-times`:`fa-edit`}"></i>
                            ${y?`Cancel Edit`:`Edit Profile`}
                        </button>
                    </div>

                    <div id="profileEditForm" style="${y?`display:block;`:`display:none;`}">
                        <h3>Edit Profile</h3>
                        <form id="profileForm">
                            <div class="form-group">
                                <label for="editName">Full Name</label>
                                <input type="text" id="editName" value="${n}" />
                            </div>
                            <div class="form-group">
                                <label for="editEmail">Email Address</label>
                                <input type="email" id="editEmail" value="${i}" />
                                <span style="font-size:0.65rem;color:var(--gray-400);">
                                    ${l?`<i class="fas fa-check-circle" style="color:var(--accent);"></i> Verified`:`<i class="fas fa-exclamation-circle" style="color:#F59E0B;"></i> Not verified`}
                                    <button type="button" id="verifyEmailBtn" style="font-size:0.6rem;color:var(--primary-blue);text-decoration:underline;background:none;border:none;cursor:pointer;">Send verification</button>
                                </span>
                            </div>
                            <div class="form-group">
                                <label for="editPhone">Phone Number</label>
                                <input type="tel" id="editPhone" value="${a===`Not provided`?``:a}" placeholder="+91 9876543210" />
                            </div>
                            <div class="form-group">
                                <label for="editPassword">New Password</label>
                                <input type="password" id="editPassword" placeholder="Enter new password (leave blank to keep current)" />
                            </div>
                            <div class="form-group">
                                <label for="editConfirmPassword">Confirm Password</label>
                                <input type="password" id="editConfirmPassword" placeholder="Confirm new password" />
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn-primary" id="saveProfileBtn"><i class="fas fa-save"></i> Save Changes</button>
                                <button type="button" class="btn-secondary" id="cancelEditBtn">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>

                <button class="logout-btn" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</button>
            `,document.getElementById(`toggleEditBtn`).addEventListener(`click`,function(){y=!y;let e=document.getElementById(`profileEditForm`);y?(e.style.display=`block`,this.classList.add(`active`),this.innerHTML=`<i class="fas fa-times"></i> Cancel Edit`):(e.style.display=`none`,this.classList.remove(`active`),this.innerHTML=`<i class="fas fa-edit"></i> Edit Profile`)}),document.getElementById(`cancelEditBtn`).addEventListener(`click`,function(){y=!1,document.getElementById(`profileEditForm`).style.display=`none`;let e=document.getElementById(`toggleEditBtn`);e.classList.remove(`active`),e.innerHTML=`<i class="fas fa-edit"></i> Edit Profile`}),document.getElementById(`verifyEmailBtn`)?.addEventListener(`click`,async function(){try{await r(_),T(`Verification email sent! Please check your inbox.`,`success`)}catch(e){T(`Failed to send verification email: `+e.message,`error`)}}),document.getElementById(`profileForm`).addEventListener(`submit`,async function(e){e.preventDefault(),await k()}),document.getElementById(`logoutBtn`).addEventListener(`click`,async()=>{try{await u(o),T(`Logged out successfully`,`success`),setTimeout(()=>{window.location.href=`index.html`},600)}catch{T(`Error logging out`,`error`)}}),b(),x(),w()}async function k(){let r=document.getElementById(`editName`).value.trim(),a=document.getElementById(`editEmail`).value.trim(),o=document.getElementById(`editPhone`).value.trim(),l=document.getElementById(`editPassword`).value,u=document.getElementById(`editConfirmPassword`).value;if(a&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)){T(`Please enter a valid email address`,`error`);return}if(o&&!E(o).valid){T(`Please enter a valid phone number`,`error`);return}if(l){if(l.length<6){T(`Password must be at least 6 characters`,`error`);return}if(l!==u){T(`Passwords do not match`,`error`);return}}let d=document.getElementById(`saveProfileBtn`);d.disabled=!0,d.classList.add(`btn-loading`),d.innerHTML=`<span class="spinner"></span><span class="btn-text"><i class="fas fa-save"></i> Save Changes</span>`;try{let u={};if(a&&a!==_.email)try{await t(_,a),u.email=a,T(`Email updated successfully`,`success`)}catch(e){let t=`Failed to update email. `;e.code===`auth/requires-recent-login`?t+=`Please re-authenticate.`:e.code===`auth/email-already-in-use`?t+=`This email is already in use.`:t+=e.message,T(t,`error`),d.disabled=!1,d.classList.remove(`btn-loading`),d.innerHTML=`<i class="fas fa-save"></i> Save Changes`;return}if(r&&r!==v?.name){u.name=r;let e=r.split(` `);u.firstName=e[0]||``,u.lastName=e.slice(1).join(` `)||``}if(l)try{await e(_,l),T(`Password updated successfully`,`success`)}catch(e){let t=`Failed to update password. `;e.code===`auth/requires-recent-login`?t+=`Please re-authenticate.`:e.code===`auth/weak-password`?t+=`Password is too weak.`:t+=e.message,T(t,`error`),d.disabled=!1,d.classList.remove(`btn-loading`),d.innerHTML=`<i class="fas fa-save"></i> Save Changes`;return}if(u.phone=o?E(o).formatted:``,u.updatedAt=s.now(),Object.keys(u).length>0){let e=i(c,`users`,_.uid);await n(e,u),v={...v,...u}}T(`Profile updated successfully!`,`success`),O(v)}catch(e){T(`Failed to update profile: `+(e.message||`Unknown error`),`error`)}finally{let e=document.getElementById(`saveProfileBtn`);e&&(e.disabled=!1,e.classList.remove(`btn-loading`),e.innerHTML=`<i class="fas fa-save"></i> Save Changes`)}}a(o,async e=>{if(_=e,!e)v=null,D();else try{let t=i(c,`users`,e.uid),n=await l(t);v=n.exists()?n.data():{name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`,profileComplete:!1},O(v)}catch{v={name:e.displayName||e.email?.split(`@`)[0]||`User`,role:`customer`,profileComplete:!1},O(v)}}),window.addEventListener(`storage`,w);var A=document.getElementById(`menuToggle`),j=document.getElementById(`sidebarDrawer`),M=document.getElementById(`sidebarOverlay`),N=document.getElementById(`sidebarClose`);A.addEventListener(`click`,()=>{j.classList.add(`open`),M.classList.add(`open`),document.body.style.overflow=`hidden`}),N.addEventListener(`click`,()=>{j.classList.remove(`open`),M.classList.remove(`open`),document.body.style.overflow=``}),M.addEventListener(`click`,()=>{j.classList.remove(`open`),M.classList.remove(`open`),document.body.style.overflow=``});