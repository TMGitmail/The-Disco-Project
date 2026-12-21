/* So Me: a board of people (characters, real or not) you relate to. Items live in X.me:
   character {t:'c',id,name,kind,src,why,lines:[],traits:[],first,share,tell,x,y,u}   (x,y = place on the board, 0..1; picture in IndexedDB key 'p'+id)
   string    {t:'l',id,a,b,why,u}                                                      (a string you tied yourself)
   Suggested strings are never stored: they are found from shared traits, shared words in "why" and shared sources. */
const MEK={tv:'TV series',film:'Film',game:'Game',book:'Book',anime:'Anime / comic',char:'Characters',person:'People',place:'Places',city:'Cities',music:'Music',object:'Objects',other:'Other'};
const METR=['avoids closeness','funny when scared','hides the pain','loyal to a fault','overthinks everything','people-pleaser','lonely','stubborn','soft underneath','sarcastic','perfectionist','dreamer','protective','self-sabotaging','curious','an outsider','a caretaker','angry underneath','romantic','independent','tired','hopeful anyway'];
let meView=ls.get('hp_meview','board'),meHi=null,meFilter=null,meTie=null,meAutoOn=ls.get('hp_meauto',1)!=0,meOpen=null,meEdit=null,meFound=false,meImgBlob=null;
const meC=()=>X.me.filter(x=>x.t==='c'),meL=()=>X.me.filter(x=>x.t==='l'),meFind=id=>X.me.find(x=>x.id==id);
const meRot=id=>((id%9)-4)*.8;
const meU={};
async function mePaint(root){for(const e of $$('[data-p]',root||document)){const id=e.dataset.p;if(!meU[id]){const b=await getV('p'+id);if(!b)continue;meU[id]=URL.createObjectURL(b)}if(e.isConnected)e.style.backgroundImage=`url("${meU[id]}")`;e.classList.add('img')}}
const meDone=c=>!!(c.why&&c.lines.length&&c.traits.length&&c.first&&c.share&&c.tell);
const meWords=t=>new Set((t||'').toLowerCase().replace(/[^a-záéíóöőúüű\s]/g,' ').split(/\s+/).filter(w=>w.length>4&&!/^(hogy|mert|akkor|amikor|vagyok|voltam|olyan|mindig|valami|ahogy|there|their|about|because|always|never|really|would|could|every|something|these|those|while|which|where|being|other|still)$/.test(w)));
/* meaning-based connections: themes (word stems, English + Hungarian) found locally, plus Claude's own reading when it is available */
const METH={'loneliness':['lone','alone','isolat','outsider','single','magány','egyedül','magá'],'hiding the pain':['hide','hid','mask','pretend','fake','façade','facade','suppress','numb','rejt','álarc','eltit','színlel'],'humour as armour':['joke','funny','humo','sarcas','laugh','irony','vicc','nevet','humor','cinik'],'fear of closeness':['closeness','intima','avoid','push away','distan','wall','guard','trust','abandon','attach','közel','távol','bizalm','fal','elhagy'],'guilt and redemption':['guilt','redeem','redemp','forgiv','shame','regret','sorry','atone','bűn','bűntud','szégyen','megbocs'],'longing':['long','miss','nostalg','yearn','memor','past','remember','vágy','hiány','emlék','múlt','nosztalg'],'anger':['anger','angry','rage','fury','bitter','resent','düh','harag','mérges','keser'],'healing':['heal','recover','hope','mend','better','grow','gyógy','remény','felépül','fejlőd'],'home':['home','belong','roots','house','family','otthon','haza','család','gyökér'],'escape':['escape','run away','flee','leave','travel','wander','freedom','menek','szabad','elutaz','kóbor'],'self-destruction':['destroy','sabot','drink','addict','burn','spiral','reckless','self-harm','önpusztít','ivás','függ'],'identity':['identity','who i am','mirror','real self','authentic','purpose','lost','kilétem','identit','önmag','valódi'],'love':['love','romanc','heart','kiss','passion','desire','szerelem','szeret','szív','romant'],'perfectionism':['perfect','control','achiev','expect','high standard','tökéletes','kontroll','elvárás'],'caring for others':['care','protect','rescue','save','nurtur','loyal','devot','gondoskod','véd','hűség','megment'],'melancholy':['sad','melanch','grief','loss','mourn','tired','empty','dark','szomor','gyász','veszt','fáradt','üres','sötét']};
const meTxt=c=>(c.name+' '+(c.src||'')+' '+c.why+' '+c.lines.join(' ')+' '+c.traits.join(' ')+' '+c.share+' '+c.first+' '+c.tell).toLowerCase();
const meThemes=c=>{const x=meTxt(c);return Object.keys(METH).filter(k=>METH[k].some(s=>x.includes(s)))};
let meSem=ls.get('hp_mesem',{sig:'',list:[]}),meSemBusy=false;
const meSig=()=>{let h=0;const s=meC().map(c=>c.id+meTxt(c)).join('|');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return meC().length+':'+h};
function meAuto(){const C=meC(),man=new Set(meL().map(l=>[l.a,l.b].sort().join('-'))),out=new Map(),ids=new Set(C.map(c=>c.id));
  const key=(a,b)=>[a,b].sort().join('-');
  (meSem.list||[]).forEach(s=>{if(ids.has(s.a)&&ids.has(s.b)&&!man.has(key(s.a,s.b)))out.set(key(s.a,s.b),{a:s.a,b:s.b,why:s.why,sc:9})});
  for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j],k=key(a.id,b.id);if(man.has(k)||out.has(k))continue;
    const ta=meThemes(a),tb=meThemes(b),sh=ta.filter(t=>tb.includes(t)),ts=a.traits.filter(t=>b.traits.includes(t)),same=a.src&&a.src.trim().toLowerCase()===(b.src||'').trim().toLowerCase();
    const sc=sh.length*2+ts.length*3+(same?2:0);if(sc<2)continue;
    out.set(k,{a:a.id,b:b.id,sc,why:[sh.length?'both touch on '+sh.slice(0,2).join(' and '):'',ts.length?'both: '+ts.join(', '):'',same?'both from '+a.src:''].filter(Boolean).join(' · ')})}
  return [...out.values()].sort((x,y)=>y.sc-x.sc)}
