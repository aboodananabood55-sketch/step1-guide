window.S1OWNER='w7uR6GFQF2ak3HyKpi7m8y4XMzm1';window.S1MAIL='https://script.google.com/macros/s/AKfycbyCch24y_wZqd-Azkn6td1Lx6VmT-P1XmSvPUanOryHfgNR-fhI2ZkOOoo96qeFix4kFQ/exec';
window.S1FB={apiKey:'AIzaSyDmS-2Ltph7x97ARVekyCkM_7wEm4NSQ-g',authDomain:'step1-guide.firebaseapp.com',projectId:'step1-guide',storageBucket:'step1-guide.firebasestorage.app',messagingSenderId:'789657753844',appId:'1:789657753844:web:672adf82f4101ee8e426a1'};
/* The lessons are kept as plain text in the owner's own account, next to the progress. No encryption and no keys. Only accounts that the owner has approved can read them; the database rules check this, not only the page.
   A new account signs in, leaves a request in access/{uid}, and waits. The owner answers under Account > Who may open this site.
   Cloud: users/{owner}/img/s1c-index {d: {v, idx, ch:{id:{v,n,old}}}} · users/{owner}/img/s1c-{id}-{v}-{i} {d: part of the chapter}. A copy stays on the device, so it opens fast and without a connection. */
