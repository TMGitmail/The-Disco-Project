/* Games tab. First game: "Patience of Revachol", a Disco Elysium flavoured Klondike solitaire with XP, levels, skills and thoughts.
   Progress lives in X.games (synced like everything else); the game in progress is kept on this device only (hp_gcur). */
const GM=(()=>{
const SU=[
 {n:'Intellect',g:'♠',c:'#6aa7e6',d:'#2d66a6',w:0,f:['Logic','Rhetoric','Encyclopedia']},
 {n:'Psyche',g:'♥',c:'#b08be0',d:'#7249b3',w:0,f:['Empathy','Inland Empire','Volition']},
 {n:'Physique',g:'♣',c:'#e0655b',d:'#b2352c',w:1,f:['Endurance','Shivers','Half Light']},
 {n:'Motorics',g:'♦',c:'#e6b84e',d:'#a8741a',w:1,f:['Perception','Savoir Faire','Composure']}];
const RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const MAXL=40,need=L=>80+45*(L-1),cum=L=>(L-1)*80+45*(L-1)*(L-2)/2;
const lvl=xp=>{let L=1;while(L<MAXL&&xp>=cum(L+1))L++;return L};
const TT=[[1,'Tabula Rasa'],[3,'Hungover Rookie'],[6,'Street Cop'],[10,'Detective'],[15,'Seasoned Lieutenant'],[20,'Revachol Legend'],[30,'The Superstar Cop']];
const title=L=>TT.filter(t=>L>=t[0]).pop()[1];
const SK=[
 {k:'log',a:'logic',n:'Logic',c:'#6aa7e6',e:'Points out a legal move.',cap:l=>l,t:l=>`${l} hint${l==1?'':'s'} per game`},
 {k:'vol',a:'volition',n:'Volition',c:'#b08be0',e:'Takes a bad move back.',cap:l=>3+2*l,t:l=>`${3+2*l} undos per game`},
 {k:'per',a:'perception',n:'Perception',c:'#e6b84e',e:'Lets you look under a face-down card.',cap:l=>l,t:l=>`${l} peek${l==1?'':'s'} per game`},
 {k:'inl',a:'inland-empire',n:'Inland Empire',c:'#b08be0',e:'A hunch that reshuffles the unseen deck.',cap:l=>l,t:l=>`${l} reshuffle${l==1?'':'s'} per game`},
 {k:'emp',a:'empathy',n:'Empathy',c:'#b08be0',e:'You read the table. More XP from everything.',cap:l=>0,t:l=>`+${10*l}% XP`}];
const VO={
 log:['LOGIC','#6aa7e6','logic'],inl:['INLAND EMPIRE','#b08be0','inland-empire'],end:['ENDURANCE','#e0655b','endurance'],aut:['AUTHORITY','#b08be0','authority'],per:['PERCEPTION','#e6b84e','perception'],vol:['VOLITION','#b08be0','volition'],emp:['EMPATHY','#b08be0','empathy'],sav:['SAVOIR FAIRE','#e6b84e','savoir-faire'],enc:['ENCYCLOPEDIA','#6aa7e6','encyclopedia'],hlf:['HALF LIGHT','#e0655b','half-light']};
const art=sl=>(window.IMG&&window.IMG['img/skills/'+sl+'.jpg'])||'img/skills/'+sl+'.jpg';
const SLG=n=>n.toLowerCase().replace(/[^a-z]+/g,'-');
const LN={
 s:[['log','Fifty-two cards, one table. Every honest hand has a legal move in it somewhere.'],['inl','The deck is humming. Something is hiding in the third column.'],['sav','Sit like you have all night. You do.']],
 f:[['end','Up it goes. Slow and steady, nobody is chasing you.'],['aut','That card belongs up there. Put it there.'],['sav','Smooth. Nobody saw you sweat.']],
 r:[['per','Something was hiding under that one.'],['inl','The cards are telling you things. Do not ask who is talking.']],
 h:[['log','It was right in front of you. Obviously.'],['log','Deduction complete. You may thank me later.']],
 u:[['vol','We do not dwell. Take it back and go again.'],['vol','Pride is expensive. Undo.']],
 c:[['inl','Around again. The deck remembers more than you do.'],['emp','Same cards, new mood. The deck has been through a lot too.']],
 sh:[['inl','Shuffle the dark. Let the unseen cards fall where they were always going to.']],
 p:[['per','A glance is all it takes.'],['per','Sharp eyes. Sharper than usual.']],
 w:[['aut','Case closed. The deck did not stand a chance.'],['emp','You did it. Quietly proud, are we?'],['end','A long game, a longer night, and still standing.']],
 l:[['vol','You are different now. Slightly. Take the point and spend it.'],['emp','Something in you got a little steadier.']],
 n:[['log','You have no charges left of that. Train it, or play it by ear.']],
 z:[['log','No more moves in sight. Deal again, or look harder.']]};
const TH=[
 {k:'w1',n:'The First Case',d:'Win your first game.',f:c=>c.st.w>=1},
 {k:'clean',n:'Clean Hands',d:'Win without hints, undos, peeks or reshuffles.',f:c=>c.won&&c.clean},
 {k:'fast',n:'Speedrun Cop',d:'Win in under six minutes.',f:c=>c.won&&c.t<360},
 {k:'d3',n:'Hard Boiled',d:'Win a game on Draw 3.',f:c=>c.won&&c.draw===3},
 {k:'str3',n:'Hot Streak',d:'Win three games in a row.',f:c=>c.st.s>=3},
 {k:'w10',n:'Regular at the Table',d:'Win ten games.',f:c=>c.st.w>=10},
 {k:'king',n:'The Kings Road',d:'Build a whole suit up to the King.',f:c=>c.king},
 {k:'l5',n:'The Cabinet Grows',d:'Reach level 5.',f:c=>c.L>=5},
 {k:'l10',n:'Veteran of Nothing',d:'Reach level 10.',f:c=>c.L>=10},
 {k:'sk5',n:'Specialist',d:'Raise one skill to level 5.',f:c=>c.sk5},
 {k:'lex',n:'The Lexicon',d:'Solve a five-letter word.',f:c=>c.st.ww>=1},
 {k:'mine',n:'Defused',d:'Clear a minefield.',f:c=>c.st.mw>=1},
 {k:'ord',n:'Order Out of Chaos',d:'Finish a Sudoku.',f:c=>c.st.sw>=1},
 {k:'p2',n:'The Power of Two',d:'Make a 512 tile.',f:c=>c.st.tm>=512}];

const REG=[];
const gs=()=>X.games;
const sk=k=>(gs().sk[k]||0);
const pts=()=>lvl(gs().xp)-1-Object.values(gs().sk).reduce((a,b)=>a+b,0);
const capOf=k=>SK.find(s=>s.k===k).cap(sk(k));
let G=null,ALL={},els={},slots={},L={},sel=null,peekMode=false,view='hub',drag=null,lastTap={id:-1,t:0},autoT=null,hintT=null,built=false,tmr=null;
const B=()=>$('#gmB');

/* ---------- progress ---------- */
function ensure(){const g=X.games;if(!g||typeof g!=='object')X.games={xp:0,sk:{},st:{},th:[],u:0};const x=X.games;x.xp=x.xp||0;x.sk=x.sk||{};x.st=x.st||{};x.th=x.th||[];['p','w','s','bs','b3','ww','wp','ws','mw','mp','sw','sp','tm','tb','tp'].forEach(k=>x.st[k]=x.st[k]||0)}
function mergeGames(a,b){a=a||{};b=b||{};const o={xp:Math.max(a.xp||0,b.xp||0),sk:{},st:{},th:[...new Set([...(a.th||[]),...(b.th||[])])],u:Math.max(a.u||0,b.u||0)};
  new Set([...Object.keys(a.sk||{}),...Object.keys(b.sk||{})]).forEach(k=>o.sk[k]=Math.max((a.sk||{})[k]||0,(b.sk||{})[k]||0));
  new Set([...Object.keys(a.st||{}),...Object.keys(b.st||{})]).forEach(k=>{const x=(a.st||{})[k]||0,y=(b.st||{})[k]||0;o.st[k]=(k==='bs'||k==='b3')?(x&&y?Math.min(x,y):x||y):Math.max(x,y)});
  if(Object.values(o.sk).reduce((p,q)=>p+q,0)>lvl(o.xp)-1)o.sk=(a.u||0)>=(b.u||0)?{...(a.sk||{})}:{...(b.sk||{})};return o}
function persist(){gs().u=Date.now();saveX()}
function gain(n){const was=lvl(gs().xp);n=Math.round(n*(1+.1*sk('emp')));G.xp+=n;gs().xp+=n;pop('+'+n+' XP');const now=lvl(gs().xp);persist();if(now>was)levelUp(now);return n}
function pop(t){const h=$(view==='alt'?'#gaPop':'#gmPop');if(!h)return;const e=document.createElement('span');e.textContent=t;h.appendChild(e);setTimeout(()=>e.remove(),1100)}
function levelUp(n){bark('l');const t=$('#gmLv');if(t){t.hidden=false;t.innerHTML=`<b>LEVEL ${n}</b><span>${esc(title(n))}</span><small>+1 skill point</small>`;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,3800)}checkTh();if(view==='alt')altHud()}
function checkTh(extra){const st=gs().st,xp=gs().xp,ctx={st,L:lvl(xp),sk5:Object.values(gs().sk).some(v=>v>=5),king:!!(G&&G.found.some(f=>f.length===13)),won:false,clean:false,t:0,draw:0,...extra};const got=[];
  TH.forEach(t=>{if(!gs().th.includes(t.k)&&t.f(ctx)){gs().th.push(t.k);got.push(t);const was=lvl(gs().xp);gs().xp+=40;pop('Thought: '+t.n);if(lvl(gs().xp)>was)levelUp(lvl(gs().xp))}});if(got.length){persist();if(view==='hub')renderPanels()}return got}
function award(n,why){n=Math.round(n*(1+.1*sk('emp')));const was=lvl(gs().xp);gs().xp+=n;pop('+'+n+' XP');persist();const now=lvl(gs().xp);if(now>was)levelUp(now);else{checkTh();altHud()}return n}
function say(key,text){const v=VO[key],e=$('#gaVoice');if(!e||!v)return;e.innerHTML=`<span class="vp" style="background-image:url(${art(v[2])});border-color:${v[1]}"></span><span class="vt"><b style="color:${v[1]}">${v[0]}</b> ${esc(text)}</span>`;e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')}
function stat(k,f){const st=gs().st;st[k]=f(st[k]||0);persist()}

/* ---------- voices ---------- */
function bark(ev,force){if(!force&&ev!=='w'&&ev!=='l'&&ev!=='n'&&ev!=='z'&&Math.random()>.4)return;const a=LN[ev];if(!a)return;const l=a[Math.random()*a.length|0],v=VO[l[0]],e=$(view==='alt'?'#gaVoice':'#gmVoice');if(!e)return;e.innerHTML=`<span class="vp" style="background-image:url(${art(v[2])});border-color:${v[1]}"></span><span class="vt"><b style="color:${v[1]}">${v[0]}</b> ${esc(l[1])}</span>`;e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')}

/* ---------- game state ---------- */
function mkAll(){ALL={};for(let s=0;s<4;s++)for(let r=1;r<=13;r++)ALL[s*13+r-1]={id:s*13+r-1,s,r,up:false}}
const enc=a=>a.map(c=>c.id*2+(c.up?1:0)),dec=a=>a.map(n=>{const c=ALL[n>>1];c.up=!!(n&1);return c});
function deal(draw){mkAll();const d=Object.values(ALL);for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  const tab=[[],[],[],[],[],[],[]];let k=0;for(let c=0;c<7;c++)for(let r=0;r<=c;r++){const x=d[k++];x.up=r===c;tab[c].push(x)}
  G={draw,stock:d.slice(k),waste:[],found:[[],[],[],[]],tab,moves:0,t:0,xp:0,got:{},used:{h:0,u:0,p:0,s:0},hist:[],over:false,won:false,rec:0};sel=null;peekMode=false;clearTimeout(hintT);clearInterval(autoT);saveG()}
function saveG(){if(!G)return;ls.set('hp_gcur',{draw:G.draw,stock:enc(G.stock),waste:enc(G.waste),found:G.found.map(enc),tab:G.tab.map(enc),moves:G.moves,t:G.t,xp:G.xp,got:G.got,used:G.used,hist:G.hist.slice(-40),over:G.over,won:G.won,rec:G.rec})}
function loadG(){const s=ls.get('hp_gcur',null);if(!s||s.over||!s.stock)return false;try{mkAll();G={draw:s.draw||1,stock:dec(s.stock),waste:dec(s.waste),found:s.found.map(dec),tab:s.tab.map(dec),moves:s.moves||0,t:s.t||0,xp:s.xp||0,got:s.got||{},used:s.used||{h:0,u:0,p:0,s:0},hist:s.hist||[],over:false,won:false,rec:s.rec||0};
  return Object.keys(ALL).length===G.stock.length+G.waste.length+G.found.reduce((a,f)=>a+f.length,0)+G.tab.reduce((a,f)=>a+f.length,0)}catch(e){return false}}
function snap(){return JSON.stringify({k:enc(G.stock),w:enc(G.waste),f:G.found.map(enc),t:G.tab.map(enc),m:G.moves,x:G.xp,g:G.got})}
function pushHist(){G.hist.push(snap());if(G.hist.length>150)G.hist.shift()}
function restore(s){G.stock=dec(s.k);G.waste=dec(s.w);G.found=s.f.map(dec);G.tab=s.t.map(dec);G.moves=s.m;G.got=s.g}
function abandon(){if(G&&!G.over&&G.moves>=5){gs().st.p++;gs().st.s=0;persist()}}

/* ---------- rules ---------- */
const pile=r=>r.t==='w'?G.waste:r.t==='f'?G.found[r.s]:G.tab[r.c];
const runOf=r=>r.t==='t'?G.tab[r.c].slice(r.k):(pile(r).length?[pile(r)[pile(r).length-1]]:[]);
function canDrop(cs,to){const c=cs[0];if(!c)return false;
  if(to.t==='f')return cs.length===1&&c.s===to.s&&G.found[to.s].length===c.r-1;
  const col=G.tab[to.c];if(!col.length)return c.r===13;const top=col[col.length-1];return top.up&&top.r===c.r+1&&SU[top.s].w!==SU[c.s].w}
function locate(id){const c=ALL[id];let i=G.waste.indexOf(c);if(i>=0)return{t:'w',k:i};for(let s=0;s<4;s++){i=G.found[s].indexOf(c);if(i>=0)return{t:'f',s,k:i}}
  for(let col=0;col<7;col++){i=G.tab[col].indexOf(c);if(i>=0)return{t:'t',c:col,k:i}}i=G.stock.indexOf(c);return i>=0?{t:'k',k:i}:null}
function movable(r){if(!r)return false;if(r.t==='w')return r.k===G.waste.length-1;if(r.t==='f')return r.k===G.found[r.s].length-1;if(r.t==='t')return G.tab[r.c][r.k].up;return false}
function doMove(from,to){if(!G||G.over)return false;const cs=runOf(from);if(!cs.length||!canDrop(cs,to))return false;pushHist();
  const src=pile(from);if(from.t==='t')src.splice(from.k);else src.pop();
  const dst=to.t==='f'?G.found[to.s]:G.tab[to.c];cs.forEach(c=>dst.push(c));G.moves++;
  if(to.t==='f'){let g=0;cs.forEach(c=>{if(!G.got[c.id]){G.got[c.id]=1;g+=3}});if(g)gain(g);bark('f')}
  else if(from.t==='w'&&!G.got['w'+cs[0].id]){G.got['w'+cs[0].id]=1;gain(1)}
  if(from.t==='t'){const col=G.tab[from.c],t=col[col.length-1];if(t&&!t.up){t.up=true;gain(2);bark('r')}}
  sel=null;if(G.found.every(f=>f.length===13)){G.won=G.over=true;after();onWin();return true}after();return true}
function drawCard(){if(!G||G.over)return;
  if(!G.stock.length){if(!G.waste.length)return;pushHist();G.stock=G.waste.reverse();G.stock.forEach(c=>c.up=false);G.waste=[];G.rec++;bark('c')}
  else{pushHist();const n=Math.min(G.draw,G.stock.length);for(let i=0;i<n;i++){const c=G.stock.pop();c.up=true;G.waste.push(c)}}
  G.moves++;sel=null;after()}
function autoFound(r){const cs=runOf(r);if(cs.length!==1)return false;return doMove(r,{t:'f',s:cs[0].s})}
function findMove(){const srcs=[];if(G.waste.length)srcs.push({t:'w'});G.tab.forEach((c,i)=>{if(c.length&&c[c.length-1].up)srcs.push({t:'t',c:i,k:c.length-1})});
  for(const f of srcs){const cs=runOf(f);if(canDrop(cs,{t:'f',s:cs[0].s}))return{from:f,to:{t:'f',s:cs[0].s}}}
  let best=null;G.tab.forEach((col,i)=>col.forEach((c,k)=>{if(!c.up)return;const cs=col.slice(k),rev=k>0&&!col[k-1].up;if(!rev&&k>0)return;
    for(let j=0;j<7;j++){if(j===i||!canDrop(cs,{t:'t',c:j}))continue;if(G.tab[j].length===0&&k===0)continue;const sc=(rev?10:0)+(k===0?2:0);if(!best||sc>best.sc)best={sc,from:{t:'t',c:i,k},to:{t:'t',c:j}}}}));
  if(best)return best;
  if(G.waste.length){const f={t:'w'};for(let j=0;j<7;j++)if(canDrop(runOf(f),{t:'t',c:j}))return{from:f,to:{t:'t',c:j}}}
  return G.stock.length||G.waste.length?{draw:true}:null}
const canFinish=()=>G&&!G.over&&!G.stock.length&&!G.waste.length&&G.tab.every(c=>c.every(x=>x.up));

/* ---------- tools ---------- */
const left=k=>({h:'log',u:'vol',p:'per',s:'inl'}[k]),used=k=>G.used[k];
const have=k=>capOf(left(k))-used(k);
function useTool(k){if(!G||G.over)return false;if(have(k)<=0){bark('n',true);return false}return true}
function hint(){if(!useTool('h'))return;const m=findMove();if(!m){bark('z',true);return}G.used.h++;bark('h',true);clearTimeout(hintT);$$('.hint').forEach(e=>e.classList.remove('hint'));
  if(m.draw){slots.k0.classList.add('hint')}else{const cs=runOf(m.from);els[cs[0].id].classList.add('hint');const to=m.to;if(to.t==='f')slots['f'+to.s].classList.add('hint');else{const col=G.tab[to.c];(col.length?els[col[col.length-1].id]:slots['t'+to.c]).classList.add('hint')}}
  hintT=setTimeout(()=>$$('.hint').forEach(e=>e.classList.remove('hint')),2600);saveG();hud()}
function undo(){if(!G||G.over||!G.hist.length)return;if(have('u')<=0){bark('n',true);return}const s=JSON.parse(G.hist.pop()),diff=G.xp-s.x;restore(s);G.used.u++;
  if(diff>0)gs().xp=Math.max(cum(lvl(gs().xp)),gs().xp-diff);G.xp=s.x;sel=null;persist();bark('u',true);after()}
function peekGo(id){if(!useTool('p'))return;G.used.p++;peekMode=false;const e=els[id];e.classList.add('peek');bark('p',true);setTimeout(()=>e.classList.remove('peek'),2400);hud()}
function shuffleDeck(){if(!useTool('s'))return;pushHist();const a=[...G.stock,...G.waste];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}a.forEach(c=>c.up=false);G.stock=a;G.waste=[];G.used.s++;G.moves++;sel=null;bark('sh',true);after()}
function finishIt(){if(!canFinish()||autoT)return;autoT=setInterval(()=>{if(!G||G.over){clearInterval(autoT);autoT=null;return}
  for(let c=0;c<7;c++){const col=G.tab[c];if(col.length&&autoFound({t:'t',c,k:col.length-1}))return}clearInterval(autoT);autoT=null},120)}

/* ---------- win ---------- */
function onWin(){const st=gs().st;st.p++;st.w++;st.s++;const key=G.draw===3?'b3':'bs';if(!st[key]||G.t<st[key])st[key]=G.t;const clean=!(G.used.h||G.used.u||G.used.p||G.used.s),rows=[];
  rows.push(['Case solved',gain(100)]);if(G.draw===3)rows.push(['Draw three',gain(60)]);if(clean)rows.push(['No help at all',gain(40)]);if(G.t<360)rows.push(['Quick hands',gain(40)]);else if(G.t<600)rows.push(['Steady hands',gain(20)]);
  const th=checkTh({won:true,clean,t:G.t,draw:G.draw});persist();bark('w',true);saveG();ls.set('hp_gcur',null);const lv=$('#gmLv');if(lv)lv.hidden=true;hud();showWin(rows,th)}
function showWin(rows,th){const o=$('#gmOv'),xp=gs().xp,L=lvl(xp);o.hidden=false;
  o.innerHTML=`<div class="gm-win"><h3>CASE CLOSED</h3><p class="mut">${fmt(G.t)} · ${G.moves} moves${G.draw===3?' · Draw 3':''}</p><ul>${rows.map(r=>`<li><span>${esc(r[0])}</span><b>+${r[1]} XP</b></li>`).join('')}</ul>${th.length?`<p class="gm-newth">New thought${th.length>1?'s':''}: ${th.map(t=>'<b>'+esc(t.n)+'</b>').join(', ')}</p>`:''}<p class="mut">Level ${L} · ${esc(title(L))}${pts()>0?` · ${pts()} skill point${pts()>1?'s':''} to spend`:''}</p><div class="row" style="justify-content:center;gap:10px"><button class="gm-go" id="gmAgain">Deal again</button><button class="gm-ghost" id="gmClose">Look at the table</button><button class="gm-ghost" id="gmHome">Games</button></div></div>`}
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');

/* ---------- layout and drawing ---------- */
const PIPS={2:[[.5,0],[.5,1]],3:[[.5,0],[.5,.5],[.5,1]],4:[[0,0],[1,0],[0,1],[1,1]],5:[[0,0],[1,0],[.5,.5],[0,1],[1,1]],6:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1]],
 7:[[0,0],[1,0],[.5,.25],[0,.5],[1,.5],[0,1],[1,1]],8:[[0,0],[1,0],[.5,.25],[0,.5],[1,.5],[.5,.75],[0,1],[1,1]],
 9:[[0,0],[1,0],[0,1/3],[1,1/3],[.5,.5],[0,2/3],[1,2/3],[0,1],[1,1]],10:[[0,0],[1,0],[.5,1/6],[0,1/3],[1,1/3],[0,2/3],[1,2/3],[.5,5/6],[0,1],[1,1]]};