async function meAsk(){const C=meC();if(C.length<2)return;const sig=meSig();if(meSem.sig===sig||meSemBusy)return;
  const c=window.claude;if(!(c&&c.use))return;meSemBusy=true;$('#meFindM').textContent='Reading between the lines…';
  try{const sm=await c.use('sample');if(!sm)return;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),40000);
    const items=C.map(x=>({id:x.id,name:x.name,kind:MEK[x.kind]||'',from:x.src,why:x.why,lines:x.lines.slice(0,4),traits:x.traits,share:x.share}));
    const r=await sm.json('These are things a person collected because they feel deeply like themselves. Find up to 14 pairs that connect through MEANING (shared feeling, theme, wound, way of coping, longing), not through identical words. Each reason is one short plain sentence (max 14 words) saying what truly links them, written to the person ("you"). Items: '+JSON.stringify(items)+' Answer ONLY with JSON: {"pairs":[{"a":<id>,"b":<id>,"why":"..."}]}',{signal:ac.signal,cache:false,modelTier:'default'});clearTimeout(to);
    const ps=((r&&r.pairs)||[]).filter(p=>p&&meFind(p.a)&&meFind(p.b)&&p.a!==p.b&&p.why).map(p=>({a:+p.a,b:+p.b,why:String(p.why).slice(0,140)}));
    meSem={sig,list:ps};ls.set('hp_mesem',meSem)}catch(e){}finally{meSemBusy=false;const m=$('#meFindM');if(m)m.textContent=''}}
function renderMe(){const sec=$('#me');if(!sec)return;$('#meV').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===meView));
  $('#meBoardW').hidden=meView!=='board';$('#meShelf').hidden=meView!=='shelf';$('#meAutoL').hidden=meView!=='board';
  $('#meAuto').checked=meAutoOn;$('#meTieB').classList.toggle('on',!!meTie);
  const C=meC();$('#meEmpty').hidden=C.length>0;meKindBar();
  if(meView==='board')meBoard();else meShelf();meTraits();meFoundList()}
/* ----- board: always a tidy grid, cards shrink so every visible one fits ----- */
let meKinds=new Set(ls.get('hp_mekinds',[]));
const meVis=()=>meC().filter(c=>!meKinds.size||meKinds.has(c.kind||'other')).sort((a,b)=>a.id-b.id);
function meCardH(w){const s=w/118,fs=Math.max(8.5,13*s);return Math.ceil(14*s+(w-16*s)+fs*.4+fs*1.15*2+4)}
function meGeom(n,W,H){const mob=W<520,min=mob?66:34,fit=w=>{const cols=Math.max(1,Math.floor((W-14)/(w+14))),rows=Math.ceil(n/cols);return{w,cols,rows,need:rows*(meCardH(w)+16)+12}};let w=118,g=fit(w);for(;w>=min;w-=2){g=fit(w);if(g.need<=H)break}if(w<min)g=fit(min);return g}
function meBoard(){const B=$('#meB'),C=meVis();B.style.height=Math.max(380,Math.min(innerHeight-250,720))+'px';
  B.innerHTML='<svg id="meS"></svg>'+C.map(c=>`<div class="mep${meFilter&&!c.traits.includes(meFilter)?' dim':''}${meDone(c)?' gold':''}${meTie&&meTie.a===c.id?' tie':''}" data-id="${c.id}" title="${esc(c.name)}" style="--r:${meRot(c.id)}deg"><i class="pin"></i><i class="tape"></i><div class="mep-i" data-p="${c.id}"><span>${esc((c.name||'?')[0].toUpperCase())}</span></div><div class="mep-n">${esc(c.name)}</div></div>`).join('');
  mePlace();mePaint(B)}
function mePlace(){const B=$('#meB');if(!B)return;const W=B.clientWidth,els=$$('.mep',B),n=els.length;if(W<520)B.style.height=Math.max(380,Math.min(innerHeight-250,720))+'px';let H=B.clientHeight;if(!n){meStrings();return}
  let g=meGeom(n,W,H);if(W<520&&g.need>H){B.style.height=g.need+'px';H=B.clientHeight;g=meGeom(n,W,H)}const s=g.w/118;B._g=g;
  els.forEach(e=>{e.style.width=g.w+'px';e.style.fontSize=(13*s)+'px';e.style.setProperty('--fs',Math.max(8.5,13*s)+'px');e.style.padding=(8*s)+'px '+(8*s)+'px '+(6*s)+'px';e.classList.toggle('tiny',g.w<62)});
  const w=els[0].offsetWidth,h=Math.max(...els.map(e=>e.offsetHeight)),P=[],gap=11;
  const fits=(x,y)=>x>=0&&y>=0&&x+w<=W&&y+h<=H&&P.every(q=>x+w+gap<=q.x||q.x+w+gap<=x||y+h+gap<=q.y||q.y+h+gap<=y);
  const by={};meVis().forEach(c=>by[c.id]=c);
  els.forEach(e=>{const c=by[e.dataset.id];if(c&&c.x!=null)P.push({id:e.dataset.id,e,x:Math.round(c.x*Math.max(0,W-w)),y:Math.round(c.y*Math.max(0,H-h))})});
  for(let k=0;k<40;k++){let mv=false;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],ox=Math.min(a.x+w,b.x+w)-Math.max(a.x,b.x)+gap,oy=Math.min(a.y+h,b.y+h)-Math.max(a.y,b.y)+gap;
    if(ox>0&&oy>0){mv=true;if(ox<oy){const d=ox/2*(a.x<b.x?1:-1);a.x-=d;b.x+=d}else{const d=oy/2*(a.y<b.y?1:-1);a.y-=d;b.y+=d}P.forEach(q=>{q.x=Math.max(0,Math.min(W-w,q.x));q.y=Math.max(0,Math.min(H-h,q.y))})}}if(!mv)break}
  if(P.some((a,i)=>P.some((b,j)=>j>i&&a.x<b.x+w&&b.x<a.x+w&&a.y<b.y+h&&b.y<a.y+h))){const cw0=W/g.cols,ch0=H/g.rows;P.sort((a,b)=>a.y-b.y||a.x-b.x).forEach((q,i)=>{q.x=Math.round((i%g.cols)*cw0+(cw0-w)/2);q.y=Math.round(Math.floor(i/g.cols)*ch0+(ch0-h)/2)})}
  els.forEach(e=>{if(P.some(q=>q.id===e.dataset.id))return;let hit=null;const cw=W/g.cols,ch=H/g.rows;for(let r=0;r<g.rows&&!hit;r++)for(let q=0;q<g.cols;q++){const x=Math.round(q*cw+(cw-w)/2),y=Math.round(r*ch+(ch-h)/2);if(fits(x,y)){hit={x,y};break}}for(let y=4;!hit&&y+h<=H;y+=Math.max(8,h/3))for(let x=4;x+w<=W;x+=Math.max(8,w/3))if(fits(x,y)){hit={x,y};break}
    if(!hit)hit={x:Math.random()*Math.max(0,W-w),y:Math.random()*Math.max(0,H-h)};P.push({id:e.dataset.id,e,...hit});const c=by[e.dataset.id];if(c){c.x=hit.x/Math.max(1,W-w);c.y=hit.y/Math.max(1,H-h)}});
  P.forEach(q=>{q.e.style.left=Math.round(q.x)+'px';q.e.style.top=Math.round(q.y)+'px'});
  B._P=P;meStrings();meFollow(380)}
