/* Step 1: router, pages, saved state. State key obg-learn-v1 must never be renamed; page and section ids are permanent. */
(function(){'use strict';
const KEY='s1-learn-v1',BANK='#';
const V=(document.currentScript.src.split('v=')[1]||'');
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const app=$('#app');let IDX=[];const D={},wait={};
/* ---- state: every item carries u (time), so two devices merge item by item ---- */
const blank=()=>({v:1,done:{},rev:{},ann:{},sh:{},pos:{},srs:{},qz:{},last:null});let S=blank();
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));return x&&x.v===1?Object.assign(blank(),x):blank();}catch(e){return blank();}};
function merge(a,b){let ch=false;for(const k of['done','rev','ann','sh','pos','srs','qz'])for(const i in(b[k]||{})){const x=a[k][i],y=b[k][i];if(!x||(y.u||0)>(x.u||0)){a[k][i]=y;ch=true;}}
 if(b.last&&(!a.last||b.last.u>a.last.u)){a.last=b.last;ch=true;}return ch;}
S=read();let warned=0;
/* old section bookmarks become revisit marks */
for(const k in S.rev)if(S.rev[k].on&&!S.ann['rv-'+k])S.ann['rv-'+k]={id:'rv-'+k,k:'r',b:k,sec:k.split('.')[1],x:'',t:S.rev[k].u,u:S.rev[k].u};
function save(quiet){merge(S,read());try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){if(!warned++)toast('This browser is not letting the site save. Free some space or leave private mode.');}
 if(!quiet)dispatchEvent(new Event('ogl-save'));}
addEventListener('storage',e=>{if(e.key===KEY&&merge(S,read()))refresh();});
const on=(k,i)=>!!(S[k][i]&&S[k][i].on);
function flip(k,i){S[k][i]={on:!on(k,i),u:Date.now()};save();return on(k,i);}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600);}
/* ---- data ---- */
window.OGL={index:a=>{IDX=a;route();},add:d=>{D[d.id]=d;},get S(){return S;},save,merge,read,toast,esc,$,$$,KEY,refresh,load,get IDX(){return IDX;},D,pct,on,flip,zoomSrc,get mode(){return mode;},get cur(){return cur;},get from(){return from||(S.last?{id:S.last.p,h:'#/l/'+S.last.p}:null);},backBtn(){const f=OGL.from,l=f&&IDX.find(x=>x.id===f.id);return l?`<a class="btn gh sm bkb" data-back href="${esc(f.h||'#/l/'+f.id)}">← Back to ${esc(l.short)}</a>`:'';}};
function load(id){if(D[id])return Promise.resolve(D[id]);return wait[id]=wait[id]||new Promise((ok,no)=>{OGL.fetchCh(id).then(()=>ok(D[id])).catch(()=>{delete wait[id];no();});});}
const core=l=>l.s.filter(s=>s[0]!=='credits'&&s[0]!=='quick');
const shK=(l,i)=>l.id+'.'+l.sh[i],shDone=l=>l.sh?l.sh.filter((_,i)=>on('sh',shK(l,i))).length/l.sh.length:0;
function pct(l){const c=core(l);return Math.round(100*c.filter(s=>on('done',l.id+'.'+s[0])).length/c.length);}
/* ---- home ---- */
const card=l=>{const p=pct(l),sh=shDone(l);return `<div class="lec"><a class="cov" href="#/l/${l.id}" aria-label="${esc(l.title)}"></a><div class="pic" style="background-image:url(img/${l.img}.jpg)"></div><b class="no">${l.no}</b><div class="tx"><span class="grp">${esc(HV==='doc'?l.group:l.doc)}</span><h3>${esc(l.title)}</h3><p>${esc(l.sub)}</p><div class="bar"><i style="width:${p}%"></i></div><div class="m"><small>${p?p+'% read':'Full lecture'} · ${l.min} min</small>${l.nm?`<a href="#/l/${l.id}/notes">Notes ${l.nm} min</a>`:''}<a href="#/l/${l.id}/short">${sh===1?'✓ Essentials done':sh?'Continue essentials':'Short '+l.sm+' min'}</a></div></div></div>`;};
function lecs(L){const cx=HV==='cx';if(cx)L=IDX.filter(x=>x.kind==='topic').map(x=>({...x,cx:cxg(x.id)}));const by=HV==='no'?[]:cx?[...CXG.map(g=>g[0]),'More'].filter(g=>L.some(l=>l.cx===g)):[...new Set(L.map(l=>l[HV]))];if(!by.includes(HG))HG='';const n=g=>L.filter(l=>l[HV]===g).length;
 $('#lx').innerHTML=`<div class="seg hv" role="group" aria-label="Arrange the lectures">${HVS.map(v=>`<button type="button" data-v="${v[0]}" class="${v[0]===HV?'on':''}" aria-pressed="${v[0]===HV}">${v[1]}</button>`).join('')}</div>`+(cx?'<p class="cxp">Choose what the patient says. One short page: what to ask, what to look for, what to do.</p>':'')
  +(by.length?`<div class="hgr" role="group" aria-label="Choose">${['',...by].map(g=>`<button type="button" data-g="${esc(g)}" aria-pressed="${g===HG}"><b>${g?esc(g):'All'}</b><small>${g?n(g):L.length} ${(cx?'complaint':'lecture')+((g?n(g):L.length)===1?'':'s')}</small></button>`).join('')}</div>`:'')
  +(by.length?by.filter(g=>!HG||g===HG).map(g=>`<section class="hg"><h3>${esc(g)}</h3><div class="${cx?'cmp':'lecs'}">${L.filter(l=>l[HV]===g).map(cx?cxc:card).join('')}</div></section>`).join(''):`<div class="lecs">${L.map(card).join('')}</div>`);
 $$('#lx .hv button').forEach(b=>b.onclick=()=>{HV=b.dataset.v;HG='';if(location.hash==='#/complaints')history.replaceState(null,'','#/');try{localStorage.setItem('s1-home',HV);}catch(e){}lecs(IDX.filter(x=>x.kind!=='topic'));});$$('#lx .hgr button').forEach(b=>b.onclick=()=>{HG=b.dataset.g;const x=$('#lx .hgr').scrollLeft;lecs(L);$('#lx .hgr').scrollLeft=x;});}