function face(c){const s=SU[c.s],r=RK[c.r],g=s.g+'︎';let mid='';
  if(c.r===1)mid=`<span class="ga">${g}</span>`;
  else if(c.r>10){const n=s.f[c.r-11];mid=`<div class="gp"><img alt="" draggable="false" src="${art(SLG(n))}"><u></u><s>${g}</s></div><em>${n}</em>`}
  else mid=`<div class="gx">${PIPS[c.r].map(p=>`<i style="left:${p[0]*100}%;top:${p[1]*100}%">${g}</i>`).join('')}</div>`;
  return `<span class="gk"><b>${r}</b><i>${g}</i></span>${mid}<span class="gk gk2"><b>${r}</b><i>${g}</i></span>`}
function lay(){const b=B(),bw=$('#gmBW'),W=Math.min(bw.clientWidth||340,1040)-0,H=bw.clientHeight||600,gp=Math.max(4,Math.min(12,W*.016)),
  cwW=(W-6*gp-10)/7,cwH=((H-gp*2.4-14)/5.6)/1.42,cw=Math.max(34,Math.min(112,cwW,cwH)),ch=Math.round(cw*1.42),
  bwid=Math.round(7*cw+6*gp);
  L={cw,ch,gp,x:i=>Math.round(i*(cw+gp)),y0:Math.round(ch+gp*2.2),dd:Math.max(7,ch*.13),du:Math.max(17,ch*.3),H};L.tabH=Math.max(ch*3.2,H-L.y0-ch-10);
  b.style.width=bwid+'px';b.style.setProperty('--cw',cw+'px');b.style.setProperty('--ch',ch+'px')}
