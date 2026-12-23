/* Optional Google sign-in and sync. The web config is public by design; the database rules let each account reach only its own data.
   Cloud layout: users/{uid} {learn: progress without marks, pg:{lecture: time}} · users/{uid}/p/{lecture} {ann} · users/{uid}/img/{id} {d} */
addEventListener('s1-auth',function(){'use strict';
const{$,esc,toast,merge,save}=OGL,btn=$('#acct'),CK='s1-cloud';let auth,db,user=null,un=null,tm=null,msg='',ready=null,busy=false;
const boot=()=>ready=ready||S1.boot().then(()=>{auth=S1.auth;db=S1.db;auth.onAuthStateChanged(state);}).catch(e=>{ready=null;throw e;});
const doc=()=>db.collection('users').doc(user.uid),J=t=>{try{return JSON.parse(t||'{}');}catch(e){return{};}};
/* what this device already sent or received, per lecture */
let seen={};const loadSeen=()=>{const x=J(localStorage.getItem(CK));seen=x.uid===user.uid?x.pg||{}:{};},keep=()=>{try{localStorage.setItem(CK,JSON.stringify({uid:user.uid,pg:seen}));}catch(e){}};
const pageOf=n=>n.b?n.b.split('.')[0]:null;function groups(){const G={};for(const i in OGL.S.ann){const n=OGL.S.ann[i],p=pageOf(n)||OGL.S.ann[i].pg||'_';(G[p]=G[p]||{})[i]=n;}return G;}
const newest=o=>Math.max(0,...Object.values(o).map(n=>n.u||0));
const inapp=/FBAN|FBAV|Instagram|WhatsApp|Telegram|Line\/|; wv\)/i.test(navigator.userAgent);
async function push(){if(!user)return;if(busy){again();return;}busy=true;const me=user;try{const G=groups(),dirty=Object.keys(G).filter(p=>newest(G[p])>(seen[p]||0)),up={};
  for(const p of dirty){const r=doc().collection('p').doc(p);await db.runTransaction(async t=>{const s=await t.get(r);if(s.exists)merge(OGL.S,{ann:J(s.data().ann)});const g=groups()[p];up[p]=newest(g);t.set(r,{ann:JSON.stringify(g)});});}
  await db.runTransaction(async t=>{const r=doc(),s=await t.get(r);if(s.exists)merge(OGL.S,J(s.data().learn));const{ann,...rest}=OGL.S,pg={...((s.data()||{}).pg||{})};for(const p in up)pg[p]=Math.max(pg[p]||0,up[p]);t.set(r,{learn:JSON.stringify(rest),pg,updated:firebase.firestore.FieldValue.serverTimestamp()});});
  if(me===user){for(const p in up)seen[p]=up[p];keep();save(true);msg='Saved to your account at '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'.';show();}}
 catch(e){msg='Could not reach your account just now. Everything is safe on this device and will be sent later.';show();clearTimeout(tm);tm=setTimeout(push,30000);}busy=false;}
const again=()=>{clearTimeout(tm);tm=setTimeout(push,1800);};addEventListener('ogl-save',()=>{if(user)again();});addEventListener('online',()=>user&&push());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&user&&tm){clearTimeout(tm);push();}});
async function pull(s){const x=s.data()||{};let ch=merge(OGL.S,J(x.learn));for(const p in x.pg||{})if(x.pg[p]>(seen[p]||0)){const g=await doc().collection('p').doc(p).get();if(g.exists&&merge(OGL.S,{ann:J(g.data().ann)}))ch=true;seen[p]=x.pg[p];}keep();if(ch){save(true);OGL.refresh();}}
OGL.cloudImg=async k=>{if(!user)return null;const s=await doc().collection('img').doc(k).get();return s.exists?s.data().d:null;};
OGL.pushImg=async(k,d)=>{if(user)try{await doc().collection('img').doc(k).set({d});}catch(e){}};
async function pics(){for(const n of OGL.list().filter(n=>n.k==='m')){const d=await OGL.imgGet(n.f).catch(()=>0);if(d){const r=doc().collection('img').doc(n.f),s=await r.get().catch(()=>0);if(s&&!s.exists)OGL.pushImg(n.f,d);}}}
function state(u){const first=u&&!user;user=u;if(un){un();un=null;}btn.classList.toggle('in',!!u);btn.textContent=u?(u.displayName||u.email).split(' ')[0].slice(0,12):'Sign in';
 try{u?localStorage.setItem('s1-in','1'):localStorage.removeItem('s1-in');}catch(e){}
 if(u){loadSeen();if(first)push().then(pics);un=doc().onSnapshot(s=>{if(!s.metadata.hasPendingWrites&&s.exists)pull(s).catch(()=>{});},()=>{});}show();}
function show(){const m=$('#am');if(!m)return;$('.mb',m).innerHTML=user?`<h2>Your account</h2><p>Signed in as ${esc(user.email)}</p><p style="color:var(--mu)">${esc(msg||'Your progress, notes, highlights and drawings are kept in your account.')}</p><div class="row"><button class="btn gh" data-o>Sign out</button><button class="btn" data-c>Close</button></div>`
 :`<h2>Keep your work on every device</h2><p>Sign in with Google and your progress, notes, highlights and drawings follow you to your phone, tablet and laptop. Without an account they stay on this device only.</p>${inapp?'<p><b>Google does not allow sign-in inside WhatsApp or Telegram. Open this page in Chrome or Safari first.</b></p>':''}<p id="ae" style="color:var(--red)"></p><div class="row"><button class="btn" data-g>Continue with Google</button><button class="btn gh" data-c>Not now</button></div>`;
 $('[data-c]',m).onclick=()=>m.remove();const g=$('[data-g]',m),o=$('[data-o]',m);
 if(o)o.onclick=()=>auth.signOut().then(()=>S1.lock()).then(()=>location.reload());
 if(g){const err=t=>{const e=$('#ae');if(e)e.textContent=t;};boot().catch(()=>err('Sign-in could not load. Check your connection.'));
  g.onclick=()=>{if(!auth){err('One moment, still loading. Try again.');return;}const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});auth.signInWithPopup(p).then(()=>{m.remove();toast('Signed in. Your work is being saved to your account.');}).catch(e=>err({'auth/popup-closed-by-user':'The Google window was closed.','auth/cancelled-popup-request':'The Google window was closed.','auth/popup-blocked':'The browser blocked the Google window. Allow pop-ups for this site, then try again.','auth/network-request-failed':'No connection.','auth/unauthorized-domain':'This address is not allowed to sign in yet.'}[e.code]||'Sign-in did not work. Try again in Chrome or Safari.'));};}}
btn.onclick=()=>{const m=document.createElement('div');m.className='modal noann';m.id='am';m.innerHTML='<div class="mb"></div>';m.onclick=e=>{if(e.target===m)m.remove();};document.body.appendChild(m);show();};
boot().catch(()=>{});
},{once:true});
