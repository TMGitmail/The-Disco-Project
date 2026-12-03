/* Thought Cabinet, the Disco Elysium way. You write a thought (a title and the problem). It waits in a list on the right.
   Pick one and press Internalize: it moves to a slot on the left and sits there for the time you set.
   When that time has passed you can write its solution. Each thought: {id,title,problem,solution,sk,dur,t0,sd,u} */
let tcSel=null,tcTab='p',tcEdit=false,tcSort=ls.get('hp_tcsort','status');
const TCU=[['hours',36e5],['days',864e5],['weeks',6048e5]];
const tcLast=ls.get('hp_tclast',{n:3,u:864e5});
const tcSt=t=>t.sd?'solved':!t.t0?'new':Date.now()>=t.t0+t.dur?'ready':'working';
const TCORD={ready:0,working:1,new:2,solved:3};
const tcLeft=ms=>{const m=Math.ceil(ms/6e4);if(m>=1440){const d=Math.floor(m/1440),h=Math.round((m%1440)/60);return d+' day'+(d>1?'s':'')+(h?' '+h+' h':'')}if(m>=60)return Math.floor(m/60)+' h '+(m%60)+' min';return Math.max(1,m)+' min'};
const tcFind=id=>X.thoughts.find(t=>t.id==id);
/* Each thought gets a figure cut from the poster, chosen from a hand-picked set that suits its voice (faces for Psyche, bodies for Physique, machines for Intellect, restless things for Motorics). */
const PW=706,PH=1238;
const CUT={F1:[440,232,64],F2:[555,368,62],F3:[520,1012,70],F4:[150,655,55],F5:[125,770,75],F6:[535,470,60],F7:[320,520,50],F8:[285,590,85],F9:[150,452,50],F10:[135,868,55],
 P1:[630,625,60],P2:[90,185,70],P3:[290,235,50],P4:[365,1030,50],P5:[535,860,55],P6:[440,975,50],
 I1:[55,45,45],I2:[425,505,60],I3:[520,160,50],I4:[650,950,45],I5:[598,455,40],I6:[415,320,45],I7:[585,735,40],I8:[240,1130,45],
 M1:[140,975,65],M2:[650,750,55],M3:[150,1165,50],M4:[50,1040,55]};
const POOL={psyche:['F1','F2','F3','F10','F4','F6','F9','F7','F5','F8'],physique:['P1','P2','P5','P6','P4','P3','F5','M4'],intellect:['I2','I3','I6','I1','I5','I4','I7','I8','F8'],motorics:['M1','P3','P4','M2','M3','M4','I7','P1']};
const clampP=v=>Math.max(0,Math.min(100,v));
function tcAssign(t){const pool=POOL[SGRP[t.sk]]||POOL.psyche,used=new Set(X.thoughts.filter(x=>x!==t).map(x=>x.im)),st=hash(t.id)%pool.length;
  for(let i=0;i<pool.length;i++){const k=pool[(st+i)%pool.length];if(!used.has(k)){t.im=k;return k}}t.im=pool[st];return t.im}
