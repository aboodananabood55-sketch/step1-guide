/* Moving between chapters: one button in the top bar opens the list from anywhere, and the same filter is on the home page.
   Area (Basic science, Systems) → subject → chapter. Everything is read from the index, so a new chapter appears here by itself. */
(function(){'use strict';const{$,$$,esc}=OGL,K='s1-nav';
const AREAS=['Basic science','Systems'],SUBJ=['Biochemistry','Immunology','Microbiology','Pathology','Pharmacology','Public health sciences','Cardiovascular','Endocrine','Gastrointestinal','Hematology and oncology','Musculoskeletal, skin and connective tissue','Neurology and special senses','Psychiatry','Renal','Reproductive','Respiratory'];
const area=l=>l.area||AREAS[0],rank=g=>{const i=SUBJ.indexOf(g);return i<0?99:i;};
let F={a:'',g:''};try{F=Object.assign(F,JSON.parse(localStorage.getItem(K)||'{}'));}catch(e){}
const keep=()=>{try{localStorage.setItem(K,JSON.stringify({a:F.a,g:F.g}));}catch(e){}};
const all=()=>OGL.IDX.filter(l=>l.kind!=='topic').slice().sort((a,b)=>AREAS.indexOf(area(a))-AREAS.indexOf(area(b))||rank(a.group)-rank(b.group)||a.no-b.no);
function clean(){const L=all();if(F.a&&!L.some(l=>area(l)===F.a))F.a='';if(F.g&&!L.some(l=>l.group===F.g&&(!F.a||area(l)===F.a)))F.g='';}
const shown=()=>all().filter(l=>(!F.a||area(l)===F.a)&&(!F.g||l.group===F.g));
/* ---- the two rows of the filter ---- */
function bar(){clean();const L=all(),n=a=>L.filter(l=>area(l)===a).length,G=[...new Set(L.filter(l=>!F.a||area(l)===F.a).map(l=>l.group))];
 return `<div class="nvf"><div class="seg" role="group" aria-label="Area">${['',...AREAS].map(a=>`<button type="button" data-na="${esc(a)}" class="${F.a===a?'on':''}" aria-pressed="${F.a===a}" ${a&&!n(a)?'disabled title="No chapters yet"':''}>${a||'All'} <small>${a?n(a):L.length}</small></button>`).join('')}</div>${G.length>1?`<div class="nvg" role="group" aria-label="Subject">${['',...G].map(g=>`<button type="button" data-ng="${esc(g)}" class="${F.g===g?'on':''}" aria-pressed="${F.g===g}">${g?esc(g):'All subjects'}</button>`).join('')}</div>`:''}</div>`;}
const groups=(L,row)=>[...new Set(L.map(l=>l.group))].map(g=>`<section class="nvs"><h3>${esc(g)}</h3>${L.filter(l=>l.group===g).map(row).join('')}</section>`).join('');
const MODES=[['','Learn'],['/notes','Companion'],['/quick','Review'],['/cards','Cards'],['/practice','Practice']];
/* ---- the panel ---- */
const p=document.createElement('div');p.id='tpp';p.className='tpp noann';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Topics');document.body.appendChild(p);const b=$('#tpc');let q='';
const row=l=>{const on=location.hash.split('/')[2]===l.id;return `<div class="nvr ${on?'on':''}"><a class="m" href="#/l/${l.id}" ${on?'aria-current="page"':''}><b>${esc(l.title)}</b><small>First Aid ${esc(l.fa)} · ${OGL.pct(l)}% read</small></a><span class="x">${MODES.slice(1).map(m=>`<a href="#/l/${l.id}${m[0]}">${m[1]}</a>`).join('')}</span></div>`;};
function hits(){const w=q.toLowerCase().split(/\s+/).filter(Boolean),o=[];for(const l of all()){const t=(l.title+' '+l.group).toLowerCase(),H=l.s.filter(s=>s[0]!=='credits'&&s[0]!=='quick'&&w.every(x=>(s[1]+' '+t).toLowerCase().includes(x)));const me=w.every(x=>t.includes(x));if(me||H.length)o.push(`<section class="nvs"><h3>${esc(l.group)}</h3>${row(l)}${(me?[]:H).map(s=>`<a class="nvh" href="#/l/${l.id}/${s[0]}">${esc(s[1])}</a>`).join('')}</section>`);}return o.join('')||`<p class="nve">No part has this in its title. <a href="#/search/${encodeURIComponent(q)}">Search inside the text</a></p>`;}
function list(){$('.nvl',p).innerHTML=q.trim()?hits():groups(shown(),row);}
function draw(){p.innerHTML=`<div class="in"><div class="nvt"><input type="search" placeholder="Find a chapter or a part, for example granuloma" aria-label="Find a chapter or a part" value="${esc(q)}"><button type="button" class="btn gh sm" data-nx>Close</button></div>${bar()}<div class="nvl"></div></div>`;list();$('input',p).oninput=e=>{q=e.target.value;$('.nvf',p).hidden=!!q.trim();list();};}
function open_(o){if(o===!p.hidden)return;if(o){q='';draw();p.hidden=false;if(matchMedia('(pointer:fine)').matches)$('input',p).focus();}else{const f=p.contains(document.activeElement);p.hidden=true;if(f)b.focus();}b.setAttribute('aria-expanded',o);document.documentElement.classList.toggle('tpo',o);}
b.onclick=()=>open_(p.hidden);
p.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){const a=$('.nvh,.nvr .m',p);if(a)a.click();}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){e.stopImmediatePropagation();open_(false);}},true);
document.addEventListener('click',e=>{const t=e.target;if(!p.hidden&&!p.contains(t)&&!b.contains(t)){open_(false);return;}
 if(p.contains(t)&&(t.closest('a')||t.closest('[data-nx]'))){open_(false);return;}
 const a=t.closest('[data-na]'),g=t.closest('[data-ng]');if(!a&&!g)return;if(a){F.a=a.dataset.na;F.g='';}else F.g=g.dataset.ng;keep();const inP=p.contains(t),sel=a?`[data-na="${F.a}"]`:`[data-ng="${F.g}"]`;if(inP)draw();if($('#hf'))home();const r=$(sel,inP?p:$('#hf'));if(r)r.focus();},true);