(function(){'use strict';
const $=s=>document.querySelector(s),PRE='s1c-',PART=600000;let auth,db,ready=null,R=null,opened=false,busy=false;
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s);});
const boot=()=>ready=ready||(async()=>{const b='https://www.gstatic.com/firebasejs/10.12.2/firebase-';await js(b+'app-compat.js');await Promise.all([js(b+'auth-compat.js'),js(b+'firestore-compat.js')]);firebase.initializeApp(window.S1FB);auth=firebase.auth();db=firebase.firestore();})().catch(e=>{ready=null;throw e;});
/* ---- the copy on this device ---- */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('s1-lessons',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const tx=async(m,f)=>{const d=await idb();try{return await new Promise((ok,no)=>{const t=d.transaction('c',m),r=f(t.objectStore('c'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error);});}finally{d.close();}};
const get=k=>tx('readonly',s=>s.get(k)).catch(()=>null),put=(k,v)=>tx('readwrite',s=>s.put(v,k)).catch(()=>{});
/* ---- the copy in the account ---- */
const box=()=>db.collection('users').doc(S1OWNER).collection('img'),mine=()=>!!auth&&!!auth.currentUser&&auth.currentUser.uid===S1OWNER,ask=u=>db.collection('access').doc(u.uid);
const user=()=>new Promise(ok=>{const off=auth.onAuthStateChanged(u=>{off();ok(u);});});
async function remote(){const s=await box().doc(PRE+'index').get({source:'server'});return s.exists?JSON.parse(s.data().d):null;}
async function chapter(id){const m=R.ch[id],c=await get('ch-'+id);if(c&&c.v===m.v)return c.d;await boot();if(!auth.currentUser&&!await user())throw Error('signed out');
 const p=await Promise.all([...Array(m.n).keys()].map(i=>box().doc(PRE+id+'-'+m.v+'-'+i).get()));if(p.some(x=>!x.exists))throw Error('missing part');const d=JSON.parse(p.map(x=>x.data().d).join(''));put('ch-'+id,{v:m.v,d});return d;}
function open_(r){R=r;opened=true;const g=$('#gate');if(g)g.remove();document.documentElement.classList.remove('locked');OGL.fetchCh=async id=>OGL.add(await chapter(id));OGL.index(r.idx);dispatchEvent(new Event('s1-auth'));}
/* ---- the sign-in page ---- */
const say=t=>{const e=$('#gm');if(e)e.textContent=t;};
function gate(msg){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';document.body.appendChild(g);}g.innerHTML='<div><h1>Step 1</h1><p>This is a private notebook. Sign in with Google; a new account opens only after the owner approves it.</p><p id="gm" role="status"></p><button class="btn" id="gb" type="button">Continue with Google</button></div>';say(msg||'');$('#gb').onclick=go;}
const ERR={'auth/popup-closed-by-user':'The Google window was closed.','auth/cancelled-popup-request':'The Google window was closed.','auth/popup-blocked':'The browser blocked the Google window. Allow pop-ups for this site, then try again.','auth/network-request-failed':'No connection.','auth/unauthorized-domain':'This address is not allowed to sign in yet.'};
async function go(){if(busy)return;if(!auth){say('One moment, still loading. Try again.');boot().catch(()=>{});return;}busy=true;
 try{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await auth.signInWithPopup(p);}catch(e){say(ERR[e.code]||'Sign-in did not work. Try again in Chrome.');return;}await enter();}finally{busy=false;}}
const wipe=()=>tx('readwrite',s=>s.clear()).catch(()=>{});
/* progress on a device belongs to one account: another account on the same device gets its own copy, never a mix */
function own(u){const L=localStorage,K=OGL.KEY;try{const was=L.getItem('s1-uid');if(was===u.uid)return false;if(!was&&u.uid===S1OWNER){L.setItem('s1-uid',u.uid);return false;}const o=L.getItem(K);if(o)L.setItem(K+'@'+(was||S1OWNER),o);
  const n=L.getItem(K+'@'+u.uid);n?L.setItem(K,n):L.removeItem(K);L.removeItem(K+'@'+u.uid);L.removeItem('s1-cloud');L.setItem('s1-uid',u.uid);return true;}catch(e){return false;}}
let off=null;
function wait(x){const u=auth.currentUser,no=x&&x.ok===false;gate();const d=$('#gate div');d.innerHTML=`<h1>Step 1</h1><p>${no?'The owner did not approve this account.':'Your request was sent. The page opens by itself as soon as the owner approves it.'}</p><p id="gm" role="status"></p><button class="btn gh" id="gx" type="button">Use another account</button>`;say(u.email);$('#gx').onclick=async()=>{if(off){off();off=null;}await auth.signOut();gate('');};}
async function knock(u){const r=ask(u);let s;try{s=await r.get({source:'server'});}catch(e){say('Could not reach the server. Check your connection, then reload the page.');return;}
 if(!s.exists){await r.set({email:u.email,name:u.displayName||'',at:firebase.firestore.FieldValue.serverTimestamp(),ok:null});if(S1MAIL)u.getIdToken().then(t=>fetch(S1MAIL,{method:'POST',mode:'no-cors',body:t})).catch(()=>{});}
 wait(s.exists?s.data():null);if(off)off();off=r.onSnapshot(z=>{if(!z.exists)return;if(z.data().ok===true){off();off=null;enter();}else wait(z.data());},()=>{});}
async function enter(){const u=auth.currentUser;say('Opening…');let r;try{r=await remote();}catch(e){if(e.code!=='permission-denied'){say('Could not reach your account. Check your connection, then try again.');return;}await wipe();return knock(u);}
 if(!r){say('No lessons are stored yet.');return;}put('index',r);if(own(u)){location.reload();return;}open_(r);}
async function start(){const c=await get('index');try{localStorage.removeItem('s1-key');}catch(e){}
 if(c){open_(c);}else gate('Opening…');
 try{await boot();const u=await user();if(!opened){if(u)await enter();else say('');return;}
  if(!u){await wipe();location.reload();return;}
  let r;try{r=await remote();}catch(e){if(e.code==='permission-denied'){await wipe();location.reload();}return;}
  if(own(u)){location.reload();return;}
  if(r&&r.v!==R.v){await put('index',r);if(!$('.doc'))location.reload();else OGL.toast('The lessons were updated. Reload the page to see them.');}}
 catch(e){if(!opened)say('Sign-in could not load. Check your connection, then reload the page.');}}
/* ---- the owner's list: who asked, who may open ---- */
const people=()=>db.collection('access').get().then(q=>q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ok===null?0:1)-(b.ok===null?0:1))),answer=(id,ok)=>db.collection('access').doc(id).update({ok}),watch=f=>db.collection('access').where('ok','==',null).onSnapshot(q=>f(q.size),()=>{});
/* ---- used when a chapter is added or changed: parts first, the list last, so a reader never meets half a chapter ---- */
async function publish(meta,d){await boot();const r=await remote()||{idx:[],ch:{}},v=Date.now(),t=JSON.stringify(d),n=Math.ceil(t.length/PART),was=r.ch[d.id];
 for(let i=0;i<n;i++)await box().doc(PRE+d.id+'-'+v+'-'+i).set({d:t.slice(i*PART,(i+1)*PART)});
 const k=r.idx.findIndex(x=>x.id===d.id);if(k<0)r.idx.push(meta);else r.idx[k]=meta;r.ch[d.id]={v,n,old:was?{v:was.v,n:was.n}:null};r.v=v;await box().doc(PRE+'index').set({d:JSON.stringify(r)});
 if(was&&was.old)for(let i=0;i<was.old.n;i++)await box().doc(PRE+d.id+'-'+was.old.v+'-'+i).delete().catch(()=>{});return{v,n,size:t.length};}
window.S1={start,boot,publish,people,answer,watch,get mine(){return mine();},get auth(){return auth;},get db(){return db;},lock:()=>tx('readwrite',s=>s.clear()).catch(()=>{})};
})();