let HG='',HV='doc';try{HV=localStorage.getItem('s1-home')||'doc';}catch(e){}
const HVS=[['doc','By doctor'],['group','By subject'],['no','By number'],['cx','By complaint']];
const CXG=[['Early pregnancy','early vomit booking normal rash rhneg twins'],['Later pregnancy','late bp fit itch urine breath leg sugar moves small noheart'],['Labour and birth','labour water preterm overdue'],['After the birth','postbleed fever mood breast'],['Periods and bleeding','heavy noperiod pain postcoital pmb'],['Other gynaecology','conceive method sudden cyst discharge ulcer vulva leak lump']];
const cxg=id=>(CXG.find(g=>g[1].split(' ').includes(id))||['More'])[0],cxc=l=>`<a href="#/l/${l.id}"><b>${esc(l.title)}</b><span>${esc(l.sub)}</span></a>`;
function home(){const la=S.last&&IDX.find(x=>x.id===S.last.p),ls=la&&la.s.find(s=>s[0]===S.last.s);
 app.innerHTML=`<div class="hero"><div><h1>Step 1, explained from zero.</h1><p>The order of First Aid, with the explanation it leaves out.</p></div><div class="r"><form class="sbox" id="hs"><span aria-hidden="true">🔍</span><input type="search" placeholder="Search everything" aria-label="Search everything" enterkeyhint="search"></form>${la?`<a class="cont" href="#/l/${la.id}/${S.last.s}"><span><small>Continue where you stopped</small><b>${esc(la.short)}${ls?': '+esc(ls[1]):''}</b></span><b aria-hidden="true">→</b></a>`:''}</div></div>
 ${[...new Set(IDX.map(l=>l.group))].map(g=>`<div class="hsec"><h2>${esc(g)}</h2></div>`+IDX.filter(l=>l.group===g).map(l=>`<h3><a href="#/l/${l.id}">${esc(l.title)}</a> <small style="color:var(--mu)">First Aid ${l.fa} · ${pct(l)}% read</small></h3><p>${esc(l.sub)}</p><div class="tiles">${[['','Learn from zero','You never studied it, or forgot it. '+l.min+' min'],['/notes','First Aid companion','The book line by line. Tap a line for its meaning'],['/quick','Rapid review','You know it. The lines and numbers to say'],['/cards','Flashcards',l.nc+' cards, spaced over days'],['/practice','Practice',l.nq+' questions, every choice explained']].map(t=>`<a class="tile" href="#/l/${l.id}${t[0]}"><b>${t[1]}</b><span>${t[2]}</span></a>`).join('')}</div>`).join('')).join('')}
 <div class="hsec"><h2>Your work</h2></div><div class="tiles"><a class="tile" href="#/weak"><b>Weak points</b><span>What you got wrong, and where it is explained</span></a><a class="tile" href="#/notes"><b>My notes</b><span>Notes, highlights and parts to revisit</span></a></div>`;
 $('#hs').onsubmit=e=>{e.preventDefault();location.hash='#/search/'+encodeURIComponent(e.target.querySelector('input').value.trim());};}
