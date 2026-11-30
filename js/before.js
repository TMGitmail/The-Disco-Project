/* Things Before You: small dated memories from before the ex. Several per day, each its own dash-started story.
   Also: paste/import what you've already collected (with a preview first), search, export, and a random one on Home. */
let bEdit=null,bShown=40,bMax=X.before.reduce((m,x)=>Math.max(m,x.id||0),0);
const bid=()=>bMax=Math.max(bMax+1,Date.now());
const bSort=a=>[...a].sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(x.t||'')<(y.t||'')?-1:(x.t||'')>(y.t||'')?1:x.id-y.id);
const bDay=d=>new Date(d+'T00:00').toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric',weekday:'long'});
const bLabel=m=>new Date(m.d+'T00:00').toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
$('#pb-d').max=today();
function bSave(){const d=$('#pb-d').value,text=$('#pb-x').value.trim(),m=$('#pb-msg');
  if(!d){m.textContent='Pick the day it happened first.';return}if(!text){m.textContent='Write a few lines first.';return}
  if(bEdit){const o=X.before.find(x=>x.id===bEdit);if(o){o.d=d;o.text=text}}else X.before.push({id:bid(),d,t:'',text});
  const was=!!bEdit;bEdit=null;$('#pb-x').value='';$('#pb-cancel').style.display='none';$('#pb-save').textContent='Keep this memory';
  saveX();m.textContent=was?'Updated.':'Kept. It happened, and nobody can take it from you.';renderBefore();renderHomeBefore();typeof react==='function'&&!was&&react()}
$('#pb-save').onclick=bSave;
$('#pb-cancel').onclick=()=>{bEdit=null;$('#pb-x').value='';$('#pb-cancel').style.display='none';$('#pb-save').textContent='Keep this memory';$('#pb-msg').textContent=''};
/* search ignores upper/lower case and accents (Árvíztűrő = arvizturo) */
const bFold=t=>t.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function renderBefore(){const q=bFold($('#pb-q').value.trim()),all=bSort(X.before),list=q?all.filter(m=>bFold(m.text+' '+m.d).includes(q)):all;
  const days=new Set(list.map(m=>m.d));$('#pb-count').textContent=all.length?`${list.length}${q?' of '+all.length:''} memor${list.length===1?'y':'ies'} on ${days.size} day${days.size===1?'':'s'}`:'Nothing here yet. Your first one can be tiny.';
  let out='',yr='',n=0,seen=new Set();
  for(const m of list){if(!seen.has(m.d)){if(seen.size>=bShown)break;seen.add(m.d);
      const y=m.d.slice(0,4);if(y!==yr){yr=y;out+=`<h2 class="byear">${y}</h2>`}out+=`<div class="bday hand">${esc(bDay(m.d))}</div>`}
    out+=`<div class="card bmem"><p style="white-space:pre-wrap;margin:2px 0 10px">${esc(m.text)}</p><button class="g sm" data-e="${m.id}">Edit</button> <button class="g sm" data-x="${m.id}">Delete</button></div>`}
  if(days.size>seen.size)out+=`<div class="row" style="justify-content:center"><button class="g" id="pb-more">Show more days</button></div>`;
  $('#pb-list').innerHTML=out}
$('#pb-q').oninput=()=>{bShown=40;renderBefore()};
$('#pb-list').onclick=e=>{const t=e.target;
  if(t.id==='pb-more'){bShown+=40;renderBefore();return}
  if(t.dataset.e){const m=X.before.find(x=>x.id==t.dataset.e);if(!m)return;bEdit=m.id;$('#pb-d').value=m.d;$('#pb-x').value=m.text;$('#pb-cancel').style.display='';$('#pb-save').textContent='Save changes';$('#pb-msg').textContent='Editing…';window.scrollTo({top:0,behavior:'smooth'})}
  if(t.dataset.x&&sure(t)){tomb(t.dataset.x);X.before=X.before.filter(x=>x.id!=t.dataset.x);saveX();renderBefore();renderHomeBefore()}};