function build(){const b=B();built=true;b.innerHTML='';els={};slots={};
  const sl=(k,i,h)=>{const e=document.createElement('div');e.className='gs';e.dataset.k=k;e.dataset.i=i;e.innerHTML=h||'';b.appendChild(e);slots[k+i]=e};
  sl('k',0,'<span>↻</span>');sl('w',0);for(let s=0;s<4;s++)sl('f',s,`<span style="color:${SU[s].c}">${SU[s].g}︎</span>`);for(let c=0;c<7;c++)sl('t',c,'<span>K</span>');
  Object.values(ALL).forEach(c=>{const s=SU[c.s],e=document.createElement('div');e.className='gc'+(c.r>10?' court':'')+(c.r===10?' ten':'');e.dataset.id=c.id;e.style.setProperty('--sc',s.d);e.style.setProperty('--sl',s.c);
    e.innerHTML=`<div class="gi"><div class="gbk"><span>✦</span></div><div class="gfr">${face(c)}</div></div>`;b.appendChild(e);els[c.id]=e})}
function render(first){if(!G||!B())return;lay();const pos={};
  G.stock.forEach((c,i)=>pos[c.id]={x:L.x(0),y:0,z:1+i});
  const wl=G.waste.length,sh=G.draw===3?3:1;G.waste.forEach((c,i)=>{const o=i-(wl-sh);pos[c.id]={x:L.x(1)+(o>0?Math.round(o*L.cw*.27):0),y:0,z:100+i}});
  G.found.forEach((f,s)=>f.forEach((c,i)=>pos[c.id]={x:L.x(3+s),y:0,z:200+i}));
  let maxB=L.y0+L.ch;G.tab.forEach((col,ci)=>{let tot=0;col.forEach((c,i)=>{if(i<col.length-1)tot+=c.up?L.du:L.dd});const k=Math.min(1,L.tabH/(tot||1));let y=L.y0;col.forEach((c,i)=>{pos[c.id]={x:L.x(ci),y:Math.round(y),z:300+i,d:(i*7+ci)*16};y+=(c.up?L.du:L.dd)*k});maxB=Math.max(maxB,y-(col.length?(col[col.length-1].up?L.du:L.dd)*k:0)+L.ch)});
  B().style.height=Math.round(Math.max(maxB,L.y0+L.ch)+14)+'px';
  slots.k0.style.cssText=`left:${L.x(0)}px;top:0`;slots.w0.style.cssText=`left:${L.x(1)}px;top:0`;for(let s=0;s<4;s++)slots['f'+s].style.cssText=`left:${L.x(3+s)}px;top:0`;for(let c=0;c<7;c++)slots['t'+c].style.cssText=`left:${L.x(c)}px;top:${L.y0}px`;
  const selIds=new Set(sel?runOf(sel.from).map(c=>c.id):[]);
  if(first){Object.values(els).forEach(e=>{e.style.transition='none';e.style.left=L.x(0)+'px';e.style.top='0px'});void B().offsetWidth}
  Object.values(ALL).forEach(c=>{const e=els[c.id],p=pos[c.id];if(!p)return;if(first){e.style.transition='';e.style.transitionDelay=(p.d||0)+'ms'}
    e.style.left=p.x+'px';e.style.top=p.y+'px';e.style.zIndex=p.z;e.classList.toggle('up',c.up);e.classList.toggle('sel',selIds.has(c.id));
    const r=locate(c.id);e.classList.toggle('mv',c.up&&movable(r))});
  if(first)setTimeout(()=>Object.values(els).forEach(e=>e.style.transitionDelay=''),1100);
  slots.k0.classList.toggle('on',!G.stock.length&&G.waste.length>0);hud()}