/* ---- lecture ---- */
let cur=null,mode='',recall=false,obs=null;
/* ---- the exact place in each lecture, so going to My notes, search or the bank and back never starts from the top ---- */
let P={},ret=false,here='',link=0,from=null;try{P=JSON.parse(sessionStorage.getItem('s1x-place'))||{};}catch(e){}if('scrollRestoration' in history)history.scrollRestoration='manual';
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){link=Date.now();if(a.hasAttribute('data-back'))ret=true;}},true);
function spot(){const T=130;for(const c of $$('.doc [data-b]')){const r=c.getBoundingClientRect();if(r.bottom<T||!r.height)continue;const K=[...c.children],i=K.findIndex(k=>{const q=k.getBoundingClientRect();return q.height&&q.bottom>T;});if(i<0)continue;const q=K[i].getBoundingClientRect();return{b:c.dataset.b,i,f:(T-q.top)/q.height};}return null;}
function keepPlace(){if(!cur||!$('.doc')||OGL.touring)return;const o=P[cur+'|'+mode]={h:here,y:scrollY,s:scrollY>60?spot():null,sh:shOpen,dp:shDeep};from={id:cur,h:here};try{sessionStorage.setItem('s1x-place',JSON.stringify(P));}catch(e){}return o;}
addEventListener('pagehide',keepPlace);
function back(o){const g=()=>{if(!o.s){scrollTo(0,o.y||0);return;}const c=$(`[data-b="${o.s.b}"]`),k=c&&c.children[o.s.i];if(!k)return;const r=k.getBoundingClientRect();scrollTo(0,scrollY+r.top+o.s.f*r.height-130);};g();let y=scrollY,n=0;const t=setInterval(()=>{if(++n>4||Math.abs(scrollY-y)>3){clearInterval(t);return;}g();y=scrollY;},180);}
let first=true;
async function lecture(id,sec){
 const meta=IDX.find(x=>x.id===id);if(!meta){home();return;}
 if(!D[id]){app.innerHTML='<p class="empty">Opening the chapter…</p>';try{await load(id);}catch(e){app.innerHTML='<p class="empty">The lecture did not load. Check your connection. <button class="btn sm" onclick="location.reload()">Try again</button></p>';return;}}
 if(!location.hash.startsWith('#/l/'+id))return;
 const same=cur===id&&$('.doc');cur=id;const d=D[id];
 let want=sec==='cards'||sec==='practice'?sec:sec==='quick'||sec==='short'?sec:sec==='notes'||/^nt-/.test(sec||'')?'notes':'study';if((want==='notes'&&!d.notes)||(want==='quick'&&!d.s.some(s=>s.id==='quick'))||(want==='short'&&!d.short_))want='study';
 const ch=want!==mode||!same;const pl=P[id+'|'+want],bk=ch&&pl&&(ret||(!first&&Date.now()-link>600)||first&&pl.h===location.hash||!sec||['quick','short','notes','cards','practice'].includes(sec));ret=false;first=false;if(ch){if(bk&&want==='short'){shOpen=pl.sh;shDeep=pl.dp;}mode=want;draw(d,meta);}
 if(bk)back(pl);else if(sec&&!['quick','short','notes','cards','practice'].includes(sec))jump(sec);else if(ch){const p=S.pos[id];if(!same&&want==='study'&&!sec&&p&&d.s.findIndex(s=>s.id===p.s)>0&&meta.kind!=='topic'){jump(p.s);toast('Opened where you stopped.');}else scrollTo(0,0);}
}
function jump(sec){const e=document.getElementById('s-'+sec);if(e){e.scrollIntoView();setTimeout(()=>{if(Math.abs(e.getBoundingClientRect().top-58)>40)e.scrollIntoView();},350);}}
/* ---- text size of the reading area only; bars and menus stay as they are ---- */
let Z=1;try{Z=Math.min(1.8,Math.max(.6,+localStorage.getItem('s1-z')||1));}catch(e){}
const setZ=()=>document.documentElement.style.setProperty('--rz',Z);setZ();
function zoomText(k){const top=130,B=$$('.doc [data-b]>*,.doc h2').filter(e=>e.offsetHeight),e=B.find(x=>x.getBoundingClientRect().bottom>top),r=e&&e.getBoundingClientRect(),f=r&&(top-r.top)/r.height;Z=k?Math.min(1.8,Math.max(.6,Math.round((Z+k*.1)*10)/10)):1;try{localStorage.setItem('s1-z',Z);}catch(x){}const de=document.documentElement;de.style.overflowAnchor='none';setTimeout(()=>{de.style.overflowAnchor='';},400);setZ();$$('.zv').forEach(v=>v.textContent=Math.round(Z*100)+'%');if(e&&scrollY>40){const q=e.getBoundingClientRect();scrollBy(0,q.top+f*q.height-top);}}
const MD=[['','study','Learn'],['/notes','notes','Companion'],['/quick','quick','Review'],['/cards','cards','Cards'],['/practice','practice','Practice']];
const modes=d=>`<div class="modes noann mf"><div class="seg">${MD.map(m=>`<a href="#/l/${d.id}${m[0]}" ${m[1]==='study'?'data-mode="study"':''} class="${mode===m[1]?'on':''}">${m[2]}</a>`).join('')}</div><div class="zm sp" role="group" aria-label="Text size"><button type="button" data-zm="-1" title="Smaller text" aria-label="Smaller text">A−</button><button type="button" data-zm="0" class="zv" title="Back to normal size">${Math.round(Z*100)}%</button><button type="button" data-zm="1" title="Bigger text" aria-label="Bigger text">A+</button></div>${mode!=='short'?'<button type="button" class="tg fd" id="fd" title="Find in this chapter" aria-label="Find in this chapter"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button>':''}<button type="button" class="tg vw" id="rdm"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg></button><button type="button" class="tg vw" id="fsm" hidden></button>${mode==='study'||mode==='notes'?'<button class="tg toc" id="toc" aria-label="Contents">☰</button>':''}</div>`;
/* ---- Short on time: essentials first, then deeper only if she or he wants ---- */
let shOpen=null,shDeep=false;
function drawShort(d,meta){const ids=Object.keys(d.short_),k=i=>d.id+'.'+i,isD=i=>on('sh',k(i)),n=ids.filter(isD).length,all=n===ids.length;
 if(!shOpen||!ids.includes(shOpen))shOpen=ids.find(i=>!isD(i))||null;const left=Math.max(1,Math.round((ids.length-n)*meta.sm/ids.length)),read=ids.filter(i=>on('done',k(i))).length,rest=meta.s.filter(s=>s[0]!=='credits'&&s[0]!=='quick'&&!on('done',k(s[0])));
 const card=(i,x)=>{const c=d.short_[i],t=d.s.find(s=>s.id===i).t,o=shOpen===i;if(!o)return `<button class="shr ${isD(i)?'ok':''}" data-sh="${i}"><i>${x+1}</i><span>${esc(t)}</span></button>`;const ck=shDeep&&(()=>{const e=document.createElement('div');e.innerHTML=d.s.find(s=>s.id===i).h;return $$('.chk',e).slice(0,1).map(z=>z.outerHTML).join('');})();
  return `<section class="shc" id="sh-${i}"><h2><i>${x+1}</i><span>${esc(t)}</span></h2><div data-b="${d.id}.sh-${i}"><p class="big">${c.L}</p>${c.W?`<details class="dd" ${shDeep?'open':''}><summary>Why?</summary><p>${c.W}</p></details>`:''}${c.M?`<details class="dd" ${shDeep?'open':''}><summary>One more thing worth knowing</summary><p>${c.M}</p></details>`:''}</div>${ck||''}<details class="dd full" data-full="${i}"><summary>Show the full part</summary><div class="fp"></div></details><div class="row noann"><button class="btn" data-got="${i}">${isD(i)?'Close':x===ids.length-1||n===ids.length-1?'Got it, finish':'Got it, next'}</button></div></section>`;};
 const end=all&&!shOpen?`<div class="fin"><h2>You have the essentials.</h2><p>You covered the most important points of all ${ids.length} parts. If you have to stop here, this is what matters most.</p><div class="opt">${shDeep?'':`<button data-deep><b>Go one step deeper</b><span>The same parts with the reasons, one more fact and a question each. About ${Math.round(meta.sm*1.2)} min.</span></button>`}<a href="#/l/${d.id}/quick"><b>Test yourself</b><span>The numbers, and what past papers keep asking.</span></a>${rest.length?`<a href="#/l/${d.id}/${rest[0][0]}"><b>Read the full lecture</b><span>${read?`${rest.length} parts left. You already read ${read}.`:'Now that you know the outline, it goes faster.'}</span></a>`:''}<a href="#/"><b>Next lecture</b><span>Take the essentials of another one.</span></a></div></div>`:'';
 app.innerHTML=`<article class="doc shd"><div class="crumb noann"><a href="#/">Home</a> › ${esc(meta.group)}</div><h1>${esc(d.title)}</h1>${modes(d)}<div class="prg noann"><div class="bar"><i style="width:${Math.round(100*n/ids.length)}%"></i></div><small>${all?`Essentials done${read?` · ${read} full parts read`:''}`:n?`${n} of ${ids.length} done · about ${left} min left`:`${ids.length} short parts · about ${left} min`}</small></div>${n||all?'':'<p class="lead" style="margin:14px 0 4px">Only what you cannot go to the exam without. Open more under any part if you feel like it, or just press on.</p>'}${end}<div class="shl">${ids.map(card).join('')}</div>${all&&shOpen===null?`<div class="acts noann"></div>`:''}</article>`;
 document.title=d.short+' · essentials';$$('[data-full]').forEach(x=>x.addEventListener('toggle',()=>{const f=$('.fp',x);if(x.open&&!f.firstChild){const s=d.s.find(z=>z.id===x.dataset.full);f.innerHTML=`<div data-b="${d.id}.${s.id}">${s.h}</div><div class="sf noann"><button class="ck ${on('done',k(s.id))?'on':''}" data-done="${k(s.id)}">${on('done',k(s.id))?'✓ Read':'Mark as read'}</button></div>`;OGL.paint&&OGL.paint();}}));dispatchEvent(new Event('ogl-draw'));}