const tcIm=t=>CUT[t.im]?t.im:tcAssign(t);
/* square crop for the diamond */
const tcSq=t=>{const [x,y,h]=CUT[tcIm(t)];return `background-size:${(PW/(2*h)*100).toFixed(1)}% auto;background-position:${clampP((x-h)/(PW-2*h)*100).toFixed(1)}% ${clampP((y-h)/(PH-2*h)*100).toFixed(1)}%`};
/* wide crop for the banner: the visible width is twice the height */
const tcWide=t=>{const [x,y,h]=CUT[tcIm(t)];return `background-size:${(PW/(4*h)*100).toFixed(1)}% auto;background-position:${clampP((x-2*h)/(PW-4*h)*100).toFixed(1)}% ${clampP((y-h)/(PH-2*h)*100).toFixed(1)}%`};
const tcIcon=t=>`<span class="art" style="${tcSq(t)}"></span><svg class="rim" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,3 97,50 50,97 3,50" fill="none" stroke="#e3d3ad" stroke-opacity=".85" stroke-width="2.6"/></svg>`;
document.documentElement.style.setProperty('--poster',`url("${(window.IMG&&IMG['img/poster.jpg'])||new URL('img/poster.jpg',document.baseURI).href}")`);
function renderTC(){const T=X.thoughts.filter(t=>!t.off),sel=tcFind(tcSel)||null;if(!sel)tcSel=null;let ch=0;T.forEach(x=>{if(!CUT[x.im]){tcAssign(x);ch=1}});if(ch)saveX();
  /* slots */
  const inS=T.filter(t=>t.t0).sort((a,b)=>a.t0-b.t0),n=Math.max(9,Math.ceil((inS.length+1)/3)*3);
  $('#tcSlots').innerHTML=Array.from({length:n},(_,i)=>{const t=inS[i];
    return t?`<button type="button" class="slot full st-${tcSt(t)}${t.id===tcSel?' sel':''}" data-id="${t.id}" title="${esc(t.title)}"><span class="dm">${tcIcon(t)}${tcSt(t)==='solved'?'<b class="ck">✓</b>':''}</span><span class="lbl">${esc(t.title)}</span></button>`
      :'<div class="slot empty"><span class="dm"></span></div>'}).join('');
  /* list */
  const L=[...T].sort(tcSort==='az'?(a,b)=>a.title.localeCompare(b.title):tcSort==='date'?(a,b)=>b.id-a.id:(a,b)=>TCORD[tcSt(a)]-TCORD[tcSt(b)]||b.id-a.id);
  $$('#tcSortRow button').forEach(b=>b.classList.toggle('on',b.dataset.s===tcSort));
  $('#tcList').innerHTML=L.length?L.map(t=>`<div class="tl st-${tcSt(t)}${t.t0?' in':''}${t.id===tcSel?' sel':''}" data-id="${t.id}" role="button" tabindex="0"><i></i><span>${esc(t.title)}</span></div>`).join('')
    :'<div class="tl-empty mut">No thoughts yet. Write the first one above, and it will appear here.</div>';
  tcDetail()}
function tcDetail(){const t=tcFind(tcSel),box=$('#tcDetail');
  if(!t){box.innerHTML='<div class="td-empty mut">Choose a thought from the list.</div>';return}
  const st=tcSt(t),col=SK[t.sk]||'#8d84c4',left=t.t0+t.dur-Date.now();
  let h=`<div class="td-art" style="${tcWide(t)}"><h3 class="td-t"><span>${esc(t.title)}</span></h3></div><div class="td-body"><div class="td-sk" style="color:${col}">${esc(t.sk||'')}</div>
   <div class="td-tabs"><button data-tab="p" class="${tcTab==='p'?'on':''}">Problem</button><i>/</i><button data-tab="s" class="${tcTab==='s'?'on':''}">Solution</button></div>`;
  if(tcTab==='p'){
    if(tcEdit)h+=`<input type="text" id="tcEt" maxlength="60" value="${esc(t.title)}"><textarea id="tcEp" style="min-height:120px;margin-top:8px">${esc(t.problem)}</textarea><div class="row"><select id="tcEs">${skOptions(t.sk)}</select><button class="b" id="tcEsave">Save</button><button class="g" id="tcEcancel">Cancel</button></div>`;
    else{h+=`<p class="td-p">${esc(t.problem)}</p>`;
      if(st==='new')h+=`<div class="td-int"><label>Carry it for <input type="number" id="tcN" min="1" max="999" value="${tcLast.n}"> <select id="tcU">${TCU.map(u=>`<option value="${u[1]}"${u[1]===tcLast.u?' selected':''}>${u[0]}</option>`).join('')}</select></label><button class="b" id="tcGo">Internalize</button></div>`;
      if(st==='working')h+=`<div class="td-prog"><div class="bar"><i style="width:${Math.min(100,Math.round((Date.now()-t.t0)/t.dur*100))}%"></i></div><div class="mut">Internalizing. ${tcLeft(left)} left. You can write the solution when the time is up, or earlier if you like.</div></div>`;
      if(st==='ready')h+=`<div class="td-ready">You’ve carried this long enough. <button class="b" id="tcToS">Write the solution</button></div>`;
      h+=`<div class="row td-act"><button class="b sm" data-argue="${t.id}">Argue it out</button><button class="g sm" id="tcEdit">Edit</button></div>`}}
  else{
    if(st!=='solved'||tcEdit)h+=(st==='new'?`<p class="mut">You can write the solution any time, even before internalizing. Saving it marks the thought as solved.</p>`:st==='working'?`<p class="mut">Still internalizing (${tcLeft(left)} left), but if you already see it, you can write the solution now. Saving it marks the thought as solved.</p>`:'')+`<textarea id="tcSol" placeholder="What do you see now? What is the solution?" style="min-height:150px">${esc(t.solution||'')}</textarea><div class="row"><button class="b" id="tcSave">Save the solution</button>${st==='solved'?'<button class="g" id="tcEcancel">Cancel</button>':''}</div>`;
    else h+=`<p class="td-p">${esc(t.solution)}</p><div class="mut" style="margin:6px 0">Solved ${esc(fmt(t.sd))}</div><div class="row td-act"><button class="g sm" id="tcEdit">Edit the solution</button></div>`}
  h+=`<div class="row td-act" style="margin-top:10px"><button class="g sm" id="tcOff" title="Moves it down to Things you already know">Active ✓ · make inactive</button></div>`;
  box.innerHTML=h+'</div>'}