function after(){render();saveG();const f=$('#gmFin');if(f)f.hidden=!canFinish()}

/* ---------- input: tap to select and tap to move, drag, double tap to send up ---------- */
function tapTarget(ref,card){ // ref: where the tap landed
  const now=Date.now();let id=card?card.id:-1;
  if(card&&lastTap.id===id&&now-lastTap.t<340){lastTap={id:-1,t:0};const r=locate(id);if(r&&movable(r)&&autoFound(r)){return}}else lastTap={id,t:now};
  if(sel){const sc=runOf(sel.from)[0];let to=null;if(ref.t==='t')to={t:'t',c:ref.c};else if(ref.t==='f')to={t:'f',s:sc.s};
    if(to&&doMove(sel.from,to)){return}
    if(card&&movable(ref)&&!(sel.from.t===ref.t&&runOf(sel.from)[0].id===card.id)){sel={from:ref};render();return}
    sel=null;render();return}
  if(card&&movable(ref)){sel={from:ref};render()}}
function pd(e){if(!G||e.button>0)return;const ce=e.target.closest('.gc'),se=e.target.closest('.gs');
  if(ce){const id=+ce.dataset.id,ref=locate(id);if(!ref)return;
    if(ref.t==='k'){e.preventDefault();drawCard();return}
    if(!ALL[id].up){if(peekMode&&ref.t==='t'){peekGo(id);return}if(sel&&ref.t==='t'){tapTarget({t:'t',c:ref.c},null)}return}
    drag={id,ref,x:e.clientX,y:e.clientY,moved:false,mv:movable(ref),els:[],pid:e.pointerId};if(drag.mv){try{ce.setPointerCapture(e.pointerId)}catch(_){}}return}
  if(se){const k=se.dataset.k,i=+se.dataset.i;if(k==='k'){drawCard();return}if(k==='t')tapTarget({t:'t',c:i},null);else if(k==='f')tapTarget({t:'f',s:i},null)}}
