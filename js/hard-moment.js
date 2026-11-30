/* The "I\u2019m having a hard moment" overlay: breathing orb, one of your thoughts in its inner voice, grounding, and Volition on request. */
function sos(){const p=pick();$('#sosCard').innerHTML=vcard(p.sk,diff(p.text),esc(p.text),`<div class="vdate">${esc(p.src)}</div>`)}
$('#hard').onclick=()=>{sos();$('#sos').classList.add('on')};
$('#sosMore').onclick=sos;
$('#sosClose').onclick=()=>{$('#sos').classList.remove('on');if(qa)qa.pause()};
$('#sosVol').onclick=()=>{const pool=QUOTES.map((q,i)=>i).filter(i=>['calm','comfort','encourage'].includes(QUOTES[i].c));const i=pool[Math.floor(Math.random()*pool.length)];qshow(i);qplay(i);
  $('#sosCard').innerHTML=vcard('VOLITION',QD[QUOTES[i].c],esc(QUOTES[i].t),'<div class="vdate">Your own recording</div>')};
/* Grounding: a 5-4-3-2-1 walk-through in the Composure card. */
const GR=['Name five things you can see.','Notice four things you can touch.','Listen for three sounds.','Find two things you can smell, or remember two smells you love.','Name one thing you\u2019re grateful for right now.','Now take one slow breath. You\u2019re here.'];let gi=0;
$('#sosGround').onclick=()=>{const g=GR[gi%GR.length];$('#sosCard').innerHTML=vcard('COMPOSURE','Easy',esc(g),`<div class="vdate">Grounding ${gi%GR.length+1} of ${GR.length}</div>`);gi++};