function meFollow(ms){const t0=performance.now(),f=()=>{meStrings();if(performance.now()-t0<ms)requestAnimationFrame(f)};requestAnimationFrame(f)}
function mePin(id){const e=$(`#meB .mep[data-id="${id}"]`);if(!e)return null;return{x:e.offsetLeft+e.offsetWidth/2,y:e.offsetTop+9}}
function meStrings(){const S=$('#meS');if(!S)return;const B=$('#meB');S.setAttribute('viewBox',`0 0 ${B.clientWidth} ${B.clientHeight}`);let h='';
  const one=(a,b,cls,why)=>{const p=mePin(a),q=mePin(b);if(!p||!q)return;const d=Math.hypot(p.x-q.x,p.y-q.y),cy=(p.y+q.y)/2+Math.min(60,d*.2),on=meHi&&(meHi===a||meHi===b),off=meHi&&!on;
    h+=`<path d="M${p.x} ${p.y}Q${(p.x+q.x)/2} ${cy} ${q.x} ${q.y}" class="str ${cls}${on?' hi':''}${off?' lo':''}"><title>${esc(why||'')}</title></path>`};
  if(meAutoOn)meAuto().forEach(s=>one(s.a,s.b,'auto',s.why));meL().forEach(l=>one(l.a,l.b,'man',l.why));S.innerHTML=h}
/* dragging a card: it stays exactly where you drop it (nudged only if it would land on another card) */
(()=>{let d=null;const B=()=>$('#meB');
  document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('#meB .mep');if(!el)return;d={el,id:el.dataset.id,sx:e.clientX,sy:e.clientY,ox:el.offsetLeft,oy:el.offsetTop,moved:false};try{el.setPointerCapture(e.pointerId)}catch(_){}});
  document.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.hypot(dx,dy)<5)return;d.moved=true;d.el.classList.add('drag');const b=B();
    d.el.style.left=Math.max(0,Math.min(b.clientWidth-d.el.offsetWidth,d.ox+dx))+'px';d.el.style.top=Math.max(0,Math.min(b.clientHeight-d.el.offsetHeight,d.oy+dy))+'px';meStrings()});
  const end=()=>{if(!d)return;const{el,id,moved}=d;d=null;el.classList.remove('drag');if(!moved)return meTap(+id);
    const b=B(),W=b.clientWidth,H=b.clientHeight,w=el.offsetWidth,h=el.offsetHeight,gap=11,others=(b._P||[]).filter(q=>q.id!==id).map(q=>({x:q.e.offsetLeft,y:q.e.offsetTop}));
    const free=(x,y)=>x>=0&&y>=0&&x+w<=W&&y+h<=H&&others.every(q=>x+w+gap<=q.x||q.x+w+gap<=x||y+h+gap<=q.y||q.y+h+gap<=y);
    let x=el.offsetLeft,y=el.offsetTop,ok=free(x,y);
    if(!ok){let best=null,bd=1e9;for(let yy=0;yy+h<=H;yy+=6)for(let xx=0;xx+w<=W;xx+=6)if(free(xx,yy)){const dd=Math.hypot(xx-x,yy-y);if(dd<bd){bd=dd;best={x:xx,y:yy}}}if(best){x=best.x;y=best.y;ok=true}}
    const c=meFind(+id);if(c&&ok){c.x=x/Math.max(1,W-w);c.y=y/Math.max(1,H-h);c.u=Date.now();saveX()}mePlace()};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',()=>{if(d){d.el.classList.remove('drag');d=null;mePlace()}});
  document.addEventListener('pointerover',e=>{const el=e.target.closest('#meB .mep');const id=el?+el.dataset.id:null;if(id!==meHi){meHi=id;if($('#meS'))meStrings()}})})();
addEventListener('resize',()=>{if($('#me').offsetParent!==null&&meView==='board')meBoard()});
function meKindBar(){const C=meC(),n={};C.forEach(c=>{const k=c.kind||'other';n[k]=(n[k]||0)+1});const ks=Object.keys(MEK).filter(k=>n[k]);const box=$('#meK');box.hidden=ks.length<2;
  box.innerHTML=ks.length<2?'':`<button data-k="" class="${meKinds.size?'':'on'}">All <small>${C.length}</small></button>`+ks.map(k=>`<button data-k="${k}" class="${meKinds.has(k)?'on':''}">${MEK[k]} <small>${n[k]}</small></button>`).join('')}