function pm(e){if(!drag||!drag.mv)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved){if(Math.hypot(dx,dy)<7)return;drag.moved=true;e.preventDefault&&e.preventDefault();const cs=runOf(drag.ref);drag.els=cs.map(c=>els[c.id]);drag.base=drag.els.map(el=>[parseFloat(el.style.left),parseFloat(el.style.top)]);drag.els.forEach((el,i)=>{el.classList.add('drag');el.style.zIndex=5000+i;el.style.transition='none'})}
  drag.els.forEach(el=>el.style.transform=`translate(${dx}px,${dy}px)`)}
function pu(e){if(!drag)return;const d=drag;drag=null;
  if(!d.moved){if(d.mv||ALL[d.id].up){const ref=locate(d.id);if(ref)tapTarget(ref,ALL[d.id])}return}
  const dx=e.clientX-d.x,dy=e.clientY-d.y,b=B().getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,cs=runOf(d.ref);let to=null;
  if(py<L.ch+L.gp*1.2){const col=Math.floor((px+L.gp/2)/(L.cw+L.gp));if(col>=3&&col<=6)to={t:'f',s:cs[0].s}}else{const col=Math.max(0,Math.min(6,Math.floor((px+L.gp/2)/(L.cw+L.gp))));to={t:'t',c:col}}
  const keep=d.els.map(el=>[el,parseFloat(el.style.left),parseFloat(el.style.top)]);
  const fin=()=>d.els.forEach(el=>{el.classList.remove('drag')});
  if(to&&canDrop(cs,to)&&!(to.t==='t'&&to.c===d.ref.c&&d.ref.t==='t')){keep.forEach(([el])=>el.style.transition='none');doMove(d.ref,to);
    keep.forEach(([el,l,t])=>{const nl=parseFloat(el.style.left),nt=parseFloat(el.style.top);el.style.transition='none';el.style.transform=`translate(${l+dx-nl}px,${t+dy-nt}px)`});void B().offsetWidth;
    keep.forEach(([el])=>{el.style.transition='';el.style.transform=''});fin()}
  else{keep.forEach(([el])=>{el.style.transition='';el.style.transform=''});fin();render()}}
