/* More games for the Games tab: five-letter word game, minefield, Sudoku, 2048.
   They share the XP / levels / skills of the Games tab through GM.api. */
(()=>{
const A=GM.api,E=t=>A.esc(t),LS=A.ls();
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const endBox=(t,sub,rows,btns)=>A.overlay(`<div class="gm-win"><h3>${t}</h3><p class="mut">${sub}</p><ul>${rows.map(r=>`<li><span>${E(r[0])}</span><b>+${r[1]} XP</b></li>`).join('')}</ul><div class="row" style="justify-content:center;gap:10px">${btns||'<button class="gm-go" data-a="new">Play again</button><button class="gm-ghost" data-a="close">Look at it</button><button class="gm-ghost" data-a="home">Games</button>'}</div></div>`);
let keyH=null;const setKeys=f=>{if(keyH)document.removeEventListener('keydown',keyH);keyH=f;if(f)document.addEventListener('keydown',f)};

/* ================= FIVE LETTERS ================= */
const WD=(()=>{let R,S,tiles,keys,msg,busy=false,AN,VA;
 const KEY='hp_g_wd',ROWS=['qwertyuiop','asdfghjkl','⏎zxcvbnm⌫'];
 const words=()=>{if(!AN){AN=window.WD_A.split(' ');VA=new Set([...AN,...window.WD_V.split(' ')])}};
 const grade=(g,t)=>{const r=Array(5).fill(0),u=t.split('');for(let i=0;i<5;i++)if(g[i]===t[i]){r[i]=2;u[i]=null}for(let i=0;i<5;i++)if(!r[i]){const j=u.indexOf(g[i]);if(j>=0){r[i]=1;u[j]=null}}return r};
 const save=()=>LS.set(KEY,S);
 const fresh=()=>{words();S={t:AN[Math.random()*AN.length|0],g:[],c:'',d:0};save();draw();A.say('enc','Five letters. Somewhere in the Cabinet there is a word, and it is not going to say itself.')};
 function draw(){R.innerHTML=`<div class="wd"><div class="wd-msg" id="wdMsg"></div><div class="wd-grid">${[0,1,2,3,4,5].map(r=>`<div class="wd-row" data-r="${r}">${[0,1,2,3,4].map(c=>`<i class="wd-t"></i>`).join('')}</div>`).join('')}</div>
  <div class="wd-kb">${ROWS.map(r=>`<div>${[...r].map(k=>`<button data-k="${k}" class="${k.length&&'⏎⌫'.includes(k)?'wide':''}">${k==='⏎'?'enter':k}</button>`).join('')}</div>`).join('')}</div></div>`;
  msg=R.querySelector('#wdMsg');tiles=[...R.querySelectorAll('.wd-row')];
  S.g.forEach((g,r)=>paint(r,g,true));typing();keyCols();
  R.querySelector('.wd-kb').onclick=e=>{const b=e.target.closest('button');if(b)press(b.dataset.k)}}
 function paint(r,g,instant){const res=grade(g,S.t),ts=tiles[r].children;[...g].forEach((ch,i)=>{const t=ts[i];t.textContent=ch;t.className='wd-t s'+res[i]+(instant?' set':' flip');if(!instant)t.style.animationDelay=i*.22+'s'})}
 function typing(){if(S.d)return;const r=S.g.length;[...tiles[r].children].forEach((t,i)=>{t.textContent=S.c[i]||'';t.className='wd-t'+(S.c[i]?' on':'')})}
 function keyCols(){const best={};S.g.forEach(g=>{const res=grade(g,S.t);[...g].forEach((ch,i)=>{best[ch]=Math.max(best[ch]??-1,res[i])})});R.querySelectorAll('.wd-kb button').forEach(b=>{const v=best[b.dataset.k];b.className=(b.classList.contains('wide')?'wide ':'')+(v===undefined?'':v===2?'k2':v===1?'k1':'k0')})}
 function note(t){msg.textContent=t;msg.classList.remove('show');void msg.offsetWidth;msg.classList.add('show')}
 function press(k){if(!S||S.d||busy)return;if(k==='⌫'){S.c=S.c.slice(0,-1);typing();return}
  if(k==='⏎'){if(S.c.length<5){note('Five letters, detective.');shake();return}if(!VA.has(S.c)){note('The Cabinet does not know that word.');shake();return}
   const g=S.c,r=S.g.length;S.g.push(g);S.c='';paint(r,g,false);busy=true;setTimeout(()=>{busy=false;keyCols();after(g)},1250);save();return}
  if(/^[a-z]$/.test(k)&&S.c.length<5){S.c+=k;typing()}}
 function shake(){const r=tiles[S.g.length];r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake')}
 function after(g){if(g===S.t){S.d=1;save();const n=S.g.length,x=40+15*(6-n);A.stat('ww',v=>v+1);A.stat('wp',v=>v+1);A.stat('ws',v=>v+1);A.say('enc',['Genius. Possibly. Do not let it go to your head.','Obvious in hindsight, like most things.','The word was there all along.','Close call, but you had it.','Almost ran out. Almost.','Last row. Still counts.'][n-1]);
   const r=[['Word found',A.award(x)]];endBox('SOLVED',`${n} of 6 guesses`,r);return}
  if(S.g.length>=6){S.d=2;save();A.stat('wp',v=>v+1);A.stat('ws',()=>0);A.say('vol','No. It was '+S.t.toUpperCase()+'. We take the point and move on.');A.award(5);endBox('NOT THIS TIME',`The word was <b>${S.t.toUpperCase()}</b>`,[['For trying',5]]);return}
  save();A.say(['log','enc'][Math.random()*2|0],['Narrow it down. Letters that are gone stay gone.','A yellow letter is in the word, just not there.','Think about what is left.'][Math.random()*3|0])}
 return{k:'wd',n:'The Five-Letter Case',d:'Guess the hidden word in six tries. Green is right, gold is misplaced.',
  ic:'<div class="mini-wd"><i class="s2">C</i><i class="s0">A</i><i class="s1">S</i><i class="s0">E</i><i class="s2">S</i></div>',info:()=>{const s=A.gs().st;return `${s.ww||0} solved of ${s.wp||0}`},
  open(root,tools){R=root;words();tools.innerHTML='<button class="gm-ic wide" id="wdNew">↺ <span>New word</span></button>';tools.querySelector('#wdNew').onclick=()=>{if(S&&!S.d&&S.g.length)A.stat('ws',()=>0);fresh()};
   const s=LS.get(KEY,null);if(s&&s.t&&AN.includes(s.t)&&!s.d){S=s;draw()}else fresh();
   setKeys(e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='Enter'){e.preventDefault();press('⏎')}else if(k==='Backspace')press('⌫');else if(/^[a-zA-Z]$/.test(k))press(k.toLowerCase())})},
  close(){setKeys(null)},fresh};})();

/* ================= MINEFIELD ================= */
const MS=(()=>{let R,S,grid,timer=null,mode='dig',lp=null,lpFired=false;
 const KEY='hp_g_ms',LV={easy:{w:9,h:9,m:10,x:45},medium:{w:12,h:14,m:30,x:90},hard:{w:14,h:18,m:58,x:160}};
 const NB=(i)=>{const w=S.w,r=i/w|0,c=i%w,o=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const y=r+a,x=c+b;if(y>=0&&y<S.h&&x>=0&&x<w)o.push(y*w+x)}return o};
 const save=()=>LS.set(KEY,S);
 const mk=lv=>{const L=LV[lv];S={lv,w:L.w,h:L.h,m:L.m,c:Array.from({length:L.w*L.h},()=>({m:0,o:0,f:0,n:0})),st:0,done:0,t:0};save()};
 const seed=safe=>{const ban=new Set([safe,...NB(safe)]),ids=shuffle([...Array(S.w*S.h).keys()].filter(i=>!ban.has(i))).slice(0,S.m);ids.forEach(i=>S.c[i].m=1);S.c.forEach((c,i)=>c.n=NB(i).filter(j=>S.c[j].m).length);S.st=1}
 function size(){const W=Math.min(R.clientWidth,720)-16,H=R.clientHeight-120;const cs=Math.max(18,Math.min(40,Math.floor(Math.min(W/S.w,H/S.h))));grid.style.setProperty('--cs',cs+'px')}
 function draw(){R.innerHTML=`<div class="ms"><div class="ms-bar"><span class="ms-lv"><button data-lv="easy">Easy</button><button data-lv="medium">Medium</button><button data-lv="hard">Hard</button></span><span id="msMines" class="ms-c"></span><button class="gm-ic wide" id="msMode">⛏ <span>Dig</span></button><span id="msT" class="ms-c"></span></div><div class="ms-grid" id="msG"></div><p class="mut ms-help">Tap to dig. Switch to flag mode, or hold, to mark a mine. Tap a number to clear around it once its flags are placed.</p></div>`;
  grid=R.querySelector('#msG');grid.style.gridTemplateColumns=`repeat(${S.w},var(--cs))`;grid.innerHTML=S.c.map((c,i)=>`<b data-i="${i}"></b>`).join('');
  R.querySelectorAll('[data-lv]').forEach(b=>{b.classList.toggle('on',b.dataset.lv===S.lv);b.onclick=()=>{if(S.lv===b.dataset.lv&&!S.st)return;mk(b.dataset.lv);draw();upd()}});
  R.querySelector('#msMode').onclick=e=>{mode=mode==='dig'?'flag':'dig';e.currentTarget.innerHTML=(mode==='dig'?'⛏ <span>Dig</span>':'⚑ <span>Flag</span>');e.currentTarget.classList.toggle('on',mode==='flag')};
  grid.onpointerdown=e=>{const b=e.target.closest('b');if(!b||S.done)return;lpFired=false;clearTimeout(lp);if(e.button===2)return;lp=setTimeout(()=>{lpFired=true;flag(+b.dataset.i);if(navigator.vibrate)navigator.vibrate(18)},380)};
  grid.onpointerup=e=>{clearTimeout(lp);const b=e.target.closest('b');if(!b||S.done||lpFired||e.button>0)return;const i=+b.dataset.i;mode==='flag'?flag(i):act(i)};
  grid.onpointerleave=grid.onpointercancel=()=>clearTimeout(lp);grid.oncontextmenu=e=>{e.preventDefault();const b=e.target.closest('b');if(b&&!S.done)flag(+b.dataset.i)};
  size();upd()}
 function upd(){const flags=S.c.filter(c=>c.f).length;R.querySelector('#msMines').textContent='⚑ '+(S.m-flags);R.querySelector('#msT').textContent=A.fmt(S.t);
  [...grid.children].forEach((b,i)=>{const c=S.c[i];let cl='',tx='';if(c.o){cl='o'+(c.n?' n'+c.n:'');tx=c.m?'✹':(c.n||'')}else if(c.f){cl='f';tx='⚑'}if(S.done===2&&c.m&&!c.f){cl='o mine';tx='✹'}if(S.done===2&&c.f&&!c.m){cl='o wrong';tx='⚑'}if(c.boom)cl+=' boom';b.className=cl;b.textContent=tx})}
 function flag(i){const c=S.c[i];if(c.o)return;c.f=c.f?0:1;save();upd()}
 function open(i){const q=[i];while(q.length){const j=q.pop(),c=S.c[j];if(c.o||c.f)continue;c.o=1;if(!c.n&&!c.m)NB(j).forEach(k=>{if(!S.c[k].o)q.push(k)})}}
 function act(i){const c=S.c[i];if(c.f)return;
  if(c.o){if(!c.n)return;const nb=NB(i);if(nb.filter(j=>S.c[j].f).length!==c.n)return;nb.forEach(j=>{if(!S.c[j].f&&!S.c[j].o){S.c[j].m?(S.c[j].boom=1,lose()):open(j)}});check();return}
  if(!S.st){seed(i);tick()}
  if(c.m){c.boom=1;lose();return}open(i);check()}
 function lose(){S.done=2;S.c.forEach(c=>{if(c.m)c.o=c.o||0});upd();save();clearInterval(timer);A.stat('mp',v=>v+1);A.say('hlf',['BOOM. That one had your name on it.','You dug where the ground was hollow.'][Math.random()*2|0]);A.award(3);setTimeout(()=>endBox('BOOM','The field was not kind',[['For the courage',3]],'<button class="gm-go" data-a="new">Try again</button><button class="gm-ghost" data-a="close">Look at it</button><button class="gm-ghost" data-a="home">Games</button>'),900)}
 function check(){if(S.c.every(c=>c.m||c.o)){S.done=1;S.c.forEach(c=>{if(c.m)c.f=1});upd();clearInterval(timer);A.stat('mw',v=>v+1);A.stat('mp',v=>v+1);const L=LV[S.lv],r=[['Field cleared',A.award(L.x)]];if(S.t<L.m*6)r.push(['Quick hands',A.award(Math.round(L.x/3))]);A.say('per','Every number a promise. You kept them all.');LS.set(KEY,null);setTimeout(()=>endBox('CLEARED',`${S.lv} · ${A.fmt(S.t)}`,r),700);return}save();upd()}
 function tick(){clearInterval(timer);timer=setInterval(()=>{if(S&&S.st&&!S.done&&!document.hidden){S.t++;const t=R.querySelector('#msT');if(t)t.textContent=A.fmt(S.t);if(S.t%10===0)save()}},1000)}
 const fresh=()=>{mk(S?S.lv:'easy');draw();A.say('per','Look closely. The numbers will tell you where not to step.')};
 return{k:'ms',n:'Minefield',d:'Clear the field without stepping on a mine. Numbers count the neighbours.',ic:'<div class="mini-ms"><i class="n1">1</i><i class="n2">2</i><i>⚑</i><i class="n1">1</i></div>',info:()=>{const s=A.gs().st;return `${s.mw||0} cleared`},
  open(root,tools){R=root;tools.innerHTML='<button class="gm-ic wide" id="msNew">↺ <span>New field</span></button>';tools.querySelector('#msNew').onclick=fresh;
   const s=LS.get(KEY,null);if(s&&s.c&&s.c.length===s.w*s.h&&!s.done){S=s;draw();if(S.st)tick()}else{mk('easy');draw()}A.say('per','Look closely. The numbers will tell you where not to step.')},
  close(){clearInterval(timer);if(S&&!S.done)save()},fresh};})();

