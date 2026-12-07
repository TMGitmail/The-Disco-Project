/* Tab switching between sections. */
function go(t){$$('#nav button').forEach(b=>b.classList.toggle('on',!!(b.dataset.t===t||(b.dataset.g&&(t==='before'||t==='flags')))));$$('#navdd button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));ddHide();if(t==='before'||t==='flags')ls.set('hp_look',t);$$('section').forEach(s=>s.classList.toggle('on',s.id===t));
  if(t!=='diary')stopCam();if(t==='home')renderHome();if(t==='light'){renderLight();renderHome()}if(t==='rest')renderRest();if(t==='letters')renderLetters();if(t==='journey')renderJourney();if(t==='music')renderMusic();if(t==='before')renderBefore();if(t==='flags')renderFlags();if(t==='me')renderMe();setBackdrop(t);window.scrollTo(0,0);const nb=$('#nav button.on');nb&&nb.scrollIntoView&&nb.scrollIntoView({inline:'center',block:'nearest'})}
$('#nav').onclick=e=>{const g=e.target.closest('#navG');if(g){if(matchMedia('(hover:none)').matches)return ddToggle();return go(ls.get('hp_look','before'))}if(e.target.dataset.t)go(e.target.dataset.t)};
/* the “Looking back” tab: hover (or tap on a phone) to choose Things Before You or Red Flags */
let ddT=null,ddAt=0;function ddHide(){clearTimeout(ddT);const d=$('#navdd');if(d)d.hidden=true}
function ddShow(){clearTimeout(ddT);const g=$('#navG'),d=$('#navdd'),r=g.getBoundingClientRect();ddAt=Date.now();d.hidden=false;d.style.left=Math.max(6,Math.min(r.left,innerWidth-d.offsetWidth-6))+'px';d.style.top=(r.bottom+2)+'px'}
function ddToggle(){$('#navdd').hidden?ddShow():ddHide()}
function ddLater(){if(matchMedia('(hover:none)').matches)return;clearTimeout(ddT);ddT=setTimeout(ddHide,260)}
$('#navG').addEventListener('mouseenter',()=>{if(!matchMedia('(hover:none)').matches)ddShow()});$('#navG').addEventListener('mouseleave',ddLater);
$('#navdd').addEventListener('mouseenter',()=>clearTimeout(ddT));$('#navdd').addEventListener('mouseleave',ddLater);
$('#navdd').onclick=e=>{if(e.target.dataset.t)go(e.target.dataset.t)};
document.addEventListener('click',e=>{if(!e.target.closest('#navdd,#navG'))ddHide()});addEventListener('scroll',()=>{if(Date.now()-ddAt>600)ddHide()},{passive:true});