function draw(d,meta){
 const topic=meta.kind==='topic',nt=mode==='notes',cs=nt?d.notes:d.s.filter(s=>s.id!=='credits'&&s.id!=='quick'),qk=d.s.find(s=>s.id==='quick'),cr=d.s.find(s=>s.id==='credits');
 const L=IDX.filter(x=>x.kind!=='topic'),nx=L[L.findIndex(x=>x.id===d.id)+1];
 const sect=(s,i)=>{const k=d.id+'.'+s.id;return `<section class="s" id="s-${s.id}" data-s="${s.id}"><h2><i class="noann">${i+1}</i><span>${esc(s.t)}</span></h2><div data-b="${k}">${s.h}</div><div class="sf noann"><button class="ck ${on('done',k)?'on':''}" data-done="${k}">${on('done',k)?'✓ Read':'Mark as read'}</button><button class="ck rv" data-rvs="${k}">⚑ Revisit later</button>${s.f?`<a class="ck fx" href="#/l/${d.id}/${s.f}">Explained in full</a>`:''}</div></section>`;};
 let body;if(mode==='cards'||mode==='practice'){$('#tools').hidden=true;OGL[mode](d,modes(d));return;}
 if(mode==='quick'&&qk){const t=document.createElement('div');t.innerHTML=cs.map(s=>s.h).join('');const ck=$$('.chk',t);
  body=`<section class="s" id="s-quick"><h2><span>${esc(qk.t)}</span></h2><div data-b="${d.id}.quick">${qk.h}</div></section>${ck.length?`<section class="s" id="s-self"><h2><span>Test yourself: ${ck.length} short questions</span></h2><div data-b="${d.id}.qself">${ck.map(x=>x.outerHTML).join('')}</div></section>`:''}`;}
 else body=(nt?'':`<div class="intro" data-b="${d.id}.intro">${d.intro}</div>`)+cs.map(sect).join('');
 const from=meta.from?meta.from.split(',').map(x=>IDX.find(y=>y.id===x)).filter(Boolean):[];
 app.innerHTML=`<div class="lay"><aside class="side noann" id="side"><div class="sdh"><button type="button" id="sd" aria-controls="side"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M9.5 5v14"/></svg></button><b class="h">${topic?'On this page':'In this chapter'}</b></div>${cs.map((s,i)=>`<a href="#/l/${d.id}/${s.id}" data-t="${s.id}" class="${on('done',d.id+'.'+s.id)?'done':''}"><i>${i+1}</i><span>${esc(s.t)}</span></a>`).join('')}</aside>
 <article class="doc ${recall?'recall':''}"><div class="crumb noann"><a href="#/">Home</a> › ${topic?'<a href="#/complaints">By complaint</a>':esc(meta.group)}</div><h1>${esc(d.title)}</h1><p class="lead">${esc(d.sub)}</p>
 ${modes(d)}<div class="acts noann"><button class="tg ${recall?'on':''}" id="rc" aria-pressed="${recall}">${recall?'Show words':'Hide key words'}</button><button class="tg" id="fsa" type="button" hidden>Full screen</button></div>
 ${topic||mode==='quick'?'':`<div class="key noann"><span><em class="st">Red</em> must know</span><span style="color:var(--gry)">Grey box: extra</span></div>`}
 ${body}
 <div class="after noann"><h2>Now practise</h2><div class="row"><a class="btn" href="#/l/${d.id}/practice">${d.qs.length} questions</a><a class="btn gh" href="#/l/${d.id}/cards">${d.cards.length} flashcards</a></div><h3>Where to solve more: the exact filters</h3><div class="tiles">${d.banks.map(b=>`<div class="tile"><b>${b[0]}</b><ol>${b[2].map(x=>`<li>${x}</li>`).join('')}</ol><a class="btn sm" target="_blank" rel="noopener" href="${b[1]}">Open ${b[0]}</a></div>`).join('')}</div><p><small>${d.bnote}</small></p>${nx?`<p style="margin:16px 0 0">Next: <a href="#/l/${nx.id}">${esc(nx.title)}</a></p>`:''}</div>
 ${cr?`<details class="cred"><summary>${esc(cr.t)}</summary><div>${cr.h}</div></details>`:''}</article></div>`;
 document.title=d.short+' · Step 1';spy();dispatchEvent(new Event('ogl-draw'));
}
function spy(){if(obs)obs.disconnect();if(mode!=='study'&&mode!=='notes')return;const vis={};
 obs=new IntersectionObserver(es=>{es.forEach(e=>vis[e.target.dataset.s]=e.isIntersecting);const f=$$('section.s').find(s=>vis[s.dataset.s]);if(!f)return;const id=f.dataset.s;
  $$('.side a').forEach(a=>a.classList.toggle('on',a.dataset.t===id));
  if(!OGL.touring&&scrollY>200&&(!S.last||S.last.p!==cur||S.last.s!==id)){S.last={p:cur,s:id,u:Date.now()};if(mode==='study')S.pos[cur]={s:id,u:Date.now()};save();}},{rootMargin:'-215px 0px -55% 0px'});
 $$('section.s').forEach(s=>obs.observe(s));}