function bindBoard(){const b=B();b.addEventListener('pointerdown',pd);b.addEventListener('pointermove',pm);b.addEventListener('pointerup',pu);b.addEventListener('pointercancel',()=>{if(drag){drag.els.forEach(el=>{el.style.transform='';el.classList.remove('drag')});drag=null;render()}});b.addEventListener('dragstart',e=>e.preventDefault())}

/* ---------- screens ---------- */
let hubTab='skills';
const TOOLS=[['gmH','Hint','h','logic'],['gmU','Undo','u','volition'],['gmP','Peek','p','perception'],['gmS','Reshuffle','s','inland-empire']];
function ring(p,L){const r=44,c=2*Math.PI*r;return `<svg viewBox="0 0 100 100" class="gm-ring"><circle cx="50" cy="50" r="${r}" class="bg"/><circle cx="50" cy="50" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" transform="rotate(-90 50 50)"/><text x="50" y="47" class="l1">LVL</text><text x="50" y="72" class="l2">${L}</text></svg>`}
function shell(){const r=$('#gmRoot');if(r.dataset.b)return;r.dataset.b='1';
  r.innerHTML=`<div id="gmHub"></div>
  <div id="gmSol" hidden>
   <div class="gm-top"><button class="gm-ic" id="gmBack" title="Back to Games">←</button>
    <div class="gm-lvl"><b id="gmLvN"></b><span id="gmLvT"></span></div>
    <div class="gm-xp"><div class="gm-bar"><i id="gmBar"></i></div><small id="gmXpT"></small><span id="gmPop"></span></div>
    <button class="gm-pts" id="gmPts" hidden></button>
    <select id="gmDraw" title="Cards drawn from the deck. Draw 3 gives more XP."><option value="1">Draw 1</option><option value="3">Draw 3 · +XP</option></select>
    <button class="gm-ic wide" id="gmNew" title="New deal">↺ <span>New deal</span></button></div>
   <div id="gmVoice" class="gm-voice"></div>
   <div id="gmBW"><div id="gmB"></div></div>
   <div class="gm-dock">${TOOLS.map(t=>`<button class="gm-tool" id="${t[0]}"><span class="ti" style="background-image:url(${art(t[3])})"></span><b class="tb"></b><i>${t[1]}</i></button>`).join('')}
    <div class="gm-meta"><span id="gmMoves"></span><span id="gmTime"></span></div><button class="gm-fin" id="gmFin" hidden>Finish it ▸</button></div>
  </div>
  <div id="gmAlt" hidden>
   <div class="gm-top"><button class="gm-ic" id="gaBack" title="Back to Games">←</button>
    <div class="gm-lvl"><b id="gaLvN"></b><span id="gaLvT"></span></div>
    <div class="gm-xp"><div class="gm-bar"><i id="gaBar"></i></div><small id="gaXpT"></small><span id="gaPop"></span></div>
    <button class="gm-pts" id="gaPts" hidden></button><span id="gaTools"></span></div>
   <div id="gaVoice" class="gm-voice"></div>
   <div id="gaBody"></div></div>
  <div id="gmLv" class="gm-lvlup" hidden></div>
  <div id="gmSheet" class="gm-sheet" hidden><div class="gm-sheetin"><button class="gm-ic" id="gmSheetX">✕</button><div id="gmSheetBody"></div></div></div>
  <div id="gmOv" class="gm-ov" hidden></div>`;
  $('#gmBack').onclick=()=>{saveG();setView('hub')};
  $('#gmH').onclick=hint;$('#gmU').onclick=undo;$('#gmS').onclick=shuffleDeck;$('#gmFin').onclick=finishIt;
  $('#gmP').onclick=()=>{if(!G||G.over)return;if(peekMode){peekMode=false;hud();return}if(!useTool('p'))return;peekMode=true;sel=null;render();bark('p',true)};
  $('#gmNew').onclick=()=>{abandon();newGame()};$('#gmDraw').value=String(ls.get('hp_gdraw',1));$('#gmDraw').onchange=e=>{ls.set('hp_gdraw',+e.target.value);if(G&&G.moves===0)newGame()};
  $('#gmPts').onclick=$('#gaPts').onclick=()=>{$('#gmSheet').hidden=false;renderSkills($('#gmSheetBody'))};$('#gaBack').onclick=()=>{closeAlt();setView('hub')};$('#gmSheetX').onclick=()=>$('#gmSheet').hidden=true;
  $('#gmSheet').addEventListener('click',e=>{if(e.target.id==='gmSheet')e.target.hidden=true});
  $('#gmOv').addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a){$('#gmOv').hidden=true;if(a==='new'&&cur&&cur.fresh)cur.fresh();if(a==='home'){closeAlt();setView('hub')}return}if(e.target.id==='gmAgain'){newGame()}if(e.target.id==='gmClose')$('#gmOv').hidden=true;if(e.target.id==='gmHome'){$('#gmOv').hidden=true;setView('hub')}});
  bindBoard();addEventListener('resize',()=>{if(view==='sol'&&G&&B())render()})}