/* ================= SUDOKU ================= */
const SD=(()=>{let R,S,sel=-1,notes=false,timer=null;
 const KEY='hp_g_sd',CL={easy:40,medium:32,hard:26},XP={easy:50,medium:90,hard:150};
 const pr=i=>[i/9|0,i%9,((i/9|0)/3|0)*3+((i%9)/3|0)];
 function solveCount(g,lim){const rows=Array(9).fill(0),cols=Array(9).fill(0),bx=Array(9).fill(0);for(let i=0;i<81;i++)if(g[i]){const b=1<<g[i],[r,c,x]=pr(i);rows[r]|=b;cols[c]|=b;bx[x]|=b}let cnt=0;
  (function go(){if(cnt>=lim)return;let bi=-1,bm=0,bn=10;for(let i=0;i<81;i++)if(!g[i]){const [r,c,x]=pr(i),m=~(rows[r]|cols[c]|bx[x])&0x3fe;let n=0;for(let k=m;k;k&=k-1)n++;if(n<bn){bn=n;bi=i;bm=m;if(n<=1)break}}
   if(bi<0){cnt++;return}if(!bn)return;const [r,c,x]=pr(bi);for(let d=1;d<=9;d++){const b=1<<d;if(bm&b){g[bi]=d;rows[r]|=b;cols[c]|=b;bx[x]|=b;go();rows[r]&=~b;cols[c]&=~b;bx[x]&=~b;g[bi]=0;if(cnt>=lim)return}}})();return cnt}
 function fullGrid(){const g=Array(81).fill(0),rows=Array(9).fill(0),cols=Array(9).fill(0),bx=Array(9).fill(0);
  (function go(){let bi=-1,bm=0,bn=10;for(let i=0;i<81;i++)if(!g[i]){const [r,c,x]=pr(i),m=~(rows[r]|cols[c]|bx[x])&0x3fe;let n=0;for(let k=m;k;k&=k-1)n++;if(n<bn){bn=n;bi=i;bm=m}}
   if(bi<0)return true;const [r,c,x]=pr(bi);for(const d of shuffle([1,2,3,4,5,6,7,8,9])){const b=1<<d;if(bm&b){g[bi]=d;rows[r]|=b;cols[c]|=b;bx[x]|=b;if(go())return true;rows[r]&=~b;cols[c]&=~b;bx[x]&=~b;g[bi]=0}}return false})();return g}
 function make(lv){const sol=fullGrid(),p=sol.slice();let filled=81;for(const i of shuffle([...Array(81).keys()])){if(filled<=CL[lv])break;const v=p[i];p[i]=0;if(solveCount(p.slice(),2)!==1)p[i]=v;else filled--}return{p:p.join(''),s:sol.join('')}}
 const save=()=>LS.set(KEY,S);
 const mk=lv=>{const g=make(lv);S={lv,p:g.p,s:g.s,u:g.p,n:Array(81).fill(0),t:0,h:0,done:0};sel=-1;save()};
 const conflict=i=>{const v=S.u[i];if(v==='0')return false;const [r,c,x]=pr(i);for(let j=0;j<81;j++){if(j===i||S.u[j]!==v)continue;const q=pr(j);if(q[0]===r||q[1]===c||q[2]===x)return true}return false};
 const hintsMax=()=>3+A.sk('log');
 function draw(){R.innerHTML=`<div class="sd"><div class="ms-bar"><span class="ms-lv"><button data-lv="easy">Easy</button><button data-lv="medium">Medium</button><button data-lv="hard">Hard</button></span><span id="sdT" class="ms-c"></span></div>
  <div class="sd-grid" id="sdG">${[...Array(81).keys()].map(i=>`<b data-i="${i}"></b>`).join('')}</div>
  <div class="sd-pad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}<small></small></button>`).join('')}</div>
  <div class="sd-act"><button class="gm-ghost" id="sdN">✎ Notes: off</button><button class="gm-ghost" id="sdE">⌫ Erase</button><button class="gm-ghost" id="sdH">Logic hint (<span id="sdHc"></span>)</button></div></div>`;
  R.querySelectorAll('[data-lv]').forEach(b=>{b.classList.toggle('on',b.dataset.lv===S.lv);b.onclick=()=>{if(S.lv===b.dataset.lv&&S.u===S.p)return;busy(()=>{mk(b.dataset.lv);draw()})}});
  R.querySelector('#sdG').onpointerdown=e=>{const b=e.target.closest('b');if(b){sel=+b.dataset.i;upd()}};
  R.querySelector('.sd-pad').onclick=e=>{const b=e.target.closest('button');if(b)put(+b.dataset.d)};
  R.querySelector('#sdE').onclick=()=>put(0);R.querySelector('#sdN').onclick=()=>{notes=!notes;upd()};R.querySelector('#sdH').onclick=hint;upd()}
 function busy(f){R.innerHTML='<p class="mut" style="text-align:center;padding:40px">Dealing a puzzle…</p>';setTimeout(f,30)}
 function upd(){const G=R.querySelector('#sdG');if(!G)return;const sv=sel>=0?S.u[sel]:'0',[sr,sc,sx]=sel>=0?pr(sel):[-9,-9,-9];
  [...G.children].forEach((b,i)=>{const v=S.u[i],[r,c,x]=pr(i),g=S.p[i]!=='0';let cl=(g?'g':'')+(i===sel?' sel':(r===sr||c===sc||x===sx)?' pe':'')+(v!=='0'&&v===sv&&i!==sel?' sdsame':'')+(c%3===2&&c<8?' rb':'')+(r%3===2&&r<8?' bb':'');
   if(!g&&v!=='0'&&conflict(i))cl+=' er';b.className=cl;
   if(v!=='0')b.textContent=v;else if(S.n[i]){b.innerHTML='<span class="nt">'+[1,2,3,4,5,6,7,8,9].map(d=>`<i>${S.n[i]&(1<<d)?d:''}</i>`).join('')+'</span>'}else b.textContent=''});
  const cnt=Array(10).fill(0);for(const ch of S.u)cnt[+ch]++;R.querySelectorAll('.sd-pad button').forEach(b=>{const d=+b.dataset.d;b.classList.toggle('done',cnt[d]>=9);b.querySelector('small').textContent=Math.max(0,9-cnt[d])});
  R.querySelector('#sdN').textContent='✎ Notes: '+(notes?'on':'off');R.querySelector('#sdN').classList.toggle('on',notes);R.querySelector('#sdHc').textContent=Math.max(0,hintsMax()-S.h);R.querySelector('#sdT').textContent=A.fmt(S.t)}
 function put(d){if(S.done||sel<0||S.p[sel]!=='0')return;const u=S.u.split('');
  if(d===0){u[sel]='0';S.n[sel]=0}else if(notes){if(u[sel]!=='0')return;S.n[sel]^=1<<d}else{u[sel]=u[sel]===String(d)?'0':String(d);S.n[sel]=0;if(u[sel]!=='0'){const [r,c,x]=pr(sel);for(let j=0;j<81;j++){const q=pr(j);if((q[0]===r||q[1]===c||q[2]===x)&&S.n[j])S.n[j]&=~(1<<d)}}}
  S.u=u.join('');save();upd();if(!S.u.includes('0')&&S.u===S.s)win();else if(!S.u.includes('0'))A.say('log','Full, but not right. Something repeats. Look for the red.')}
 function hint(){if(S.done)return;if(S.h>=hintsMax()){A.say('log','No hints left. Train me, or think harder.');return}let i=sel>=0&&S.u[sel]!==S.s[sel]&&S.p[sel]==='0'?sel:-1;if(i<0){const o=[...Array(81).keys()].filter(j=>S.u[j]!==S.s[j]);if(!o.length)return;i=o[Math.random()*o.length|0]}
  const u=S.u.split('');u[i]=S.s[i];S.u=u.join('');S.n[i]=0;S.h++;sel=i;save();A.say('log','Here. It was right in front of you.');upd();if(S.u===S.s)win()}
 function win(){S.done=1;clearInterval(timer);A.stat('sw',v=>v+1);A.stat('sp',v=>v+1);const r=[['Grid solved',A.award(XP[S.lv])]];if(!S.h)r.push(['No hints',A.award(Math.round(XP[S.lv]/3))]);A.say('log','Every row, every column, every box. Order restored.');LS.set(KEY,null);endBox('SOLVED',`${S.lv} · ${A.fmt(S.t)}`,r)}
 function tick(){clearInterval(timer);timer=setInterval(()=>{if(S&&!S.done&&!document.hidden){S.t++;const t=R&&R.querySelector('#sdT');if(t)t.textContent=A.fmt(S.t);if(S.t%15===0)save()}},1000)}
 const fresh=()=>busy(()=>{mk(S?S.lv:'easy');draw();tick()});
 return{k:'sd',n:'Sudoku',d:'Fill the grid so every row, column and box holds 1 to 9. Logic hints included.',ic:'<div class="mini-sd">'+'5 3 . . 7 . . . . 6 . . 1 9 5 . . . . 9 8 . . . . 6 .'.split(' ').map(x=>`<i>${x==='.'?'':x}</i>`).join('')+'</div>',info:()=>{const s=A.gs().st;return `${s.sw||0} solved`},
  open(root,tools){R=root;tools.innerHTML='<button class="gm-ic wide" id="sdNew">↺ <span>New grid</span></button>';tools.querySelector('#sdNew').onclick=fresh;
   const s=LS.get(KEY,null);if(s&&s.p&&s.p.length===81&&!s.done){S=s;if(!Array.isArray(S.n))S.n=Array(81).fill(0);draw();tick()}else busy(()=>{mk('easy');draw();tick()});
   A.say('log','Eighty-one cells and no ambiguity. My favourite kind of problem.');
   setKeys(e=>{if(e.ctrlKey||e.metaKey)return;if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')put(0);else if(e.key==='n'||e.key==='N'){notes=!notes;upd()}else if(sel>=0&&e.key.startsWith('Arrow')){e.preventDefault();const [r,c]=pr(sel);const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];sel=Math.max(0,Math.min(8,r+d[0]))*9+Math.max(0,Math.min(8,c+d[1]));upd()}})},
  close(){clearInterval(timer);setKeys(null);if(S&&!S.done)save()},fresh};})();

/* ================= 2048 ================= */
const TF=(()=>{let R,S,board,hist=[],busy=false;
 const KEY='hp_g_tf',MS={256:10,512:20,1024:40,2048:100,4096:150};
 const save=()=>LS.set(KEY,S);
 const empty=()=>{const o=[];S.g.forEach((v,i)=>{if(!v)o.push(i)});return o};
 const spawn=()=>{const e=empty();if(!e.length)return -1;const i=e[Math.random()*e.length|0];S.g[i]=Math.random()<.9?2:4;return i};
 const mk=()=>{S={g:Array(16).fill(0),s:0,u:0,ms:{},won:0,over:0};hist=[];spawn();spawn();save()};
 const undos=()=>2+A.sk('vol');
 function line(a){const v=a.filter(x=>x),o=[];let gain=0;for(let i=0;i<v.length;i++){if(v[i]===v[i+1]){o.push(v[i]*2);gain+=v[i]*2;i++}else o.push(v[i])}while(o.length<4)o.push(0);return{o,gain}}
 function move(dir){if(busy||S.over)return;const g=S.g.slice();let gain=0,ch=false;const ng=Array(16).fill(0);
  for(let k=0;k<4;k++){const idx=[0,1,2,3].map(j=>dir===0?j*4+k:dir===1?k*4+3-j:dir===2?(3-j)*4+k:k*4+j);const r=line(idx.map(i=>g[i]));idx.forEach((i,j)=>ng[i]=r.o[j]);gain+=r.gain}
  ch=ng.some((v,i)=>v!==g[i]);if(!ch)return;hist.push({g,s:S.s});if(hist.length>12)hist.shift();S.g=ng;S.s+=gain;const ni=spawn();
  const st=A.gs().st;if(S.s>(st.tb||0))A.stat('tb',()=>S.s);const mx=Math.max(...S.g);if(mx>(st.tm||0))A.stat('tm',()=>mx);
  for(const t in MS)if(mx>=+t&&!S.ms[t]){S.ms[t]=1;A.award(MS[t]);A.say(mx>=2048?'aut':'end',mx>=2048?'2048. You did it. Case closed, officially.':'A '+t+'. The numbers are getting heavy.')}
  draw(ni);save();
  if(!empty().length&&!can()){S.over=1;save();A.stat('tp',v=>v+1);const x=Math.min(30,Math.round(S.s/250));A.say('vol','No moves left. It happens. Pride is expensive, undo it.');if(x)A.award(x);setTimeout(()=>endBox('BOARD FULL',`Score ${S.s}`,x?[['For the score',x]]:[]),500)}}
 function can(){for(let i=0;i<16;i++){const v=S.g[i],r=i>>2,c=i&3;if(c<3&&S.g[i+1]===v)return true;if(r<3&&S.g[i+4]===v)return true}return false}
 function draw(ni){const cs=board.clientWidth/4;board.innerHTML='<div class="tf-bg">'+Array(16).fill('<i></i>').join('')+'</div>'+S.g.map((v,i)=>v?`<b class="t${v>2048?'x':v}${i===ni?' new':''}" style="left:${(i&3)*25}%;top:${(i>>2)*25}%"><span>${v}</span></b>`:'').join('');
  R.querySelector('#tfS').textContent=S.s;R.querySelector('#tfB').textContent=Math.max(S.s,A.gs().st.tb||0);R.querySelector('#tfU').textContent='↶ Undo ('+Math.max(0,undos()-S.u)+')'}
 function undo(){if(S.over&&!hist.length)return;if(S.u>=undos()||!hist.length){A.say('vol','Nothing more to take back. Live with it.');return}const h=hist.pop();S.g=h.g;S.s=h.s;S.u++;S.over=0;A.say('vol','We do not dwell. Take it back and go again.');draw(-1);save()}
 function fresh(){mk();draw(-1);A.say('log','Sixteen squares. Merge equals. Do not box yourself in.')}
 return{k:'tf',n:'2048',d:'Slide the tiles, merge the twins. Reach 2048 if the cabinet lets you.',ic:'<div class="mini-tf"><i class="t2">2</i><i class="t4">4</i><i class="t16">16</i><i class="t128">128</i></div>',info:()=>{const s=A.gs().st;return `best ${s.tb||0} · top tile ${s.tm||0}`},
  open(root,tools){R=root;tools.innerHTML='<button class="gm-ic wide" id="tfNew">↺ <span>New game</span></button>';tools.querySelector('#tfNew').onclick=fresh;
   R.innerHTML=`<div class="tf"><div class="ms-bar"><span class="ms-c">Score <b id="tfS">0</b></span><span class="ms-c">Best <b id="tfB">0</b></span><button class="gm-ghost" id="tfU">↶ Undo</button></div><div class="tf-board" id="tfBoard"></div><p class="mut ms-help">Swipe or use the arrow keys. Equal tiles merge.</p></div>`;board=R.querySelector('#tfBoard');R.querySelector('#tfU').onclick=undo;
   let p=null;board.onpointerdown=e=>{p={x:e.clientX,y:e.clientY}};board.onpointerup=e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p=null;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))};board.onpointercancel=()=>p=null;
   const s=LS.get(KEY,null);if(s&&s.g&&s.g.length===16&&!s.over){S=s;hist=[]}else mk();draw(-1);A.say('log','Sixteen squares. Merge equals. Do not box yourself in.');
   setKeys(e=>{const m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3}[e.key];if(m!==undefined){e.preventDefault();move(m)}else if(e.key==='z'&&!e.ctrlKey)undo()})},
  close(){setKeys(null);if(S&&!S.over)save()},fresh};})();

[WD,MS,SD,TF].forEach(g=>GM.reg(g));
})();