$('#meK').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(!k)meKinds.clear();else meKinds.has(k)?meKinds.delete(k):meKinds.add(k);ls.set('hp_mekinds',[...meKinds]);renderMe()};
function meTap(id){const c=meFind(id);if(!c)return;
  if(meTie){if(!meTie.a){meTie.a=id;$('#meTieM').textContent='Now the second one.';return renderMe()}
    if(meTie.a===id)return;meTie.b=id;const a=meFind(meTie.a);$('#meTieF').hidden=false;$('#meTieM').textContent='What connects '+a.name+' and '+c.name+' share?';$('#meTieW').focus();return}
  meShow(id)}
/* ----- shelf ----- */
function meShelf(){const C=meVis(),g={};C.forEach(c=>(g[c.kind||'other']=g[c.kind||'other']||[]).push(c));
  $('#meShelf').innerHTML=Object.keys(MEK).filter(k=>g[k]).map(k=>`<div class="mes"><h3>${MEK[k]}</h3><div class="mes-row">${g[k].sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<button class="mes-t${meFilter&&!c.traits.includes(meFilter)?' dim':''}${meDone(c)?' gold':''}" data-id="${c.id}" title="${esc(c.name)}"><div class="mes-i" data-p="${c.id}"><span>${esc((c.name||'?')[0].toUpperCase())}</span></div><b>${esc(c.name)}</b>${c.src?`<i>${esc(c.src)}</i>`:''}</button>`).join('')}<button class="mes-t ghost" data-add="${k}"><div class="mes-i"><span>?</span></div><b>???</b></button></div></div>`).join('')||'';
  mePaint($('#meShelf'))}
$('#meShelf').onclick=e=>{const b=e.target.closest('.mes-t');if(!b)return;if(b.dataset.add)return meForm(null,b.dataset.add);meShow(+b.dataset.id)};
/* ----- who am I, by them ----- */
function meTraits(){const C=meC(),n={};C.forEach(c=>c.traits.forEach(t=>n[t]=(n[t]||0)+1));const k=Object.keys(n).sort((a,b)=>n[b]-n[a]||a.localeCompare(b)),box=$('#meT');
  if(!k.length){box.innerHTML='';box.parentElement.hidden=true;return}box.parentElement.hidden=false;const top=k.filter(t=>n[t]>1).slice(0,3);
  $('#meCore').textContent=top.length?'Through all of these, you are: '+top.join(', ')+'.':'Add the same trait to two things and your pattern starts to show.';
  box.innerHTML=k.map(t=>`<button class="mtr${meFilter===t?' on':''}" data-t="${esc(t)}" style="--s:${.85+Math.min(n[t],6)*.12}">${esc(t)} <small>${n[t]}</small></button>`).join('')}
$('#meT').onclick=e=>{const b=e.target.closest('.mtr');if(!b)return;meFilter=meFilter===b.dataset.t?null:b.dataset.t;renderMe()};
/* ----- connections found for you ----- */
function meFoundList(){const box=$('#meFound');box.hidden=!meFound;if(!meFound){box.innerHTML='';return}const A=meAuto(),M=meL(),nm=id=>(meFind(id)||{}).name||'?';
  box.innerHTML='<div class="mut" id="meFindM"></div>'+(A.length?'<h4>Suggested</h4>'+A.slice(0,12).map(s=>`<div class="mef"><span><b>${esc(nm(s.a))}</b> ↔ <b>${esc(nm(s.b))}</b><br><small>${esc(s.why)}</small></span><button class="g sm" data-k="${s.a}|${s.b}">Tie it</button></div>`).join(''):'<p class="mut">No connections yet. Write why each one is you, and the threads will show.</p>')+
    (M.length?'<h4>Your strings</h4>'+M.map(l=>`<div class="mef"><span><b>${esc(nm(l.a))}</b> ↔ <b>${esc(nm(l.b))}</b><br><small>${esc(l.why||'')}</small></span><button class="g sm" data-d="${l.id}">Cut</button></div>`).join(''):'')}
$('#meFound').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){const[a,c]=b.dataset.k.split('|').map(Number),s=meAuto().find(x=>x.a===a&&x.b===c);X.me.push({t:'l',id:Date.now(),a,b:c,why:s?s.why:'',u:Date.now()});saveX();renderMe()}
  else if(b.dataset.d&&sure(b)){const id=+b.dataset.d;tomb(id);X.me=X.me.filter(x=>x.id!==id);saveX();renderMe()}};
$('#meFind').onclick=async()=>{meFound=!meFound;if(meFound){meAutoOn=true;ls.set('hp_meauto',1)}renderMe();$('#meFind').classList.toggle('on',meFound);if(meFound){$('#meFound').scrollIntoView({behavior:'smooth',block:'nearest'});await meAsk();renderMe()}};

$('#meAuto').onchange=e=>{meAutoOn=e.target.checked;ls.set('hp_meauto',meAutoOn?1:0);meStrings()};
$('#meV').onclick=e=>{const b=e.target.closest('button');if(!b)return;meView=b.dataset.v;ls.set('hp_meview',meView);renderMe()};
$('#meTieB').onclick=()=>{meTie=meTie?null:{a:null,b:null};$('#meTieF').hidden=true;$('#meTieM').textContent=meTie?'Tap the first one.':'';renderMe()};
$('#meTieS').onclick=()=>{if(!meTie||!meTie.a||!meTie.b)return;X.me.push({t:'l',id:Date.now(),a:meTie.a,b:meTie.b,why:$('#meTieW').value.trim(),u:Date.now()});saveX();meTie=null;$('#meTieW').value='';$('#meTieF').hidden=true;$('#meTieM').textContent='';renderMe()};
$('#meTieC').onclick=()=>{meTie=null;$('#meTieW').value='';$('#meTieF').hidden=true;$('#meTieM').textContent='';renderMe()};
$('#meAdd').onclick=()=>meForm(null);$('#meAdd2').onclick=()=>meForm(null);
/* ----- the card: front and back ----- */
function meShow(id){const c=meFind(id);if(!c)return;meOpen=id;const o=$('#meo');o.hidden=false;document.body.style.overflow='hidden';
  const rel=meL().filter(l=>l.a===id||l.b===id).map(l=>{const o2=meFind(l.a===id?l.b:l.a);return o2?`<li><b>${esc(o2.name)}</b>${l.why?' · '+esc(l.why):''}</li>`:''}).join('')+meAuto().filter(s=>s.a===id||s.b===id).map(s=>{const o2=meFind(s.a===id?s.b:s.a);return o2?`<li class="sug"><b>${esc(o2.name)}</b> · ${esc(s.why)} <em>(suggested)</em></li>`:''}).join('');
  $('#meoC').innerHTML=`<div class="mef-card" id="mfc"><div class="mef-f front"><div class="mef-img" data-p="${c.id}"><span>${esc((c.name||'?')[0].toUpperCase())}</span></div><div class="mef-nm">${esc(c.name)}</div><div class="mef-sub">${esc(c.src||'')}${c.src?' · ':''}${MEK[c.kind]||''}</div><div class="mef-hint">tap to turn it over</div></div>
  <div class="mef-f back"><div class="mef-sc"><h3>${esc(c.name)}</h3>${c.traits.length?`<div class="mtrs">${c.traits.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
  ${c.about?`<p class="me-about">${esc(c.about)}</p>`:''}${c.why?`<h4>Why this is me</h4><p>${esc(c.why).replace(/\n/g,'<br>')}</p>`:''}${c.lines.length?`<h4>Words</h4>${c.lines.map(l=>`<blockquote>${esc(l)}</blockquote>`).join('')}`:''}
  ${c.first?`<h4>When I first met it</h4><p>${esc(c.first)}</p>`:''}${c.share?`<h4>What we share</h4><p>${esc(c.share)}</p>`:''}${c.tell?`<h4>What I’d tell it</h4><p>${esc(c.tell)}</p>`:''}
  ${rel?`<h4>Tied to</h4><ul class="mrel">${rel}</ul>`:''}${!c.why&&!c.lines.length&&!c.first&&!c.share&&!c.tell?'<p class="mut">Nothing written yet. Press Edit.</p>':''}</div></div></div>
  <div class="row meo-act"><button class="g" id="meFlip">Turn over</button><button class="g" id="meEd">Edit</button><button class="g" id="meDel">Delete</button><button class="b" id="meX">Close</button></div>`;
  mePaint($('#meoC'))}