function playClass(){document.body.classList.toggle('gm-play',view!=='hub'&&!!$('#games')&&$('#games').classList.contains('on'))}
function setView(v){view=v;$('#gmHub').hidden=v!=='hub';$('#gmSol').hidden=v!=='sol';$('#gmAlt').hidden=v!=='alt';playClass();if(v==='hub')hubRender();else{if(!built||!G||G.over)startFromSaved();else render();setTimeout(()=>{if(G&&view==='sol')render()},60)}}
function hubRender(){const xp=gs().xp,Lv=lvl(xp),a=cum(Lv),b=Lv>=MAXL?a:cum(Lv+1),p=Lv>=MAXL?1:(xp-a)/(b-a),cur=ls.get('hp_gcur',null),prog=cur&&!cur.over&&cur.moves>0,pt=pts();
  $('#gmHub').innerHTML=`<div class="gm-hero"><div class="gm-herobg" style="background-image:url(${(window.IMG&&window.IMG['img/city.jpg'])||'img/city.jpg'})"></div><div class="gm-herox">
    ${ring(p,Lv)}<div class="gm-who"><small>GAMES</small><h2>${esc(title(Lv))}</h2><p>${Lv>=MAXL?'Maximum level':`${xp-a} / ${b-a} XP to level ${Lv+1}`}${pt>0?` · <b class="gold">${pt} skill point${pt>1?'s':''} to spend</b>`:''}</p></div></div></div>
   <div class="gm-tiles">${REG.map(g=>`<div class="gm-tile"><div class="gm-ti">${g.ic}</div><div class="gm-tt"><h3>${esc(g.n)}</h3><p>${esc(g.d)}</p><small>${esc(g.info?g.info():'')}</small></div><button class="gm-go" data-open="${g.k}">${g.k==='sol'&&prog?'Continue':'Play'}</button></div>`).join('')}</div>
   <div class="gm-tabs">${[['skills','Skills'],['thoughts','Thoughts'],['record','Record']].map(t=>`<button class="${hubTab===t[0]?'on':''}" data-tab="${t[0]}">${t[1]}${t[0]==='skills'&&pt>0?` <i class="dot">${pt}</i>`:''}</button>`).join('')}</div><div id="gmPanels"></div>`;
  $$('#gmHub [data-open]').forEach(b=>b.onclick=()=>openGame(b.dataset.open));
  $$('#gmHub [data-tab]').forEach(b=>b.onclick=()=>{hubTab=b.dataset.tab;hubRender()});renderPanels()}
let cur=null;
function altHud(){if(!$('#gaBar'))return;const xp=gs().xp,Lv=lvl(xp),a=cum(Lv),b=Lv>=MAXL?a:cum(Lv+1);$('#gaLvN').textContent='LVL '+Lv;$('#gaLvT').textContent=title(Lv);$('#gaBar').style.width=(Lv>=MAXL?100:(xp-a)/(b-a)*100)+'%';$('#gaXpT').textContent=Lv>=MAXL?'max level':`${xp-a} / ${b-a} XP`;const p=pts(),pb=$('#gaPts');pb.hidden=p<=0;pb.innerHTML='▲ '+p+'<span class="pl"> skill point'+(p>1?'s':'')+'</span>'}
function closeAlt(){if(cur&&cur.close)cur.close();cur=null;$('#gaBody').innerHTML='';$('#gaTools').innerHTML=''}
function openGame(k){const g=REG.find(x=>x.k===k);if(!g)return;ensure();shell();if(k==='sol'){open();return}closeAlt();cur=g;setView('alt');altHud();$('#gaBody').innerHTML='';$('#gaTools').innerHTML='';$('#gaVoice').innerHTML='';g.open($('#gaBody'),$('#gaTools'))}
function newGame(){const d=+($('#gmDraw').value)||1;ls.set('hp_gdraw',d);deal(d);$('#gmOv').hidden=true;build();render(true);bark('s',true)}
function startFromSaved(){$('#gmOv').hidden=true;if(loadG()){build();render(true);bark('s')}else newGame()}
function open(){setView('sol')}
function hud(){if(!G||!$('#gmBar'))return;const xp=gs().xp,Lv=lvl(xp),a=cum(Lv),b=Lv>=MAXL?a:cum(Lv+1);
  $('#gmLvN').textContent='LVL '+Lv;$('#gmLvT').textContent=title(Lv);$('#gmBar').style.width=(Lv>=MAXL?100:(xp-a)/(b-a)*100)+'%';$('#gmXpT').textContent=Lv>=MAXL?'max level':`${xp-a} / ${b-a} XP`;
  const p=pts(),pb=$('#gmPts');pb.hidden=p<=0;pb.innerHTML='▲ '+p+'<span class="pl"> skill point'+(p>1?'s':'')+'</span>';
  TOOLS.forEach(t=>{const k=t[2],cap=capOf(left(k)),n=have(k),el=$('#'+t[0]);el.querySelector('.tb').textContent=cap?Math.max(0,n):'🔒';el.classList.toggle('off',n<=0||G.over);el.classList.toggle('lock',!cap);el.title=cap?'':'Spend a skill point to unlock'});
  $('#gmP').classList.toggle('on',peekMode);B().classList.toggle('peeking',peekMode);
  $('#gmMoves').textContent=G.moves+' moves';$('#gmTime').textContent=fmt(G.t);$('#gmFin').hidden=!canFinish();$('#gmDraw').value=String(G.draw)}