function reS(i){drawShort(D[cur],IDX.find(x=>x.id===cur));const e=i&&document.getElementById('sh-'+i);if(e){const t=e.getBoundingClientRect().top;scrollBy(0,t-130);}else scrollTo(0,0);}
/* ---- the list of parts can be hidden on a wide screen; the same button brings it back ---- */
let sideOff=false;try{sideOff=localStorage.getItem('s1-side')==='0';}catch(e){}
function setSide(){document.documentElement.classList.toggle('noside',sideOff);const b=$('#sd');if(b){b.title=sideOff?'Show the list of parts':'Hide the list of parts';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',!sideOff);}}
function flipSide(){const top=130,e=$$('.doc [data-b]>*,.doc h2').find(x=>x.offsetHeight&&x.getBoundingClientRect().bottom>top),r=e&&e.getBoundingClientRect(),f=r&&(top-r.top)/r.height;sideOff=!sideOff;try{localStorage.setItem('s1-side',sideOff?'0':'1');}catch(x){}setSide();if(e&&scrollY>40){const q=e.getBoundingClientRect();scrollBy(0,q.top+f*q.height-top);}dispatchEvent(new Event('resize'));}
setSide();addEventListener('ogl-draw',setSide);
function toc(o){const s=$('#side');if(!s)return;s.classList.toggle('open',o);$$('.scrim').forEach(x=>x.remove());if(o){const c=document.createElement('div');c.className='scrim';c.onclick=()=>toc(false);document.body.appendChild(c);}}
document.addEventListener('click',e=>{const t=e.target,b=q=>t.closest(q);let x;
 if(x=b('[data-done]')){const o=flip('done',x.dataset.done);x.classList.toggle('on',o);x.textContent=o?'✓ Read':'Mark as read';const s=x.dataset.done.split('.')[1],a=$(`.side a[data-t="${s}"]`);if(a){a.classList.toggle('done',o);}return;}
 if(x=b('[data-sh]')){shOpen=x.dataset.sh;reS(shOpen);return;}
 if(x=b('[data-got]')){const i=x.dataset.got,key=cur+'.'+i,ids=Object.keys(D[cur].short_);if(!on('sh',key))flip('sh',key);shOpen=ids.slice(ids.indexOf(i)+1).find(z=>shDeep||!on('sh',cur+'.'+z))||(shDeep?null:ids.find(z=>!on('sh',cur+'.'+z)))||null;reS(shOpen);return;}
 if(b('[data-deep]')){shDeep=true;shOpen=Object.keys(D[cur].short_)[0];reS(shOpen);return;}
 if(x=b('[data-zm]')){zoomText(+x.dataset.zm);return;}
 if(b('#pdf')){OGL.printBox();return;}
 if(b('#rc')){recall=!recall;$('.doc').classList.toggle('recall',recall);const r=$('#rc');r.classList.toggle('on',recall);r.textContent=recall?'Show words':'Hide key words';r.setAttribute('aria-pressed',recall);$$('.k.on').forEach(k=>k.classList.remove('on'));if(recall)toast('Key words are covered. Say the word, then tap to check.');return;}
 if(b('#toc')){toc(true);return;}
 if(b('#sd')){flipSide();return;}
 if(x=b('.side a')){toc(false);if(x.getAttribute('href')===location.hash){e.preventDefault();jump(x.dataset.t);}return;}
 if((x=b('a.go,a.btn'))&&x.getAttribute('href')===location.hash){e.preventDefault();route();return;}
 if((x=b('.recall .k'))&&!getSelection().toString()){e.preventDefault();x.classList.toggle('on');return;}
 if(x=b('img[data-zoom]')){zoom(x);return;}
 if(b('.zoom')){history.state&&history.state.z?history.back():closeZoom();return;}
});
function zoomSrc(u){const z=document.createElement('div');z.className='zoom noann';z.innerHTML=`<div><img src="${u}" alt=""></div>`;document.body.appendChild(z);history.pushState({z:1},'');}
function zoom(im){const z=document.createElement('div');z.className='zoom noann';const c=im.closest('figure').querySelector('figcaption');z.innerHTML=`<div><img src="${im.src}" alt=""><p>${c?c.innerHTML.replace(/<button.*?<\/button>/g,''):''}</p></div>`;document.body.appendChild(z);history.pushState({z:1},'');}
function closeZoom(){$$('.zoom').forEach(z=>z.remove());}
addEventListener('popstate',closeZoom);
addEventListener('keydown',e=>{if(e.key==='Escape'){toc(false);if($('.zoom'))history.back();dispatchEvent(new Event('ogl-esc'));}});
/* ---- search ---- */
const SYN=[['leak','leaking','incontinence','wet'],['smear','pap','cytology','screening'],['prolapse','bulge','descent','cystocele','rectocele'],['pee','urine','micturition','void','voiding'],['womb','uterus','uterine'],['neck of womb','cervix','cervical'],['oab','overactive bladder'],['sui','stress incontinence','stress urinary incontinence'],['uui','urge incontinence','urge urinary incontinence'],['do','detrusor overactivity'],['uds','urodynamic'],['pfmt','pelvic floor muscle training'],['tvt','tension-free vaginal tape','retropubic'],['tot','transobturator'],['hpv','human papillomavirus'],['cin','cervical intraepithelial neoplasia','dysplasia'],['scc','squamous cell carcinoma'],['figo','stage','staging'],['popq','pop-q'],['gh','genital hiatus'],['pb','perineal body'],['tvl','total vaginal length'],['gnrh','gonadotrophin-releasing hormone','gonadotropin-releasing hormone'],['pcos','polycystic ovary syndrome','stein-leventhal'],['fsh','follicle-stimulating hormone'],['lh','luteinising hormone'],['hcg','β-hcg','bhcg','pregnancy hormone','beta human chorionic gonadotropin'],['ectopic','tubal pregnancy'],['abortion','miscarriage','pregnancy loss'],['aps','antiphospholipid syndrome'],['pul','pregnancy of unknown location'],['crl','crown–rump length'],['rpl','recurrent pregnancy loss','recurrent loss'],['cais','ais','androgen insensitivity'],['mrkh','rokitansky','mayer–rokitansky–küster–hauser'],['amenorrhea','amenorrhoea','no period'],['d&c','curettage','evacuation'],['ovarian drilling','lod'],['iud','intrauterine device','coil'],['mirena','levonorgestrel intrauterine system','lng-ius'],['hrt','hormone replacement','hormone replacement therapy'],['aub','abnormal uterine bleeding'],['hmb','heavy menstrual bleeding','menorrhagia'],['pmb','postmenopausal bleeding'],['poi','pof','premature ovarian insufficiency','premature ovarian failure'],['hsg','hysterosalpingogram','hysterosalpingography'],['iui','insemination'],['ohss','ovarian hyperstimulation'],['pms','premenstrual'],['hair','hirsutism'],['amh','anti-müllerian hormone'],['menopause','climacteric','hot flushes','hot flashes'],['ocp','contraceptive pill','coc','cocp'],['ivf','in-vitro fertilisation'],['nsaid','painkiller','anti-inflammatory'],['dysmenorrhea','dysmenorrhoea','painful periods','period pain'],['dyspareunia','pain during intercourse','pain at intercourse'],['bleeding','haemorrhage','hemorrhage'],['estrogen','oestrogen'],['tumor','tumour','cancer','carcinoma'],['fibroid','leiomyoma'],['botox','botulinum'],['burch','colposuspension'],['mesh','tape','sling'],['anticholinergic','antimuscarinic','oxybutynin'],['chocolate cyst','endometrioma'],['infertility','subfertility','subfertile','conceive'],['kidney','ureter','hydronephrosis','uraemia']];
OGL.SYN=SYN;let SX=null;
async function sidx(){if(SX)return SX;await Promise.all(IDX.map(l=>load(l.id)));SX=[];const voc={};
 IDX.forEach(l=>D[l.id].s.forEach(s=>{if(s.id==='credits')return;const e=document.createElement('div');e.innerHTML=s.h.replace(/<\/(td|th|p|li|h3|summary|figcaption|div)>/g,'$& ');$$('button,svg',e).forEach(x=>x.remove());
  $$('.k,.st,h3,td:first-child',e).forEach(k=>{const w=k.textContent.trim().replace(/[.:,;]$/,'');if(w.length>3&&w.length<42&&!/^[\d<>+−-]/.test(w)){const q=w.toLowerCase();voc[q]=voc[q]||w;}});
  const tx=e.textContent.replace(/\s+/g,' ').trim();SX.push({l,s,tx,lo:tx.toLowerCase(),ti:s.t.toLowerCase()});}));SX.voc=voc;return SX;}
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c;}return p[b.length];};
const reE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const has=(t,w)=>w.length<=3?new RegExp('\\b'+reE(w)+'\\b','i').test(t):t.includes(w);
async function search(q){
 app.innerHTML=`<div class="pgw">${from?OGL.backBtn():''}<h1>Search</h1><form class="sbox"><span aria-hidden="true">🔍</span><input type="search" id="sq" placeholder="A word, a drug, a stage, an abbreviation" value="${esc(q)}" aria-label="Search" enterkeyhint="search"></form><div id="sr"><p class="empty" style="margin-top:14px">Type a word to see every section that mentions it.</p></div></div>`;
 document.title='Search · Step 1';const i=$('#sq');let t;i.closest('form').onsubmit=e=>{e.preventDefault();i.blur();};if(!q)i.focus();
 i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{history.replaceState(null,'','#/search/'+encodeURIComponent(i.value.trim()));run(i.value);},160);};if(q)run(q);}