/* random one on Home */
let hb=null;
function renderHomeBefore(){const c=$('#homeBefore');if(!c)return;if(!X.before.length){c.style.display='none';return}
  c.style.display='';if(!hb||!X.before.some(x=>x.id===hb.id)||renderHomeBefore.again)hb=X.before[Math.floor(Math.random()*X.before.length)];renderHomeBefore.again=false;
  $('#hbText').innerHTML=`<div class="vdate">${esc(bLabel(hb))}</div><p class="hand" style="font-size:20px;white-space:pre-wrap;margin:6px 0">${esc(hb.text)}</p><p class="mut" style="margin:0">That was you, before them. Still you.</p>`}
$('#hbAnother').onclick=()=>{renderHomeBefore.again=true;renderHomeBefore()};
/* ---- import ---- */
const MON={jan:1,január:1,january:1,feb:2,február:2,february:2,már:3,március:3,mar:3,march:3,ápr:4,április:4,apr:4,april:4,máj:5,május:5,may:5,jún:6,június:6,jun:6,june:6,júl:7,július:7,jul:7,july:7,aug:8,augusztus:8,august:8,szep:9,szept:9,szeptember:9,sep:9,sept:9,september:9,okt:10,október:10,oct:10,october:10,nov:11,november:11,dec:12,december:12};
const okD=(y,m,d)=>y>=1900&&y<=2100&&m>=1&&m<=12&&d>=1&&d<=31?`${y}-${p2(m)}-${p2(d)}`:null;
function dateAt(s){let m;
  if(m=s.match(/^(\d{4})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})\.?(?!\d|:)/)){const d=okD(+m[1],+m[2],+m[3]);if(d)return{d,rest:s.slice(m[0].length)}}
  if(m=s.match(/^(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4})\.?(?!\d|:)/)){const d=okD(+m[3],+m[2],+m[1]);if(d)return{d,rest:s.slice(m[0].length)}}
  if(m=s.match(/^(\d{4})\.?\s+([A-Za-záéíóöőúüű]+)\.?\s+(\d{1,2})\.?(?!\d|:)/)){const mo=MON[m[2].toLowerCase()];if(mo){const d=okD(+m[1],mo,+m[3]);if(d)return{d,rest:s.slice(m[0].length)}}}
  if(m=s.match(/^(\d{1,2})\.?\s+([A-Za-záéíóöőúüű]+)\.?,?\s+(\d{4})(?!\d|:)/)){const mo=MON[m[2].toLowerCase()];if(mo){const d=okD(+m[3],mo,+m[1]);if(d)return{d,rest:s.slice(m[0].length)}}}
  if(m=s.match(/^([A-Za-záéíóöőúüű]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(?!\d|:)/)){const mo=MON[m[1].toLowerCase()];if(mo){const d=okD(+m[3],mo,+m[2]);if(d)return{d,rest:s.slice(m[0].length)}}}
  return null}
