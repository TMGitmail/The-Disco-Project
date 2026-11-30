/* Letters you'll never send: write, fold into an envelope, and put away on a shelf for 7 days. They stand upright and lean on each other like books. */
const envHTML=o=>`<div class="env${o.open?'':' closed'}${o.ready?' ready':''}"><div class="e-back"></div><div class="e-flapw"><div class="e-flap"></div></div><div class="e-paper">${o.paper||''}</div><div class="e-front"></div><div class="e-lab">${esc(o.label||'')}</div><div class="e-seal">UNSENT</div></div>`;
const PILE=14,SW=250;
const hh=id=>{let x=id%1000003;x=(x*9301+49297)%233280;return x/233280};
function stripStyle(id,i,n){const r=hh(id),r2=hh(id+7),lean=Math.max(1,Math.floor(n*.55)),isL=i>=n-lean;
  const rot=isL?-(9+r*3):(r-.5)*1.4;
  return `--w:${Math.round(14+r*5)}px;--h:${Math.round(96+r2*26)}px;--rot:${rot.toFixed(2)}deg;--tone:${Math.round(r2*14)}`}
function renderLetters(arriving){const now=Date.now(),L=[...X.letters].sort((a,b)=>a.id-b.id),box=$('#shelf');
  $('#shelfHint').textContent=L.length?`${L.length} sealed letter${L.length>1?'s':''} on the shelf. Tap one to open it. A rust tip means it’s ready.`:'Nothing here yet. A letter you seal will be put away on this shelf for seven days.';
  const piles=[];for(let i=0;i<L.length;i+=PILE)piles.push(L.slice(i,i+PILE));
  const w=box.clientWidth||330,per=Math.max(1,Math.floor((w-20)/(SW+22)));let out='';
  for(let i=0;i<piles.length;i+=per){out+='<div class="srow"><div class="piles">'+piles.slice(i,i+per).map(p=>'<div class="pile">'+p.map((l,k)=>`<button type="button" class="strip${now>=l.open?' ready':''}${l.id===arriving?' arriving':''}" data-l="${l.id}" style="${stripStyle(l.id,k,p.length)}" title="${(l.to?'to '+esc(l.to)+' · ':'')+(now>=l.open?'ready to open':'sealed until '+fmt(l.open))}"></button>`).join('')+'</div>').join('')+'</div><div class="plank"><i></i><i></i></div></div>'}
  box.innerHTML=out;
  const lst=$('#llist2');if(lst)lst.innerHTML=[...L].reverse().map(l=>`<button type="button" class="g sm lrow" data-l="${l.id}">${esc(fmt(l.id))}${l.to?' · to '+esc(l.to):''} — ${now>=l.open?'ready to open':'opens '+esc(fmt(l.open))}</button>`).join('');
  const dt=$('#lall');if(dt)dt.style.display=L.length?'':'none'}
let lvId=null;
function openLetter(id){const l=X.letters.find(x=>x.id==id);if(!l)return;lvId=l.id;const ok=Date.now()>=l.open;
  $('#lsheet').innerHTML=`<div class="lmeta">Sealed ${esc(fmt(l.id))}${l.to?' · to '+esc(l.to):''}</div>${ok?`<div class="ltext">${esc(l.text)}</div>`:`<div class="ltext lwait">Sealed until ${esc(fmt(l.open))}.<br>You don’t need to know what it says yet.</div>`}<div class="row"><button class="g" id="lvGo">${ok?'Let it go':'Discard'}</button><button class="g" id="lvClose">Close</button></div>`;
  $('#lview').hidden=false;document.body.classList.add('lvopen')}
