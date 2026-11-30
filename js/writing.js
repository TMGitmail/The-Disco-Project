/* Field notes (part of the Diary tab): prompts, mood chips, saving and listing written pages. Each page belongs to a day (w.d). */
/* Feelings are named after Disco Elysium skills and coloured by their attribute: Intellect blue, Psyche purple, Physique red, Motorics yellow. */
const AT={int:'#6fb7d4',psy:'#a98bd6',phy:'#d0604a',mot:'#e2b84c'};
const FEEL=[['endurance','Endurance','heavy','phy'],['halflight','Half Light','angry','phy'],['shivers','Shivers','lonely','phy'],['painthreshold','Pain Threshold','aching','phy'],
 ['empathy','Empathy','missing them','psy'],['electro','Electrochemistry','craving','psy'],['volition','Volition','hopeful','psy'],
 ['inland','Inland Empire','numb, dreamy','int'],['logic','Logic','clear-headed','int'],['concept','Conceptualization','creative','int'],
 ['composure','Composure','calmer','mot'],['savoir','Savoir Faire','getting on with it','mot']];
const FI=Object.fromEntries(FEEL.map(f=>[f[0],f])),fcol=id=>AT[FI[id][3]];
const LEGACY={heavy:'endurance',angry:'halflight',missing:'empathy',calmer:'composure',hopeful:'volition'};
const moodsOf=w=>w.moods||(w.mood?Object.keys(LEGACY).filter(k=>w.mood.includes(k)).map(k=>LEGACY[k]):[]);
const ftags=ids=>ids.filter(i=>FI[i]).map(i=>`<span class="ftag" style="--c:${fcol(i)}">${FI[i][1]}</span>`).join('');
const moodSel=new Set();
const PROMPTS=['What do you wish you could say to them?','What did you learn about yourself this week?','What is one thing you’re grateful for today?','What would you tell a friend going through this?','What are you ready to let go of?','What small thing made you smile today?'];
const newP=()=>$('#prompt').textContent=PROMPTS[Math.floor(Math.random()*PROMPTS.length)];
$('#newP').onclick=newP;
$('#moods').innerHTML=`<div class="fdd"><button type="button" class="fbtn" id="fBtn" aria-haspopup="listbox" aria-expanded="false"><span id="fLbl">How does it feel? Pick any</span></button>
  <div class="fmenu" id="fMenu" role="listbox" aria-multiselectable="true" hidden>${FEEL.map(f=>`<div class="fo" role="option" data-f="${f[0]}" style="--c:${AT[f[3]]}"><i></i><b>${f[1]}</b><span>${f[2]}</span></div>`).join('')}<button type="button" class="fdone" id="fDone">Done</button></div></div><div class="ftags" id="fSel"></div>`;
function fUpd(){const ids=[...moodSel];$('#fSel').innerHTML=ftags(ids);$('#fLbl').textContent=ids.length?ids.length+' picked. Add or remove':'How does it feel? Pick any';$$('#fMenu .fo').forEach(o=>{const on=moodSel.has(o.dataset.f);o.classList.toggle('on',on);o.setAttribute('aria-selected',on)})}
const fOpen=v=>{$('#fMenu').hidden=!v;$('#fBtn').setAttribute('aria-expanded',v);$('#fBtn').classList.toggle('open',v)};
$('#fBtn').onclick=e=>{e.stopPropagation();const o=$('#fMenu').hidden;fOpen(o);if(o){const r=$('#fMenu').getBoundingClientRect(),over=r.bottom-(innerHeight-16);if(over>0)scrollBy({top:over+4,behavior:'smooth'})}};
$('#fMenu').onclick=e=>{e.stopPropagation();if(e.target.id==='fDone')return fOpen(false);const o=e.target.closest('.fo');if(!o)return;const k=o.dataset.f;moodSel.has(k)?moodSel.delete(k):moodSel.add(k);fUpd()};
document.addEventListener('click',()=>fOpen(false));document.addEventListener('keydown',e=>{if(e.key==='Escape')fOpen(false)});
$('#saveW').onclick=()=>{const t=$('#wt').value.trim();if(!t)return;S.writes.unshift({id:Date.now(),d:pendingDate||ymd(new Date()),text:t,moods:[...moodSel]});save();react();$('#wt').value='';moodSel.clear();fUpd();renderW();renderCal()};
const entW=w=>w.d||ymd(new Date(w.id));
function renderW(){const box=$('#wlist');if(dmode!=='n'){box.innerHTML='';return}
  const L=[...S.writes].filter(w=>!selDay||entW(w)===selDay).sort((a,b)=>entW(b).localeCompare(entW(a))||b.id-a.id);
  box.innerHTML=(S.writes.length||selDay?`<h2 style="margin:22px 4px 0">${selDay?'Pages from '+esc(longD(selDay)):'Your pages'}</h2>`:'')+(selDay&&!L.length?'<p class="mut" style="margin:8px 4px">Nothing written on this day yet.</p>':'')
   +L.map(w=>`<div class="card"><div class="mut">${esc(selDay?new Date(w.id).toLocaleTimeString(undefined,{timeStyle:'short'}):longD(entW(w)))} </div><div class="ftags">${ftags(moodsOf(w))}</div><p style="white-space:pre-wrap">${esc(w.text)}</p><button class="g" data-d="${w.id}">Delete</button></div>`).join('')}
$('#wlist').onclick=e=>{const d=e.target.dataset.d;if(d&&sure(e.target)){tomb(d);S.writes=S.writes.filter(w=>w.id!=d);save();renderW();renderCal()}};
