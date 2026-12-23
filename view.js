/* Two switches that do not depend on each other. Reading mode: only the lecture stays on the page. Full screen: the browser and the system bars go away, the tools stay. */
(function(){'use strict';const{$,$$}=OGL,H=document.documentElement,K='s1x-read';
const IC={read:'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>',full:'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',small:'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'};
let on=false,fade;try{on=sessionStorage.getItem(K)==='1';}catch(e){}
/* ---- full screen: standard names first, then the older ones of Safari on iPad ---- */
const can=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),fs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function full(){try{const f=fs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(H.requestFullscreen||H.webkitRequestFullscreen).call(H);if(f&&f.catch)f.catch(()=>OGL.toast('This browser did not allow full screen.'));}catch(e){OGL.toast('This browser did not allow full screen.');}}
/* ---- the small pair of buttons that stays in reading mode ---- */
const c=document.createElement('div');c.className='rdc noann';c.hidden=true;c.innerHTML=`<button type="button" data-v="read">${IC.read}<span>Exit reading mode</span></button>${can?'<button type="button" data-v="full"></button>':''}`;document.body.appendChild(c);
function wake(){c.classList.remove('dim');clearTimeout(fade);fade=setTimeout(()=>c.classList.add('dim'),3500);}
const lab=(b,t,o)=>{b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',o);b.classList.toggle('on',o);};
function sync(){const d=!!$('.doc'),r=on&&d,f=fs(),was=H.classList.contains('reading');H.classList.toggle('reading',r);c.hidden=!r;if(r&&!was)wake();
 const a=$('#rdm');a&&lab(a,'Reading mode: hide all the bars',on);for(const b of[$('#fsm'),$('[data-v=full]',c)])if(b){b.hidden=!can;b.innerHTML=f?IC.small:IC.full;lab(b,f?'Leave full screen':'Full screen',f);}const t=$('#fsa');if(t){t.hidden=!can;t.textContent=f?'Leave full screen':'Full screen';}}
/* the line under the eyes must not move when the bars come and go */
function keep(fn){const T=$('.modes'),top=Math.max(20,T&&T.offsetHeight?T.getBoundingClientRect().bottom+4:20),e=$$('.doc [data-b]>*,.doc h2').find(x=>x.offsetHeight&&x.getBoundingClientRect().bottom>top),y=e&&e.getBoundingClientRect().top,st=scrollY;fn();if(e&&st>40)scrollBy({top:e.getBoundingClientRect().top-y,behavior:'instant'});dispatchEvent(new Event('resize'));}
function read(o){if(o===on)return;keep(()=>{on=o;try{sessionStorage.setItem(K,o?'1':'0');}catch(e){}if(o){const x=$('#tools [data-m=""]');if(x&&document.body.classList.contains('drawing'))x.click();OGL.closePop&&OGL.closePop();OGL.find&&OGL.find.close();const s=$('#side.open');if(s)dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));}sync();});}
document.addEventListener('click',e=>{const b=e.target.closest('#rdm,#fsm,#fsa,.rdc button');if(!b)return;if(b.id==='fsm'||b.id==='fsa'||b.dataset.v==='full'){full();wake();}else read(b.id==='rdm'?!on:false);});
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{sync();if(on)wake();});
/* Esc closes what is open first; only a clean page leaves reading mode */
addEventListener('keydown',e=>{if(e.key==='Escape'&&on&&$('.doc')&&!fs()&&!$('.modal,.pop,.ctx,.zoom,.fdp,.rvp,.gcat')&&!e.target.closest?.('input,textarea,[contenteditable]')&&!String(getSelection()))read(false);},true);
let py=0;addEventListener('scroll',()=>{if(!on)return;const y=scrollY;if(y<py-60){wake();py=y;}else if(y>py)py=y;},{passive:true});
c.addEventListener('pointerenter',wake);c.addEventListener('focusin',wake);
new MutationObserver(sync).observe($('#app'),{childList:true});sync();
OGL.view={read,full,can,get reading(){return on;}};
})();