async function run(q){q=q.trim().toLowerCase();const o=$('#sr');if(q.length<2){o.innerHTML='';return;}let X;try{X=await sidx();}catch(e){o.innerHTML='<p class="empty">Search needs a connection the first time.</p>';return;}
 if(!$('#sq')||$('#sq').value.trim().toLowerCase()!==q)return;
 const whole=SYN.find(g=>g.includes(q));let toks=whole?[q]:q.split(/\s+/).filter(w=>w.length>1);let alt={};toks.forEach(w=>{const g=SYN.find(g=>g.some(x=>x===w||(w.length>4&&x.startsWith(w))));alt[w]=g?[w,...g.filter(x=>x!==w)]:[w];});
 const score=x=>{let n=0;for(const w of toks){let b=0;alt[w].forEach((a,i)=>{const f=i?0.35:1;if(has(x.ti,a))b=Math.max(b,12*f);if(has(x.lo,a)){const c=x.lo.split(a).length-1;b=Math.max(b,(2+Math.min(c,6))*f);}});if(!b)return 0;n+=b;}return n;};
 let r=X.map(x=>[score(x),x]).filter(a=>a[0]),fix='';
 if(!r.length){const ws=new Set(X.flatMap(x=>x.lo.match(/[a-z-]{4,}/g)||[]));const c=toks.map(w=>{let b=w,m=w.length>6?3:2;ws.forEach(v=>{const d=lev(w,v);if(d<m){m=d;b=v;}});return b;});if(c.join(' ')!==toks.join(' ')){fix=c.join(' ');toks=c;alt={};c.forEach(w=>alt[w]=[w]);r=X.map(x=>[score(x),x]).filter(a=>a[0]);}}
 r.sort((a,b)=>b[0]-a[0]);
 const all=[...new Set(toks.flatMap(w=>alt[w]))].sort((a,b)=>b.length-a.length),re=new RegExp('('+all.map(a=>a.length<=3?'\\b'+reE(a)+'\\b':reE(a)).join('|')+')','gi'),hi=s=>esc(s).replace(re,'<mark>$1</mark>');
 const rel=Object.keys(X.voc).filter(v=>v!==q&&all.some(a=>has(v,a))).sort((a,b)=>a.length-b.length).slice(0,12).map(v=>X.voc[v]);
 const by={};r.forEach(a=>(by[a[1].l.id]=by[a[1].l.id]||[]).push(a[1]));
 o.innerHTML=(fix?`<p style="margin:12px 0 0">Nothing for “${esc(q)}”. Showing <b>${esc(fix)}</b>.</p>`:'')+(rel.length?`<div class="rel"><span style="align-self:center;color:var(--mu)">Related:</span>${rel.map(w=>`<button type="button" data-w="${esc(w)}">${hi(w)}</button>`).join('')}</div>`:'')+
 (r.length?Object.keys(by).sort((a,b)=>r.findIndex(z=>z[1].l.id===a)-r.findIndex(z=>z[1].l.id===b)).map(id=>`<div class="rh">${esc(by[id][0].l.title)}</div>`+by[id].slice(0,7).map(x=>{re.lastIndex=0;const m=re.exec(x.tx),p=m?m.index:0,a=Math.max(0,x.tx.lastIndexOf(' ',Math.max(0,p-60)));return `<a class="res" href="#/l/${id}/${x.s.id}" data-find="${esc(m?m[0]:'')}"><b>${hi(x.s.t)}</b><p>${a?'… ':''}${hi(x.tx.slice(a,a+190))} …</p></a>`;}).join('')).join(''):`<p class="empty" style="margin-top:14px">Nothing found for “${esc(q)}”. The site has ${IDX.filter(x=>x.kind!=='topic').length} chapter so far, so it may be in one that is not here yet.</p>`);
 $$('[data-w]',o).forEach(b=>b.onclick=()=>{$('#sq').value=b.dataset.w;$('#sq').oninput();scrollTo(0,0);});
 $$('[data-find]',o).forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('s1x-find',a.dataset.find);}catch(e){}}));}