/* ---- the name of the chapter on the button ---- */
function name(){const h=location.hash.split('/'),l=h[1]==='l'&&OGL.IDX.find(x=>x.id===h[2]);$('b',b).textContent=l?l.short:'Topics';b.title=l?'Go to another chapter':'All chapters';}
/* ---- home ---- */
const card=l=>{const v=OGL.pct(l);return `<article class="hcd"><a class="t" href="#/l/${l.id}"><h3>${esc(l.title)}</h3><p>${esc(l.sub)}</p></a><div class="bar" role="img" aria-label="${v}% read"><i style="width:${v}%"></i></div><small>First Aid ${esc(l.fa)} · about ${l.min} min · ${v}% read</small><div class="hmd">${MODES.map(m=>`<a href="#/l/${l.id}${m[0]}">${m[1]}${m[1]==='Cards'?` <small>${l.nc}</small>`:m[1]==='Practice'?` <small>${l.nq}</small>`:''}</a>`).join('')}</div></article>`;};
function home(){$('#hf').innerHTML=bar();const L=shown();$('#hl').innerHTML=[...new Set(L.map(l=>l.group))].map(g=>`<div class="hsec"><h2>${esc(g)}</h2></div><div class="hcs">${L.filter(l=>l.group===g).map(card).join('')}</div>`).join('');}
new MutationObserver(()=>{if($('#hf')&&!$('#hf').firstChild)home();name();}).observe($('#app'),{childList:true});addEventListener('hashchange',name);
OGL.topics={open:()=>open_(true),close:()=>open_(false)};
})();
