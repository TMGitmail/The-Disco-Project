/* Volition speaks: your own recordings, picked by category, shown with their transcripts. */
const QCATS=[['anger','Validate my anger'],['encourage','Encourage me'],['confront','Confront me (tough love)'],['calm','Calm me down'],['comfort','Comfort me'],['letgo','Help me let go'],['brake','Stop me before I act']];
const qsrc=f=>(window.QA&&window.QA[f])||encodeURI(f);
let qa=null,lastQ=-1;
function qplay(i){if(qa)qa.pause();qa=new Audio(qsrc(QUOTES[i].f));qa.play().catch(()=>{})}
const QD={anger:'Challenging',encourage:'Heroic',confront:'Formidable',calm:'Easy',comfort:'Medium',letgo:'Legendary',brake:'Challenging'};
function qshow(i){const q=QUOTES[i];lastQ=i;
  $('#qOut').innerHTML=vcard('VOLITION',QD[q.c],esc(q.t),`<div class="row"><button class="g" data-qi="${i}">▶ Play again</button><span class="vdate" style="margin:0">${QCATS.find(c=>c[0]===q.c)[1]}</span></div>`)}
const qIdle=()=>{$('#qOut').innerHTML=vcard('VOLITION','Legendary','Choose what you need to hear. I’ll be right here.')};
function qpick(){const c=$('#qc').value,pool=QUOTES.map((q,i)=>i).filter(i=>(!c||QUOTES[i].c===c)&&i!==lastQ);
  if(!pool.length)return;const i=pool[Math.floor(Math.random()*pool.length)];qshow(i);qplay(i)}
function qlist(){const c=$('#qc').value,l=QUOTES.map((q,i)=>({q,i})).filter(x=>!c||x.q.c===c);
  $('#qN').textContent=`See all ${l.length} line${l.length===1?'':'s'}`;
  $('#qAll').innerHTML=l.map(x=>`<div class="qrow"><button class="g" data-qi="${x.i}">▶</button><span>${esc(x.q.t)}</span></div>`).join('')}
$('#qc').innerHTML='<option value="">Surprise me</option>'+QCATS.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');
$('#qc').onchange=qlist;$('#qGo').onclick=qpick;
document.addEventListener('click',e=>{const b=e.target.closest('[data-qi]');if(b){const i=+b.dataset.qi;qshow(i);qplay(i)}});
qlist();
qIdle();