function meClose(){$('#meo').hidden=true;document.body.style.overflow='';meOpen=null;meEdit=null}
$('#meo').onclick=e=>{const t=e.target;
  if(t.id==='meo'||t.id==='meX')return meClose();
  if(t.closest('#mfc')||t.id==='meFlip')return $('#mfc').classList.toggle('flip');
  if(t.id==='meEd')return meForm(meOpen);
  if(t.id==='meDel'&&sure(t)){const id=meOpen;[id,...meL().filter(l=>l.a===id||l.b===id).map(l=>l.id)].forEach(x=>{tomb(x);if(x===id)delV('p'+x)});X.me=X.me.filter(x=>x.id!==id&&!(x.t==='l'&&(x.a===id||x.b===id)));saveX();meClose();renderMe()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#meo').hidden&&!$('#mef').hidden)return meFormClose();if(e.key==='Escape'&&!$('#meo').hidden)meClose()});
/* ----- add / edit ----- */
let meTr=[];
function meForm(id,kind){const c=id?meFind(id):null;meEdit=id||0;meImgBlob=null;meTr=c?[...c.traits]:[];const f=$('#mef');f.hidden=false;$('#meo').hidden=false;document.body.style.overflow='hidden';
  $('#mefT').textContent=c?'Edit '+c.name:'Add something that is very you';
  $('#mfN').value=c?c.name:'';$('#mfK').value=c?c.kind:kind||'tv';$('#mfS').value=c?c.src:'';$('#mfW').value=c?c.why:'';$('#mfAb').value=c?(c.about||''):'';$('#mfCand').hidden=true;$('#mfCand').innerHTML='';$('#mfLk').textContent='';meLkOn=!c;$('#mfL').value=c?c.lines.join('\n'):'';$('#mf1').value=c?c.first:'';$('#mf2').value=c?c.share:'';$('#mf3').value=c?c.tell:'';
  const pv=$('#mfP');pv.style.backgroundImage='';pv.classList.remove('img');pv.dataset.p=c?c.id:'';pv.querySelector('span').textContent=c?(c.name||'?')[0].toUpperCase():'＋';if(c)mePaint(pv);
  $('#mfDl').innerHTML=[...new Set([...METR,...meC().flatMap(x=>x.traits)])].map(t=>`<option value="${esc(t)}">`).join('');meTrR();setTimeout(()=>{if(!document.activeElement||document.activeElement===document.body)$('#mfN').focus()},50)}
function meTrR(){$('#mfTc').innerHTML=meTr.map((t,i)=>`<button type="button" class="mtr on" data-i="${i}">${esc(t)} ✕</button>`).join('')}
function meTrAdd(){const v=$('#mfT').value.trim().toLowerCase();if(v&&!meTr.includes(v))meTr.push(v);$('#mfT').value='';meTrR()}
$('#mfT').onkeydown=e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();meTrAdd()}};$('#mfT').onchange=meTrAdd;$('#mfTa').onclick=meTrAdd;
$('#mfTc').onclick=e=>{const b=e.target.closest('button');if(b){meTr.splice(+b.dataset.i,1);meTrR()}};
function meFormClose(){$('#mef').hidden=true;if(meOpen==null)$('#meo').hidden=true;else if(!meFind(meOpen))meClose();document.body.style.overflow=$('#meo').hidden?'':'hidden'}
async function meTake(file){if(!file||!/^image\//.test(file.type))return;const u=URL.createObjectURL(file),im=new Image();im.src=u;await new Promise(r=>{im.onload=r;im.onerror=r});
  const m=640,k=Math.min(1,m/Math.max(im.width||m,im.height||m)),cv=document.createElement('canvas');cv.width=Math.round((im.width||m)*k);cv.height=Math.round((im.height||m)*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
  meImgBlob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));const pv=$('#mfP');pv.style.backgroundImage=`url("${cv.toDataURL('image/jpeg',.6)}")`;pv.classList.add('img')}