addEventListener('ogl-draw',()=>{let f;try{f=sessionStorage.getItem('s1x-find');sessionStorage.removeItem('s1x-find');}catch(e){}if(!f)return;setTimeout(()=>{const sec=location.hash.split('/')[3],h=sec&&document.getElementById('s-'+sec);if(!h)return;const w=document.createTreeWalker(h,4);let n;while(n=w.nextNode())if(n.nodeValue.toLowerCase().includes(f.toLowerCase())&&!n.parentElement.closest('svg,h2')){const el=n.parentElement.closest('tr,li,p,figure,summary,h3,.box')||n.parentElement,dt=el.closest('details');if(dt)dt.open=true;el.scrollIntoView({block:'center'});el.classList.add('flash');break;}},420);});
/* ---- router ---- */
function refresh(){const y=scrollY,h=location.hash.split('/');if(h[1]==='l'&&D[h[2]]&&$('.doc')){dispatchEvent(new Event('ogl-marks'));$$('[data-done]').forEach(b=>{const o=on('done',b.dataset.done);b.classList.toggle('on',o);b.textContent=o?'✓ Read':'Mark as read';});}
 else if(h[1]!=='search'&&!$('.modal')){route();scrollTo(0,y);}}
/* the arrow at the top leaves the page and returns to the one before it, not to the previous part of the same lecture */
const pk=h=>{const a=h.replace(/^#\/?/,'').split('/');return a[0]==='l'?'l/'+a[1]:a[0]||'home';};let ST=[];try{ST=JSON.parse(sessionStorage.getItem('s1x-stack'))||[];}catch(e){}
function trail(){const a=here,b=location.hash||'#/';if(a&&pk(a)!==pk(b)&&!OGL.touring){if(ST.length&&pk(ST[ST.length-1])===pk(b))ST.pop();else ST.push(a);if(ST.length>30)ST.shift();}if(pk(b)==='home')ST=[];try{sessionStorage.setItem('s1x-stack',JSON.stringify(ST));}catch(e){}$('#bk').hidden=pk(b)==='home';}
$('#bk').onclick=()=>{const t=ST[ST.length-1]||'#/';ret=true;location.hash=t;};
function route(){if(!IDX.length)return;trail();if(here&&here!==location.hash)keepPlace();const was=cur;here=location.hash;toc(false);dispatchEvent(new Event('ogl-esc'));const h=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x);}catch(e){return x;}}),p=h[0];
 $$('.top [data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===p));$('#tools').hidden=p!=='l';
 if(p==='l'){lecture(h[1],h[2]);return;}
 first=false;cur=null;mode='';shOpen=null;shDeep=false;if(p==='weak')OGL.weak();else if(p==='search')search(h.slice(1).join('/'));else if(p==='notes'){if(was)OGL.nf=was;dispatchEvent(new CustomEvent('ogl-notes',{detail:h[1]}));}else{document.title='Step 1';home();}
 scrollTo(0,0);}
