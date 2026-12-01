// TEST-ONLY in-memory Firebase (served in place of gstatic URLs by playwright routes). Not part of the deliverable.
const S = (window.__FB = window.__FB || JSON.parse(localStorage.getItem('__fbstore') || '{}'));
const persist = () => localStorage.setItem('__fbstore', JSON.stringify(S));
export class Timestamp { constructor(ms){this.ms=ms;} static now(){return new Timestamp(Date.now());} static fromMillis(m){return new Timestamp(m);} toMillis(){return this.ms;} toDate(){return new Date(this.ms);} toJSON(){return {__ts:this.ms};} }
const rev=(o)=>JSON.parse(JSON.stringify(o),(k,v)=>v&&v.__ts?new Timestamp(v.__ts):v);
export const serverTimestamp=()=>Timestamp.now();
export const initializeApp=()=>({});
export const getFirestore=()=>({__db:1});
export const getAuth=()=>window.__auth||(window.__auth={currentUser:null});
const listeners=new Set();
const notify=()=>listeners.forEach(f=>f());
export const collection=(db,name)=>({type:'col',name,cons:[]});
export const doc=(db,col,id)=>({type:'doc',col,id});
export const query=(c,...cons)=>({...c,cons:[...c.cons,...cons.filter(Boolean)]});
export const where=(f,op,v)=>({k:'w',f,op,v}); export const orderBy=(f,d)=>({k:'o',f,d}); export const limit=n=>({k:'l',n}); export const startAfter=()=>null;
const col=(n)=>S[n]=S[n]||{};
const val=(x)=>x&&x.toMillis?x.toMillis():x;
function run(q){let rows=Object.entries(col(q.name)).map(([id,d])=>({id,d:rev(d)}));
 q.cons.forEach(c=>{if(c.k==='w')rows=rows.filter(r=>{const a=val(r.d[c.f]),b=val(c.v);return c.op==='=='?a===b:c.op==='>'?a>b:c.op==='<'?a<b:true;});if(c.k==='l')rows=rows.slice(0,c.n);});
 return {docs:rows.map(r=>({id:r.id,data:()=>r.d,ref:{type:'doc',col:q.name,id:r.id}})),forEach(f){this.docs.forEach(f);},size:rows.length,empty:!rows.length};}
export const getDocs=async q=>run(q);
export const getDoc=async r=>{const d=col(r.col)[r.id];return {exists:()=>!!d,data:()=>rev(d),id:r.id};};
export const setDoc=async(r,d)=>{(window.__WRITES=window.__WRITES||[]).push(['set',r.col,r.id]);col(r.col)[r.id]=JSON.parse(JSON.stringify(d));persist();notify();};
export const updateDoc=async(r,d)=>{(window.__WRITES=window.__WRITES||[]).push(['upd',r.col,r.id]);col(r.col)[r.id]=Object.assign(col(r.col)[r.id]||{},JSON.parse(JSON.stringify(d)));persist();notify();};
export const addDoc=async(c,d)=>{const id='n'+Math.random().toString(36).slice(2,8);col(c.name)[id]=JSON.parse(JSON.stringify(d));persist();notify();return {id};};
export const deleteDoc=async r=>{delete col(r.col)[r.id];persist();notify();};
export const writeBatch=()=>{const ops=[];return {update:(r,d)=>ops.push(()=>updateDoc(r,d)),set:(r,d)=>ops.push(()=>setDoc(r,d)),commit:async()=>{for(const o of ops)await o();}};};
export const onSnapshot=(ref,ok,err)=>{const fire=()=>{try{if(ref.type==='doc'){const d=col(ref.col)[ref.id];ok({exists:()=>!!d,data:()=>rev(d),id:ref.id});}else ok(run(ref));}catch(e){err&&err(e);}};fire();listeners.add(fire);return()=>listeners.delete(fire);};
export const increment=n=>n,arrayUnion=(...a)=>a,arrayRemove=(...a)=>a,runTransaction=async f=>f({}),startAt=()=>null;
// auth
export const onAuthStateChanged=(a,cb)=>{setTimeout(()=>cb(JSON.parse(localStorage.getItem('__user')||'null')),30);return()=>{}};
const rej=(code)=>{const e=new Error(code);e.code=code;return Promise.reject(e);};
export const signInWithEmailAndPassword=async(a,e,p)=>{const m=localStorage.getItem('__signinErr');if(m)return rej(m);return {user:{uid:'u1',email:e}};};
export const createUserWithEmailAndPassword=async(a,e)=>({user:{uid:'u2',email:e,emailVerified:false}});
export const signOut=async()=>localStorage.removeItem('__user');
export const sendPasswordResetEmail=async()=>{},sendEmailVerification=async()=>{},updateEmail=async()=>{},updatePassword=async()=>{},updateProfile=async()=>{},reauthenticateWithCredential=async()=>{},verifyBeforeUpdateEmail=async()=>{};
export class GoogleAuthProvider{setCustomParameters(){}} export class EmailAuthProvider{static credential(){}}
export class OAuthProvider{constructor(id){this.id=id;}addScope(){}}
export const signInWithPopup=async(a,p)=>{if(p.id==='apple.com')return rej('auth/operation-not-allowed');return {user:{uid:'g1',email:'g@x.com',displayName:'G User'}};};
export const signInWithRedirect=async()=>{},getRedirectResult=async()=>null;