const timeAt=s=>{const m=s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(?:h|óra)?(?!\d)/i);return m&&+m[1]<24&&+m[2]<60?{t:p2(m[1])+':'+m[2],rest:s.slice(m[0].length)}:null};
const bClean=s=>s.replace(/^[\s\-–—:,;|•*#>)]+/,'').trim();
function bParse(txt){txt=String(txt||'').replace(/\r/g,'').trim();const out=[];let skipped=0;
  if(/^[\[{]/.test(txt)){try{let a=JSON.parse(txt);a=Array.isArray(a)?a:[a];a.forEach(x=>{const d=x&&(x.d||x.date),t=x&&(x.t||x.time)||'',tx=x&&(x.text||x.story);if(d&&tx&&/^\d{4}-\d{2}-\d{2}$/.test(d))out.push({d,t:/^\d{1,2}:\d{2}$/.test(t)?p2(t.split(':')[0])+':'+t.split(':')[1]:'',text:String(tx).trim()});else skipped++});return{out,skipped}}catch(e){}}
  let cur=null,blk=null;const end=()=>{if(blk&&blk.text.trim()){blk.text=blk.text.replace(/\s+$/,'').trim();out.push(blk)}blk=null};
  const add=(rest)=>{rest=bClean(rest);const t=timeAt(rest);if(t)rest=bClean(t.rest);if(rest){end();blk={d:cur,t:'',text:rest}}};
  for(let raw of txt.split('\n')){let line=raw.trim().replace(/^[#>\s]+/,'');
    const isB=/^([-–—•]\s*|\*\s+)\S/.test(line);if(isB)line=line.replace(/^([-–—•]\s*|\*\s+)/,'');else line=line.replace(/^\*+|\*+$/g,'').trim();
    if(!line){if(blk)blk.text+='\n';continue}
    if(!isB){const dt=dateAt(line);if(dt){end();cur=dt.d;if(bClean(dt.rest))add(dt.rest);continue}}
    if(isB){if(!cur){skipped++;continue}add(line);continue}
    const t=timeAt(line);
    if(t){if(!cur){skipped++;continue}add(line);continue}
    if(blk){blk.text+=(blk.text&&!blk.text.endsWith('\n')?' ':'')+line;continue}
    if(cur){blk={d:cur,t:'',text:line};continue}
    skipped++}
  end();return{out,skipped}}
let bPend=[];
const bKey=m=>m.d+'|'+m.text;
$('#pb-file').onclick=()=>$('#pb-f').click();
$('#pb-f').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f){$('#pb-imp').value=await f.text();bPreview()}};
function bPreview(){const {out,skipped}=bParse($('#pb-imp').value),have=new Set(X.before.map(bKey));bPend=out.filter(m=>!have.has(bKey(m)));
  const dup=out.length-bPend.length,days=new Set(bPend.map(m=>m.d)),box=$('#pb-pv');
  if(!out.length){box.innerHTML=`<p class="mut">I couldn’t find any dated memories in that text. Each day needs a date line (like 2014-06-12) and each story a line starting with a dash.${skipped?` ${skipped} line${skipped>1?'s':''} had no date above them.`:''}</p>`;return}
  const s=bSort(bPend),first=s[s.length-1],last=s[0];
  box.innerHTML=`<p>Found <b>${bPend.length}</b> new memor${bPend.length===1?'y':'ies'} on ${days.size} day${days.size===1?'':'s'}${first?` (${esc(first.d)} → ${esc(last.d)})`:''}.${dup?` ${dup} already in your list, skipped.`:''}${skipped?` ${skipped} line${skipped>1?'s':''} had no date above them and were left out.`:''}</p>`+
   bSort(bPend).slice(0,4).map(m=>`<div class="mut" style="margin:4px 0">${esc(bLabel(m))}: ${esc(m.text.slice(0,110))}${m.text.length>110?'…':''}</div>`).join('')+
   (bPend.length?`<div class="row"><button class="b" id="pb-go">Add all ${bPend.length}</button></div>`:'')}
$('#pb-prev').onclick=bPreview;
$('#pb-pv').onclick=e=>{if(e.target.id!=='pb-go')return;bPend.forEach(m=>X.before.push({id:bid(),...m}));const n=bPend.length;bPend=[];saveX();$('#pb-imp').value='';$('#pb-pv').innerHTML=`<p class="hand">${n} memor${n===1?'y':'ies'} added.</p>`;renderBefore();renderHomeBefore()};
/* ---- export (same format the importer reads) ---- */
function bText(){let o='',d='';[...X.before].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.t||'')<(b.t||'')?-1:(a.t||'')>(b.t||'')?1:a.id-b.id).forEach(m=>{if(m.d!==d){d=m.d;o+=(o?'\n':'')+m.d+'\n'}o+='- '+m.text.replace(/\n+/g,' ')+'\n'});return o}
$('#pb-copy').onclick=()=>{const t=bText();if(!t){$('#pb-msg').textContent='Nothing to copy yet.';return}navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{$('#pb-count').textContent='Copied everything as text.'}).catch(()=>{})};