addEventListener('hashchange',route);
/* a new version loads by itself, but never while something is being written */
const VV=V;async function fresh(){try{const t=await(await fetch('index.html?t='+Date.now(),{cache:'no-store'})).text(),m=t.match(/app\.js\?v=([\w.]+)/);if(m&&m[1]!==VV&&!(OGL.busy&&OGL.busy())&&!location.hash.startsWith('#/search')){try{if(sessionStorage.getItem('s1x-v')===m[1])return;sessionStorage.setItem('s1x-v',m[1]);sessionStorage.setItem('s1x-y',scrollY);}catch(e){}location.reload();}}catch(e){}}
setInterval(fresh,240000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh();});
addEventListener('ogl-draw',()=>{let y;try{y=sessionStorage.getItem('s1x-y');sessionStorage.removeItem('s1x-y');}catch(e){}if(y)setTimeout(()=>scrollTo(0,+y),500);});
/* theme, shared with the other rotation sites */
(function(){const K='s1-theme',O=['system','light','dark'],I={system:'🖥️',light:'☀️',dark:'🌙'},b=$('#thm');const g=()=>{try{const t=localStorage.getItem(K);return t==='light'||t==='dark'?t:'system';}catch(e){return'system';}};const u=()=>{b.firstElementChild.textContent=I[g()];b.title='Appearance: '+g();b.setAttribute('aria-label',b.title);};b.onclick=()=>{const t=O[(O.indexOf(g())+1)%3];try{t==='system'?localStorage.removeItem(K):localStorage.setItem(K,t);}catch(e){}t==='system'?document.documentElement.removeAttribute('data-theme'):document.documentElement.setAttribute('data-theme',t);u();toast('Appearance: '+t);};u();})();
})();
