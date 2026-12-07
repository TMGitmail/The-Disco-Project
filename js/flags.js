/* Red Flags: a plain list of moments that felt wrong. Each flag: {id,text,d (added),w (when it happened, optional),u}. New points go at the bottom. */
/* A dash list (like a note from your phone) becomes one point per dash, with wrapped lines joined to their point; otherwise “quoted” bits become points; otherwise the whole text is one point. */
const rfSplit=t=>{const L=t.replace(/\r/g,'').split('\n'),bul=/^\s*([-–—•*·])\s+/;
  if(L.some(l=>bul.test(l))){const o=[];let on=false;for(const l of L){if(bul.test(l)){o.push(l.replace(bul,'').trim());on=true}else if(on&&l.trim())o[o.length-1]+=' '+l.trim()}return o.filter(Boolean)}
  const q=rfPick(t);return q.length?q:[t.replace(/\s+/g,' ').trim()]};
const rfPick=t=>{const out=[],re=/[“"„]([^“”"„]+)[”"]/g;let m;while((m=re.exec(t)))out.push(m[1].trim());return out.filter(Boolean)};
let rfEdit=null,rfLast=null;
const rfWhen=f=>f.w?new Date(f.w+'T12:00').toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'}):'';
function renderFlags(){const L=$('#rfList');if(!L)return;const F=X.flags.slice().sort((a,b)=>a.id-b.id);
  L.innerHTML=F.length?F.map(f=>rfEdit===f.id?`<li class="rfe"><textarea id="rfEt">${esc(f.text)}</textarea><div class="row"><button class="b sm" data-a="save" data-i="${f.id}">Save</button><button class="g sm" data-a="cancel">Cancel</button></div></li>`
    :`<li><span class="rft">${esc(f.text)}</span><span class="rfm mut">${rfWhen(f)?esc(rfWhen(f)):'added '+esc(fmt(f.d))}</span><span class="rfb"><button class="g sm" data-a="edit" data-i="${f.id}">Edit</button><button class="g sm" data-a="del" data-i="${f.id}">Delete</button></span></li>`).join(''):'<li class="mut rfempty">Nothing here yet.</li>';
  const r=$('#rfRemind');if(r)r.textContent=F.length?'Remind me of a time I felt bad around them':'Remind me of a time I felt bad around them (add one first)'}
function rfRemind(){const F=X.flags;if(!F.length){$('#rfRem').innerHTML='<p class="mut">The list is empty. Add one below, and I’ll bring it back to you when you ask.</p>';return}
  let f;do f=F[Math.floor(Math.random()*F.length)];while(F.length>1&&f.id===rfLast);rfLast=f.id;
  $('#rfRem').innerHTML=vcard('HALF LIGHT','Passive',`<span class="rfq">“${esc(f.text)}”</span>`,`<div class="vtag" style="margin-top:8px">${rfWhen(f)?esc(rfWhen(f)):'you wrote this on '+esc(fmt(f.d))}. It was real, and you felt it for a reason. <button class="g sm" id="rfAgain" style="margin-left:6px">Another one</button></div>`)}
$('#rfAdd').onclick=()=>{const t=$('#rfT').value.trim();if(!t){$('#rfMsg').textContent='Write something first.';return}
  const items=rfSplit(t),w=$('#rfD').value||'',now=Date.now();
  items.forEach((x,i)=>X.flags.push({id:now+i,text:x,d:today(),w,u:now}));saveX();$('#rfT').value='';$('#rfD').value='';
  $('#rfMsg').textContent=items.length>1?items.length+' points added to the list.':'Added to the list.';renderFlags();const l=$('#rfList').lastElementChild;l&&l.scrollIntoView({behavior:'smooth',block:'nearest'})};
$('#rfRemind').onclick=rfRemind;
$('#rfRem').onclick=e=>{if(e.target.id==='rfAgain')rfRemind()};
$('#rfList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,id=+b.dataset.i,f=X.flags.find(x=>x.id===id);
  if(a==='edit'){rfEdit=id;renderFlags();const t=$('#rfEt');t&&t.focus()}
  else if(a==='cancel'){rfEdit=null;renderFlags()}
  else if(a==='save'&&f){const v=$('#rfEt').value.trim();if(v){f.text=v;f.u=Date.now()}rfEdit=null;saveX();renderFlags()}
  else if(a==='del'&&f&&sure(b)){tomb(f.id);X.flags=X.flags.filter(x=>x.id!==id);saveX();renderFlags()}};