$('#mfP').onclick=()=>$('#mfF').click();$('#mfF').onchange=e=>{meTake(e.target.files[0]);e.target.value=''};
$('#mef').addEventListener('dragover',e=>e.preventDefault());$('#mef').addEventListener('drop',e=>{const f=[...(e.dataTransfer.files||[])].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();meTake(f)}});
document.addEventListener('paste',e=>{if($('#mef').hidden)return;const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(x=>x.type.startsWith('image/'));if(it){e.preventDefault();meTake(it.getAsFile())}});
$('#mfC').onclick=meFormClose;
$('#mfSv').onclick=async()=>{meTrAdd();const name=$('#mfN').value.trim();if(!name){$('#mfM').textContent='Give it a name first.';return}$('#mfM').textContent='';
  const v={name,kind:$('#mfK').value,src:$('#mfS').value.trim(),why:$('#mfW').value.trim(),about:$('#mfAb').value.trim(),lines:$('#mfL').value.split('\n').map(x=>x.trim()).filter(Boolean),traits:[...meTr],first:$('#mf1').value.trim(),share:$('#mf2').value.trim(),tell:$('#mf3').value.trim(),u:Date.now()};
  let c=meEdit?meFind(meEdit):null;if(c)Object.assign(c,v);else{c={t:'c',id:Date.now(),...v,x:null,y:null};X.me.push(c)}
  if(meImgBlob){await putV('p'+c.id,meImgBlob);delete meU[c.id]}
  saveX();$('#mef').hidden=true;const keep=meOpen;renderMe();if(keep&&meFind(keep))meShow(keep);else{$('#meo').hidden=true;document.body.style.overflow='';meOpen=null}};

/* ----- recognise famous series, characters, books...: offer pictures and a short description ----- */
let meLkOn=false,meLkT=null,meLkN=0,meCands=[],meCandSel=-1;
const meTo=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const meClip=(s,n)=>{s=(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n).replace(/\s\S*$/,'')+'…':s};
/* what a Wikipedia short description should look like for each category, so "Rome" under Cities is the city, not the TV series */
const meDesc={tv:/television|tv series|series|sitcom|miniseries|web series|anime/i,film:/film|movie|animated/i,game:/video game|game|franchise/i,book:/novel|book|poem|play|story|manga|comic|series|trilogy|memoir/i,anime:/anime|manga|comic|animated|series|graphic novel|webtoon/i,char:/character|fictional|protagonist|villain|mascot/i,person:/\b(actor|actress|singer|rapper|musician|composer|author|writer|poet|politician|president|philosopher|scientist|painter|director|footballer|player|athlete|comedian|model|born|\d{4}\s*[–-])/i,place:/city|town|village|capital|country|island|mountain|lake|park|region|municipality|county|river|building|museum|castle|landmark|beach|valley|district|neighbourhood|neighborhood|street|bridge|tower|church|palace|square|station|airport|state|province|sea|forest|desert|bay|coast/i,city:/city|town|village|capital|municipality|metropolis|commune|borough|district|county seat|urban/i,music:/band|album|song|single|singer|musician|rapper|group|duo|composer|record|ep\b|music/i};
const meHint={tv:' television series',film:' film',game:' video game',book:' novel',anime:' anime manga',char:' fictional character',person:'',place:'',city:' city',music:' band album',object:'',other:''};
async function meWiki(q,lang,k){try{const hint=lang==='en'?(meHint[k]||''):'';
  const get=async t=>{const u=`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(t)}&gsrlimit=10&prop=pageimages%7Cextracts%7Cdescription&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&exsentences=2&exlimit=max`;
    const r=await fetch(u),d=await r.json();return Object.values((d.query&&d.query.pages)||{}).sort((a,b)=>a.index-b.index).filter(x=>x.thumbnail&&x.thumbnail.source).map(x=>({title:x.title.replace(/\s*\((?:[^)]*(?:film|series|novel|character|band|album|video game|TV|city|town)[^)]*)\)$/i,''),img:x.thumbnail.source,about:meClip(x.extract||x.description,300),desc:x.description||'',tag:'Wikipedia'}))};
  let l=await get(q+hint);if(hint)l=l.concat((await get(q)).filter(x=>!l.some(y=>y.img===x.img)));
  l=l.filter(x=>!/^(List|Lists|Index) of /i.test(x.title));const re=lang==='en'?meDesc[k]:null;if(re){const ok=l.filter(x=>re.test(x.desc+' '+x.about.slice(0,140))),rest=l.filter(x=>!ok.includes(x));l=k==='char'?(ok.length?ok:rest.slice(0,2)):ok.length>=2?ok.concat(rest.slice(0,1)):ok.concat(rest)}
  return l}catch(e){return[]}}
async function meTvmaze(q){try{const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q)),d=await r.json();
  return d.filter(x=>x.show&&x.show.image).map(x=>({title:x.show.name,img:(x.show.image.original||x.show.image.medium).replace(/^http:/,'https:'),about:meClip((x.show.summary||'').replace(/<[^>]+>/g,''),300),tag:'TV'+(x.show.premiered?' · '+x.show.premiered.slice(0,4):'')}))}catch(e){return[]}}
