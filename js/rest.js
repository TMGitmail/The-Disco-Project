/* Rest: guided box breathing, a gentle daily self-care list, and the gratitude jar. */
let bt;
function breathe(){const o=$('#bo'),t=$('#bt');
  if(bt){clearInterval(bt);bt=null;t.textContent='Press begin when you’re ready';o.style.transform='scale(.7)';$('#bgo').textContent='Begin';return}
  const ph=[['Breathe in…',1.25],['Hold',1.25],['Breathe out…',.7],['Hold',.7]];let i=0;
  const step=()=>{o.style.transition='transform 4s ease-in-out';o.style.transform=`scale(${ph[i%4][1]})`;t.textContent=ph[i%4][0];i++};
  step();bt=setInterval(step,4000);$('#bgo').textContent='Stop'}
$('#bgo').onclick=breathe;

const CARE=['Drank some water','Ate something warm','Went outside, even briefly','Moved my body','Talked to someone kind','Going to bed gently'];
function renderCare(){if(X.care.d!==today())X.care={d:today(),done:[]};const n=X.care.done.length;
  $('#care').innerHTML=CARE.map((c,i)=>`<button class="chip${X.care.done.includes(i)?' on':''}" data-c="${i}">${c}</button>`).join('');
  $('#careMsg').textContent=n===0?'Even one of these makes it a good day.':n<4?`${n} of ${CARE.length}. That’s real care.`:`${n} of ${CARE.length}. You looked after yourself today.`}
$('#care').onclick=e=>{const c=e.target.dataset.c;if(c==null)return;const i=+c;
  X.care.done=X.care.done.includes(i)?X.care.done.filter(x=>x!==i):[...X.care.done,i];saveX();renderCare()};

const JC=['#d98a3d','#6fb3a8','#c76f9a','#c9a14a','#8fc4d9','#9ab87a'];
function renderJar(){const n=X.thanks.length;
  const dots=X.thanks.slice(0,42).map((t,i)=>`<circle cx="${38+(i%6)*9+(Math.floor(i/6)%2)*4}" cy="${124-Math.floor(i/6)*9}" r="4.5" fill="${JC[i%6]}"/>`).join('');
  $('#jar').innerHTML=`<svg viewBox="0 0 120 140"><rect x="34" y="14" width="52" height="12" rx="3" fill="#b5562a"/><path d="M38 26h44v10c12 6 18 14 18 26v54a12 12 0 0 1-12 12H32a12 12 0 0 1-12-12V62c0-12 6-20 18-26z" fill="rgba(255,235,200,.08)" stroke="#e6d9c3" stroke-opacity=".6" stroke-width="2"/>${dots}</svg><div class="mut" style="text-align:center">${n} small light${n===1?'':'s'}</div>`}
$('#addThx').onclick=()=>{const t=$('#thx').value.trim();if(!t)return;X.thanks.unshift({id:Date.now(),text:t});saveX();$('#thx').value='';renderJar();$('#pulled').textContent='Dropped in. It’s keeping the jar warm.'};
$('#pullThx').onclick=()=>{const a=X.thanks;$('#pulled').textContent=a.length?`“${a[Math.floor(Math.random()*a.length)].text}”`:'The jar is empty for now. One small good thing is enough to start.'};
function renderRest(){renderCare();renderJar()}