const closeLetter=()=>{$('#lview').hidden=true;document.body.classList.remove('lvopen');lvId=null};
$('#lview').onclick=e=>{if(e.target.id==='lview'||e.target.id==='lvClose')closeLetter();
  if(e.target.id==='lvGo'&&sure(e.target)){const id=lvId;tomb(id);X.letters=X.letters.filter(l=>l.id!=id);saveX();closeLetter();renderLetters()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#lview').hidden)closeLetter()});
$('#shelf').onclick=e=>{const b=e.target.closest('.strip');if(b)openLetter(b.dataset.l)};
$('#llist2').onclick=e=>{const b=e.target.closest('[data-l]');if(b)openLetter(b.dataset.l)};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if($('#letters').classList.contains('on'))renderLetters()},200)});
/* the sealing ritual: the page folds into an envelope, the flap closes, the wax goes on, and it flies to the shelf */
function sealRitual(l,done){
  const ta=$('#lt');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate){done();return}
  const r=ta.getBoundingClientRect(),sx=scrollX,sy=scrollY,W=240,H=160;
  const cx=r.left+sx+r.width/2,cy=r.top+sy+Math.min(r.height,200)/2,fx=Math.max(8,cx-W/2),fy=cy-H/2;
  const fly=document.createElement('div');fly.className='flyenv';fly.style.cssText=`left:${fx}px;top:${fy}px`;
  fly.innerHTML=envHTML({open:true,label:l.to?'to '+l.to:'',paper:`<p>${esc(l.text.slice(0,230))}</p>`});document.body.appendChild(fly);
  const env=fly.querySelector('.env'),paper=fly.querySelector('.e-paper'),flap=fly.querySelector('.e-flapw'),seal=fly.querySelector('.e-seal');
  ta.classList.add('folding');
  const E='cubic-bezier(.45,.05,.25,1)';
  paper.style.transform='translateY(-100px)';
  fly.animate([{opacity:0,transform:'translateY(24px) scale(.88)'},{opacity:1,transform:'none'}],{duration:500,easing:E,fill:'both'}).finished
   .then(()=>paper.animate([{transform:'translateY(-100px)'},{transform:'translateY(0)'}],{duration:850,easing:E,fill:'forwards'}).finished)
   .then(()=>{env.classList.add('closed');return flap.animate([{transform:'perspective(700px) rotateX(180deg)'},{transform:'perspective(700px) rotateX(0deg)'}],{duration:650,easing:E}).finished})
   .then(()=>seal.animate([{transform:'translate(-50%,-50%) scale(2.4)',opacity:0},{transform:'translate(-50%,-50%) scale(.9)',opacity:1,offset:.7},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:380,easing:'ease-out'}).finished)
   .then(()=>new Promise(ok=>setTimeout(ok,320)))
   .then(()=>{ta.classList.remove('folding');ta.value='';$('#lto').value='';
     X.letters.unshift(l);saveX();renderLetters(l.id);
     const tgt=$('#shelf .strip.arriving');if(!tgt){fly.remove();return}
     tgt.scrollIntoView({behavior:'smooth',block:'center'});
     return new Promise(ok=>setTimeout(ok,400)).then(()=>{
       const t=tgt.getBoundingClientRect(),tx=t.left+scrollX,ty=t.top+scrollY,sx=t.width/W,sy=Math.max(.04,t.height/H);
       const dx=tx-fx,dy=ty-fy;
       return fly.animate([{transform:'none',offset:0},{transform:`translate(${dx*.55}px,${dy*.55-30}px) scale(${(1+sx)/2.2},.7)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,offset:1}],{duration:1000,easing:'cubic-bezier(.5,0,.4,1)',fill:'forwards'}).finished}).then(()=>{
         tgt.classList.remove('arriving');tgt.classList.add('landed');fly.remove();setTimeout(()=>tgt.classList.remove('landed'),600);
         $('#lmsg').textContent='Put away. It will wait for you.'})})
   .catch(()=>{fly.remove();ta.classList.remove('folding');done()});
}
$('#seal').onclick=()=>{const t=$('#lt').value.trim();if(!t||$('#seal').disabled)return;$('#seal').disabled=true;
  const l={id:Date.now(),to:$('#lto').value.trim(),text:t,open:Date.now()+7*864e5};
  const fin=()=>{$('#seal').disabled=false};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate){X.letters.unshift(l);saveX();$('#lt').value='';$('#lto').value='';$('#lmsg').textContent='Put away. It will wait for you.';renderLetters();fin();return}
  $('#lmsg').textContent='';sealRitual(l,()=>{X.letters=X.letters.some(x=>x.id===l.id)?X.letters:[l,...X.letters];saveX();$('#lt').value='';renderLetters();fin()});
  setTimeout(fin,6500)};