async function meItunes(q,kind){try{const ent=kind==='film'?'media=movie&entity=movie':kind==='music'?'media=music&entity=album':'media=tvShow&entity=tvSeason';const d=await jsonp(`https://itunes.apple.com/search?${ent}&limit=8&term=${encodeURIComponent(q)}`);
  return(d.results||[]).filter(x=>x.artworkUrl100).map(x=>({title:x.collectionName||x.trackName,img:x.artworkUrl100.replace(/\/\d+x\d+bb/,'/600x600bb'),about:kind==='music'?meClip((x.artistName||'')+(x.releaseDate?' · '+x.releaseDate.slice(0,4):'')+(x.primaryGenreName?' · '+x.primaryGenreName:''),300):meClip(x.longDescription||x.shortDescription,300),tag:kind==='film'?'Film':kind==='music'?'Album':'TV'}))}catch(e){return[]}}
async function meAniQ(query,s){const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{s}})});return r.json()}
const meNoSp=t=>(t||'').replace(/~!.*?!~/gs,'').replace(/<[^>]+>/g,' ').replace(/[_*#]/g,'');
async function meAni(q){try{const d=await meAniQ('query($s:String){Page(perPage:6){characters(search:$s){name{full} image{large} description(asHtml:false) media(perPage:1){nodes{title{romaji}}}}}}',q);
  return((d.data&&d.data.Page&&d.data.Page.characters)||[]).filter(x=>x.image&&x.image.large&&meTok(q).some(t=>t.length>2&&meTok(x.name.full).includes(t))).map(x=>({title:x.name.full,img:x.image.large,about:meClip(meNoSp(x.description),300),from:x.media&&x.media.nodes[0]&&x.media.nodes[0].title.romaji||'',tag:'Character'}))}catch(e){return[]}}
async function meAniMedia(q){try{const d=await meAniQ('query($s:String){Page(perPage:6){media(search:$s,sort:SEARCH_MATCH){title{romaji english} coverImage{large} description(asHtml:false) format startDate{year}}}}}',q);
  return((d.data&&d.data.Page&&d.data.Page.media)||[]).filter(x=>x.coverImage&&x.coverImage.large).map(x=>({title:x.title.english||x.title.romaji,img:x.coverImage.large,about:meClip(meNoSp(x.description),300),tag:(x.format||'Anime').replace(/_/g,' ').toLowerCase()+(x.startDate&&x.startDate.year?' · '+x.startDate.year:'')}))}catch(e){return[]}}
const meNk=t=>(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ').trim();
const meTok=t=>meNk(t).split(/\s+/).filter(Boolean);
const meNameHit=(q,n)=>{const a=meTok(q),b=meTok(n);return !!(a.length&&b.length&&(a.every(t=>b.includes(t))||b.every(t=>a.includes(t))))};
/* a TV character: find the show (the "From" box, or any show/film pages that mention the name), read its cast list on TVmaze and pick the matching character */
async function meTvChar(q,from){try{let titles=[];if(from)titles.push(from.trim());
  try{const r=await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=8&srsearch='+encodeURIComponent('"'+q+'"')),d=await r.json();
    ((d.query&&d.query.search)||[]).forEach(x=>{const t=x.title.replace(/\s*\([^)]*\)\s*$/,'');if(!/^(List|Lists) of /i.test(t)&&!titles.some(y=>y.toLowerCase()===t.toLowerCase()))titles.push(t)})}catch(e){}
  titles=titles.slice(0,7);
  const shows=await Promise.all(titles.map(async t=>{try{const r=await fetch('https://api.tvmaze.com/singlesearch/shows?embed=cast&q='+encodeURIComponent(t));return r.ok?await r.json():null}catch(e){return null}}));
  const out=[],up=u=>u&&(u.original||u.medium||'').replace(/^http:/,'https:');
  shows.filter(Boolean).forEach(sh=>{((sh._embedded&&sh._embedded.cast)||[]).forEach(x=>{if(!x.character||!meNameHit(q,x.character.name))return;const nm=x.character.name,who=x.person?', played by '+x.person.name:'',ab=nm+' in '+sh.name+who+'.';
    [[up(x.character.image),'TV character',nm],[up(x.person&&x.person.image),'Actor',x.person&&x.person.name],[up(sh.image),'Show poster',sh.name]].forEach(([img,tag,t])=>{if(img)out.push({title:t,img,about:ab,from:sh.name,tag})})})});
  return out}catch(e){return[]}}
async function meTvPeople(q){try{const r=await fetch('https://api.tvmaze.com/search/people?q='+encodeURIComponent(q)),d=await r.json();
  return d.filter(x=>x.person&&x.person.image).map(x=>({title:x.person.name,img:(x.person.image.original||x.person.image.medium).replace(/^http:/,'https:'),about:meClip([x.person.country&&x.person.country.name,x.person.birthday&&'born '+x.person.birthday].filter(Boolean).join(', ')||'Actor or crew member',300),tag:'Person'}))}catch(e){return[]}}
/* Wikidata knows most fictional characters, with a picture */
async function meWikidata(q,k){try{const wd='https://www.wikidata.org/w/api.php?format=json&origin=*&';const r=await fetch(wd+'action=wbsearchentities&language=en&type=item&limit=10&search='+encodeURIComponent(q)),d=await r.json();
  let l=(d.search||[]).filter(x=>k!=='char'||/fictional|character|protagonist|antagonist/i.test(x.description||''));if(!l.length)return[];
  const g=await(await fetch(wd+'action=wbgetentities&props=claims&ids='+l.map(x=>x.id).join('|'))).json();
  return l.map(x=>{const c=g.entities&&g.entities[x.id]&&g.entities[x.id].claims&&g.entities[x.id].claims.P18,f=c&&c[0]&&c[0].mainsnak&&c[0].mainsnak.datavalue&&c[0].mainsnak.datavalue.value;
    return f&&{title:x.label,img:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(f)+'?width=500',about:meClip(x.description,300),tag:'Wikidata'}}).filter(Boolean)}catch(e){return[]}}
async function meBook(q){try{const r=await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=8&fields=title,author_name,cover_i,first_publish_year`),d=await r.json();
  return(d.docs||[]).filter(x=>x.cover_i).map(x=>({title:x.title,img:`https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`,about:'A book'+(x.author_name?' by '+x.author_name[0]:'')+(x.first_publish_year?', first published '+x.first_publish_year:'')+'.',tag:'Book'}))}catch(e){return[]}}
/* real web image search (Google Images through a Supabase Edge Function, see supabase/functions/image-search). Needs sign-in; silently skipped if not set up. */
const meWebC={};let meWebSt='';
async function meWeb(q,k){meWebSt='';try{if(!SB){meWebSt='off';return[]}const{data:{session}}=await SB.auth.getSession();if(!session){meWebSt='off';return[]}
  const ctx={tv:'tv series',film:'movie',game:'video game',book:'book cover',anime:'anime',char:'character',music:'album cover'}[k]||'',from=(k==='char'||k==='person')?$('#mfS').value.trim():'',term=[q,from,ctx].filter(Boolean).join(' ');
  if(meWebC[term])return meWebC[term];
  const{data,error}=await SB.functions.invoke('image-search',{body:{q:term}});if(error||!Array.isArray(data)){meWebSt='err';return[]}
  return meWebC[term]=data.filter(x=>x.img).map(x=>({title:meClip(x.title,60),img:x.img,full:x.full,about:'',tag:x.site||'Web'}))}catch(e){meWebSt='err';return[]}}
/* each category asks the sources that really know that kind of thing first, then Wikipedia filtered to the same category */
function meSources(q,k){const T=p=>meTo(p,7000),W=meTo(meWeb(q,k),9000),en=()=>T(meWiki(q,'en',k)),hu=(navigator.language||'').startsWith('hu')?[T(meWiki(q,'hu',k))]:[];
  switch(k){case'tv':return[W,T(meTvmaze(q)),T(meItunes(q,'tv')),en(),...hu];
    case'film':return[W,T(meItunes(q,'film')),en(),...hu];
    case'book':return[W,T(meBook(q)),en(),...hu];
    case'anime':return[W,T(meAniMedia(q)),T(meAni(q)),en()];
    case'char':return[W,meTo(meTvChar(q,$('#mfS').value),10000),T(meWikidata(q,'char')),T(meAni(q)),en(),...hu];
    case'person':return[W,T(meTvPeople(q)),T(meWikidata(q,'person')),en(),...hu];
    case'music':return[W,T(meItunes(q,'music')),en()];
    default:return[W,en(),...hu]}}
async function meLook(q){q=q.trim();const my=++meLkN,k=$('#mfK').value,box=$('#mfCand'),msg=$('#mfLk');if(q.length<3){box.hidden=true;msg.textContent='';return}
  msg.textContent='Looking in '+(MEK[k]||'everything').toLowerCase()+'…';
  const res=(await Promise.all(meSources(q,k))).map(x=>x||[]);if(my!==meLkN)return;
  const out=[],seen=new Set(),add=x=>{if(out.length<24&&!seen.has(x.img)&&!out.some(o=>o.title.toLowerCase()===x.title.toLowerCase()&&o.tag===x.tag)){seen.add(x.img);out.push(x)}};
  res[0].slice(0,12).forEach(add);for(let i=0;out.length<24;i++){let any=false;res.slice(1).forEach(l=>{if(l[i]){any=true;add(l[i])}});if(!any)break}
  res[0].slice(12).forEach(add);
  meCands=out;meCandSel=-1;
  if(!out.length){box.hidden=true;msg.textContent='Nothing found in '+(MEK[k]||'that category').toLowerCase()+'. Try another spelling, change the category, or add a picture yourself. (The lookup works on the real website, not inside Claude.)';return}
  msg.textContent='Found '+out.length+'. Scroll the pictures and tap the one you want.'+(meWebSt==='off'?' Sign in to search the web for more pictures.':meWebSt==='err'?' (Web picture search is not set up yet, see the README.)':'');
  box.hidden=false;box.innerHTML=out.map((c,i)=>`<button type="button" class="mcd" data-i="${i}" title="${esc(c.title)}"><img src="${esc(c.img)}" alt="" referrerpolicy="no-referrer" loading="lazy"><span>${esc(c.title)}</span><small>${esc(c.tag)}</small></button>`).join('')}
$('#mfN').addEventListener('input',()=>{if(!meLkOn)return;clearTimeout(meLkT);meLkT=setTimeout(()=>meLook($('#mfN').value),650)});
$('#mfK').addEventListener('change',()=>{if(meLkOn&&$('#mfN').value.trim().length>=3)meLook($('#mfN').value)});
$('#mfCand').onclick=async e=>{const b=e.target.closest(".mcd");if(!b)return;const c=meCands[+b.dataset.i];if(!c)return;meCandSel=+b.dataset.i;$$('#mfCand .mcd').forEach(x=>x.classList.toggle('on',x===b));
  if(c.about&&(!$('#mfAb').value.trim()||$('#mfAb').dataset.auto==='1')){$('#mfAb').value=c.about;$('#mfAb').dataset.auto='1'}
  if(c.from&&!$('#mfS').value.trim())$('#mfS').value=c.from;
  const m=$('#mfLk');m.textContent='Getting the picture…';
  try{const wv=u=>'https://images.weserv.nl/?w=700&output=jpg&url='+encodeURIComponent(u.replace(/^https?:\/\//,'')),tries=c.full?[wv(c.full),c.img,wv(c.img)]:[c.img,wv(c.img)];let bl=null;for(const u of tries){try{const b=await(await fetch(u)).blob();if(/^image\//.test(b.type)&&b.size>800){bl=b;break}}catch(_){}}if(!bl)throw 0;await meTake(new File([bl],'p.jpg',{type:bl.type||'image/jpeg'}));m.textContent='Picture added. You can change anything below.'}catch(err){m.textContent='Could not download that picture. You can drop or choose your own.'}};
$('#mfAb').addEventListener('input',()=>{$('#mfAb').dataset.auto='0'});
