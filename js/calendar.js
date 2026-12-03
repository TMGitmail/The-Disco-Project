/* Video diary, part 3: a month calendar with a small cover on every day that has a video, and a viewer that enlarges it. */
let dmode=ls.get('hp_dmode','n'),selDay=null,calY=new Date().getFullYear(),calM=new Date().getMonth(),vvList=[],vvI=0,vvUrl=null;
const entD=v=>v.d||ymd(new Date(v.id)),urls={};
const longD=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const sorted=()=>[...S.vids].sort((a,b)=>entD(a).localeCompare(entD(b))||a.id-b.id);
async function thumbOf(v){if(urls[v.id])return urls[v.id];let b=await getV('th'+v.id);
  if(!b){const vb=await getV(v.id);if(!vb)return null;
    b=await new Promise(async ok=>{try{const e=document.createElement('video'),u=URL.createObjectURL(vb);e.muted=true;await loadVid(e,u);await fixDur(e);e.currentTime=Math.min(.6,(e.duration||1)/2);await once(e,'seeked',2000);
      const c=document.createElement('canvas');c.width=480;c.height=270;const s=Math.max(480/e.videoWidth,270/e.videoHeight),x=c.getContext('2d');x.drawImage(e,(480-e.videoWidth*s)/2,(270-e.videoHeight*s)/2,e.videoWidth*s,e.videoHeight*s);URL.revokeObjectURL(u);c.toBlob(ok,'image/jpeg',.8)}catch(x){ok(null)}});
    if(b)await putV('th'+v.id,b)}
  return b?(urls[v.id]=URL.createObjectURL(b)):null}
function renderCal(){
  const first=new Date(calY,calM,1),dim=new Date(calY,calM+1,0).getDate(),lead=(first.getDay()+6)%7,td=ymd(new Date()),pre=calY+'-'+p2(calM+1)+'-',isN=dmode==='n';
  $('#calTitle').textContent=first.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const items=isN?S.writes:S.vids,dOf=isN?entW:entD,by={};items.forEach(v=>(by[dOf(v)]=by[dOf(v)]||[]).push(v));
  const inM=items.filter(v=>dOf(v).startsWith(pre)).length,noun=isN?['page','pages']:['video moment','video moments'];
  $('#calCount').textContent=items.length?`${inM} in this month · ${items.length} in all`:'No '+noun[1]+' yet';
  $('#calHint').textContent=isN?'Tap a day to read what you wrote then. New pages go to the day you picked.':items.length?'Tap a small picture to watch it. Tap an empty day to add a video to it.':'Record or add your first video above. Tap an empty day to add one to that day.';
  let h='';for(let i=0;i<lead;i++)h+='<div class="cd off"></div>';
  for(let n=1;n<=dim;n++){const d=pre+p2(n),L=(by[d]||[]).sort((a,b)=>b.id-a.id),fut=d>td,cls=`cd${d===td?' today':''}${fut?' fut':''}${L.length?' has':''}${isN&&L.length?' nt':''}${isN&&d===selDay?' sel':''}`;
    if(isN)h+=`<div class="${cls}" data-d="${d}"><span class="n">${n}</span>`+(L.length?`<span class="fb">${(()=>{const ids=[...new Set(L.flatMap(moodsOf))].filter(i=>FI[i]).slice(0,5);return ids.length?ids.map(i=>`<i style="--c:${fcol(i)}"></i>`).join(''):'<i></i>'})()}</span>${L.length>1?`<b class="cb">${L.length}</b>`:''}`:'')+'</div>';
    else h+=`<div class="${cls}" data-d="${d}"><span class="n">${n}</span>`+(L.length?`<button type="button" class="cth" data-id="${L[0].id}" aria-label="Watch ${esc(longD(d))}"><i>▶</i></button>${L.length>1?`<b class="cb">${L.length}</b>`:''}`:'')+'</div>'}
  $('#cal').innerHTML=h;
  if(!isN)$$('#cal .cth').forEach(b=>{const v=S.vids.find(x=>x.id==b.dataset.id);thumbOf(v).then(u=>{if(u&&b.isConnected){b.style.backgroundImage=`url(${u})`;b.classList.add('img')}})});
  updFor()}