function skillsHtml(){const p=pts();return `<div class="gm-sk">${SK.map(s=>{const l=sk(s.k);return`<div class="gm-s"><span class="gm-sa" style="background-image:url(${art(s.a)});border-color:${s.c}"></span><div class="gm-si"><b style="color:${s.c}">${s.n}</b><span class="mut">${s.e}</span><div class="gm-pips">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'on':''}" style="${i<=l?'background:'+s.c:''}"></i>`).join('')}</div><small>${l?s.t(l):'Untrained'}${l<5?' · next: '+s.t(l+1):' · maxed out'}</small></div><button class="gm-plus" data-sk="${s.k}" ${p>0&&l<5?'':'disabled'}>+</button></div>`}).join('')}</div><div class="gm-skf"><span class="mut">${p>0?p+' point'+(p>1?'s':'')+' to spend':'You earn one point for every level.'}</span><button class="gm-ghost" id="gmRs">Reset skills</button></div>`}
function bindSkills(r){r.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{if(pts()<=0)return;const k=b.dataset.sk;if(sk(k)>=5)return;gs().sk[k]=sk(k)+1;persist();checkTh();if(r.id==='gmSheetBody')renderSkills(r);else hubRender();if(G)hud()});
  const rs=r.querySelector('#gmRs');if(rs)rs.onclick=()=>{gs().sk={};persist();if(r.id==='gmSheetBody')renderSkills(r);else hubRender();if(G)hud()}}
function renderSkills(r){r.innerHTML='<h3 class="gm-sh">Skills</h3>'+skillsHtml();bindSkills(r)}
function renderPanels(){const r=$('#gmPanels');if(!r)return;const st=gs().st;
  if(hubTab==='skills'){r.innerHTML=skillsHtml();bindSkills(r)}
  else if(hubTab==='thoughts')r.innerHTML=`<div class="gm-th">${TH.map(t=>{const u=gs().th.includes(t.k);return`<div class="gm-t ${u?'on':''}"><b>${u?esc(t.n):'???'}</b><span>${esc(t.d)}</span></div>`}).join('')}</div><p class="mut" style="margin-top:10px">${gs().th.length} of ${TH.length} thoughts internalised · each one is worth 40 XP</p>`;
  else r.innerHTML=`<div class="gm-st"><div><b>${st.w||0}</b><span>won</span></div><div><b>${st.p||0}</b><span>played</span></div><div><b>${st.s||0}</b><span>win streak</span></div><div><b>${st.bs?fmt(st.bs):'-'}</b><span>best, draw 1</span></div><div><b>${st.b3?fmt(st.b3):'-'}</b><span>best, draw 3</span></div><div><b>${gs().xp}</b><span>total XP</span></div></div>`}

function tick(){playClass();if(view==='alt'&&cur&&cur.tick&&!document.hidden)cur.tick();if(!G||G.over||G.moves<1||view!=='sol'||document.hidden||!$('#games').classList.contains('on'))return;G.t++;const t=$('#gmTime');if(t)t.textContent=fmt(G.t);if(G.t%10===0)saveG()}
function renderGames(){ensure();shell();if(!tmr)tmr=setInterval(tick,1000);if(view==='sol'&&G&&B()){playClass();render()}else{setView(view)}}
REG.push({k:'sol',n:'Patience of Revachol',d:'Solitaire with a conscience. Four ways of being a person for suits, a deck full of voices that comment on your play.',ic:'<div class="gm-fan"><i class="gc2 c1"><b>Q</b><u style="background-image:url('+art('rhetoric')+')"></u><s>♠</s></i><i class="gc2 c2"><b>K</b><u style="background-image:url('+art('half-light')+')"></u><s>♣</s></i><i class="gc2 c3"><b>J</b><u style="background-image:url('+art('empathy')+')"></u><s>♥</s></i></div>',info:()=>{const st=gs().st;return `${st.w||0} won of ${st.p||0}`}});
const api={award,say,sk,have:k=>0,stat,gs,persist,esc:t=>esc(t),art,lvl,fmt,ls:()=>ls,altHud,overlay:h=>{const o=$('#gmOv');o.hidden=false;o.innerHTML=h}};
return{renderGames,mergeGames,ensure,reg:g=>{REG.push(g)},showHub:()=>{closeAlt();setView('hub')},list:()=>REG.map(g=>({k:g.k,n:g.n})),openGame,api,_t:()=>({G,findMove,doMove,drawCard,undo,autoFound,deal,build,render,pts,lvl:()=>lvl(gs().xp)})};
})();
function renderGames(){GM.renderGames()}
function mergeGames(a,b){return GM.mergeGames(a,b)}