const tcDo=f=>e=>{f(e)};
function tcPick(id){tcSel=+id;tcTab='p';tcEdit=false;renderTC();if(innerWidth<700)$('#tcDetail').scrollIntoView({behavior:'smooth',block:'nearest'})}
$('#tcSlots').onclick=e=>{const b=e.target.closest('.slot.full');if(b)tcPick(b.dataset.id)};
$('#tcList').onclick=e=>{const b=e.target.closest('.tl');if(b)tcPick(b.dataset.id)};
$('#tcList').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('tl')){e.preventDefault();tcPick(e.target.dataset.id)}};
$('#tcSortRow').onclick=e=>{const s=e.target.dataset.s;if(s){tcSort=s;ls.set('hp_tcsort',s);renderTC()}};
$('#tcDetail').onclick=e=>{const t=tcFind(tcSel),id=e.target.id;if(!t)return;const now=Date.now();
  if(e.target.dataset.tab){tcTab=e.target.dataset.tab;tcEdit=false;return tcDetail()}
  if(id==='tcGo'){const n=Math.max(1,Math.min(999,+$('#tcN').value||1)),u=+$('#tcU').value;tcLast.n=n;tcLast.u=u;ls.set('hp_tclast',tcLast);t.dur=n*u;t.t0=now;t.u=now;saveX();return renderTC()}
  if(id==='tcToS'){tcTab='s';return tcDetail()}
  if(id==='tcEdit'){tcEdit=true;return tcDetail()}
  if(id==='tcEcancel'){tcEdit=false;return tcDetail()}
  if(id==='tcEsave'){const ti=$('#tcEt').value.trim(),p=$('#tcEp').value.trim();if(!ti||!p)return;t.title=ti;t.problem=p;const g0=SGRP[t.sk];t.sk=$('#tcEs').value||t.sk;if(SGRP[t.sk]!==g0)t.im='';t.u=now;tcEdit=false;saveX();return renderTC()}
  if(id==='tcSave'){const s=$('#tcSol').value.trim();if(!s)return;t.solution=s;t.sd=t.sd||now;t.u=now;tcEdit=false;saveX();renderTC();typeof say==='function'&&say('VOLITION','You carried it, and you solved it. Well done.');return}
  if(id==='tcOff'){t.off=1;t.u=now;tcSel=null;saveX();renderTC();typeof renderLight==='function'&&renderLight();typeof say==='function'&&say('VOLITION','Put away. It now lives in Things you already know.')}};
$('#tcSk').innerHTML='<option value="">Voice: choose for me</option>'+skOptions('');
$('#tcAdd').onclick=()=>{const ti=$('#tcT').value.trim(),p=$('#tcP').value.trim();if(!ti||!p){$('#tcMsg').textContent='Give it a title and describe the problem.';return}
  $('#tcMsg').textContent='';const id=Date.now();X.thoughts.push({id,title:ti,problem:p,solution:'',sk:$('#tcSk').value||classify(ti+' '+p),dur:0,t0:0,sd:0,u:id});
  $('#tcT').value='';$('#tcP').value='';saveX();tcSel=id;tcTab='p';tcEdit=false;tcSort=tcSort==='az'?'az':tcSort;renderTC()};
setInterval(()=>{const a=document.activeElement;if(document.hidden||!$('#light').classList.contains('on')||(a&&a.closest&&a.closest('#tcDetail')))return;renderTC()},30000);