function updFor(){const f=$('#forDay'),d=dmode==='n'?pendingDate:pendingDate;if(d&&d!==ymd(new Date())){f.hidden=false;f.innerHTML=`${dmode==='n'?'Writing for':'Adding to'} <b>${esc(longD(d))}</b> <button type="button" class="g sm" id="forClr">Back to today</button>`}else f.hidden=true}
$('#forDay').onclick=e=>{if(e.target.id==='forClr'){pendingDate=null;selDay=null;$('#upMsg').textContent='';renderCal();renderW()}};
function setMode(m){dmode=m;ls.set('hp_dmode',m);selDay=null;pendingDate=null;
  $$('#dmode button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('#newVid').hidden=m!=='v';$('#pN').hidden=m!=='n';
  if(m!=='v')stopCam();renderCal();renderW()}
$('#dmode').onclick=e=>{const b=e.target.closest('button[data-m]');if(b&&b.dataset.m!==dmode)setMode(b.dataset.m)};
const renderV=renderCal;
$('#calPrev').onclick=()=>{calM--;if(calM<0){calM=11;calY--}renderCal()};
$('#calNext').onclick=()=>{calM++;if(calM>11){calM=0;calY++}renderCal()};
$('#calToday').onclick=()=>{const n=new Date();calY=n.getFullYear();calM=n.getMonth();renderCal()};
$('#cal').onclick=e=>{const c=e.target.closest('.cd[data-d]');if(!c||c.classList.contains('fut'))return;const d=c.dataset.d;
  if(dmode==='n'){selDay=selDay===d?null:d;pendingDate=selDay;renderCal();renderW();return}
  const t=e.target.closest('.cth');if(t)return openVV(+t.dataset.id);if(c.classList.contains('has'))return;
  pendingDate=d;$('#newVid').open=true;$('#upMsg').textContent='';updFor();$('#newVid').scrollIntoView({behavior:'smooth'})};
/* the enlarged viewer */
async function openVV(id){vvList=sorted();vvI=Math.max(0,vvList.findIndex(v=>v.id==id));await showVV();$('#vv').hidden=false;document.body.classList.add('lvopen')}
async function showVV(){const v=vvList[vvI];if(!v)return closeVV();const d=entD(v),box=$('#vsheet');
  if(vvUrl){URL.revokeObjectURL(vvUrl);vvUrl=null}
  box.innerHTML=`<div class="vtop"><button class="g sm" id="vPrev" ${vvI?'':'disabled'} aria-label="Earlier">‹</button><div class="vd">${esc(longD(d))}</div><button class="g sm" id="vNext" ${vvI<vvList.length-1?'':'disabled'} aria-label="Later">›</button></div>
   <div class="vbox" id="vbox"><video id="vvid" controls playsinline autoplay></video></div>
   ${v.title?`<h3 class="vt">${esc(v.title)}</h3>`:''}${v.text?`<p class="vn">${esc(v.text)}</p>`:''}
   <div class="mut vm">${v.dur?v.dur+' second moment':''}${v.dur&&vvList.length>1?' · ':''}${vvList.length>1?(vvI+1)+' of '+vvList.length:''}</div>
   <div class="row"><button class="g" id="vDl">⬇ Save the clip</button><button class="g" id="vDel">Delete</button><button class="g" id="vClose">Close</button></div>`;
  calY=+d.slice(0,4);calM=+d.slice(5,7)-1;renderCal();
  const b=await getV(v.id);if(vvList[vvI]!==v)return;const vv=$('#vvid');
  if(b){vvUrl=URL.createObjectURL(b);vv.src=vvUrl;vv.onloadedmetadata=()=>fixDur(vv);vv.play().catch(()=>{})}
  else{const th=await thumbOf(v);$('#vbox').innerHTML=(th?`<img src="${th}" alt="">`:'')+`<div class="vmiss mut">${v.novid?'This video was too large to keep in the browser.':'The video itself stays on the device that holds it. Only its cover travels with you.'}</div>`;$('#vDl').style.display='none'}}
function closeVV(){const vv=$('#vvid');vv&&vv.pause();if(vvUrl){URL.revokeObjectURL(vvUrl);vvUrl=null}$('#vv').hidden=true;document.body.classList.remove('lvopen');$('#vsheet').innerHTML=''}
$('#vv').onclick=async e=>{const t=e.target;if(t.id==='vv'||t.id==='vClose')return closeVV();
  if(t.id==='vPrev'&&vvI>0){vvI--;showVV()}if(t.id==='vNext'&&vvI<vvList.length-1){vvI++;showVV()}
  const v=vvList[vvI];if(!v)return;
  if(t.id==='vDl'){const b=await getV(v.id);if(b)saveText(b,'diary-'+entD(v)+(/mp4/.test(b.type)?'.mp4':'.webm'))}
  if(t.id==='vDel'&&sure(t)){await delV(v.id);await delV('th'+v.id);delete urls[v.id];tomb(v.id);S.vids=S.vids.filter(x=>x.id!==v.id);save();vvList=sorted();if(!vvList.length)closeVV();else{vvI=Math.min(vvI,vvList.length-1);showVV()}renderCal()}};
document.addEventListener('keydown',e=>{if($('#vv').hidden)return;if(e.key==='Escape')closeVV();if(e.key==='ArrowLeft'&&vvI>0){vvI--;showVV()}if(e.key==='ArrowRight'&&vvI<vvList.length-1){vvI++;showVV()}});

