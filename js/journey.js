/* Journey: daily inner-weather check-in, mood chart, milestones and gentle stats. */
const WN=['Storm','Rain','Overcast','Breaking through','Clear'],WC=['#d0604a','#a98bd6','#8f8a99','#e2b84c','#6fb7d4'],WS=['Storm','Rain','Overcast','Breaking','Clear'],WX=WS.map((s,i)=>`<span style="color:${WC[i]}">${s}</span>`);
const MS=[[0,'Day one','You’re here. That’s the start.'],[3,'Day 3','The first hard stretch, survived.'],[7,'One week','Still here, still soft.'],[14,'Two weeks','The edges are starting to blur.'],[30,'One month','You’ve outlasted the loudest part.'],[60,'Sixty days','Carrying on, quietly.'],[100,'100 days','Look how far the lamplight reaches.'],[365,'One year','A full trip around the sun.']];
$('#wx').innerHTML=WX.map((w,i)=>`<button class="chip wxc" data-w="${i}" title="${WN[i]}" style="--c:${WC[i]}">${WS[i]}</button>`).join('');
/* Inner weather: check in as many times a day as you like. The day's weather is the average of its check-ins. */
const wxAvg=w=>w.c&&w.c.length?w.c.reduce((s,x)=>s+x.v,0)/w.c.length:w.v;
const wxCs=w=>(w.c&&w.c.length?w.c:[{t:new Date(w.d+'T12:00').getTime(),v:w.v}]).filter(x=>!(typeof TOMB!=='undefined'&&TOMB.includes(x.t)));
function mergeWx(a,b){const m=new Map();[...a,...b].forEach(w=>{const o=m.get(w.d),cs=new Map();[...(o?wxCs(o):[]),...wxCs(w)].forEach(x=>cs.set(x.t,x));
    const c=[...cs.values()].sort((x,y)=>x.t-y.t);if(c.length)m.set(w.d,{d:w.d,c,v:+(c.reduce((s,x)=>s+x.v,0)/c.length).toFixed(2)});else m.delete(w.d)});
  return[...m.values()].sort((x,y)=>x.d<y.d?-1:1)}
const hhmm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
function markWx(){const t=X.weather.find(w=>w.d===today()),cs=t?wxCs(t):[];
  if(!cs.length){$$('#wx .chip').forEach(c=>c.classList.remove('on'));$('#wxMsg').textContent='How’s the weather inside you right now? Check in as often as you like. The day’s weather becomes the average.';$('#wxLog').innerHTML='';return}
  const avg=cs.reduce((s,x)=>s+x.v,0)/cs.length,r=Math.round(avg);
  $$('#wx .chip').forEach((c,i)=>c.classList.toggle('on',i===r));
  $('#wxMsg').textContent=`Today so far, inside: ${WN[r].toLowerCase()} (${cs.length} check-in${cs.length>1?'s':''}). Thank you for noticing.`;
  $('#wxLog').innerHTML=cs.map(x=>`${hhmm(x.t)} ${WX[x.v]}`).join(' · ')+' <button class="g" id="wxUndo" style="padding:3px 9px;font-size:12px">undo last</button>';
  $('#wxUndo').onclick=()=>{const l=cs[cs.length-1];typeof tomb==='function'&&tomb(l.t);const rest=cs.filter(x=>x.t!==l.t);
    X.weather=X.weather.filter(w=>w.d!==today());if(rest.length)X.weather.push({d:today(),c:rest,v:+(rest.reduce((s,x)=>s+x.v,0)/rest.length).toFixed(2)});X.weather.sort((x,y)=>x.d<y.d?-1:1);saveX();markWx();renderJourney()}}
$('#wx').onclick=e=>{const w=e.target.dataset.w;if(w==null)return;
  const old=X.weather.find(x=>x.d===today()),cs=old?wxCs(old):[];cs.push({t:Date.now(),v:+w});
  X.weather=X.weather.filter(x=>x.d!==today());X.weather.push({d:today(),c:cs,v:+(cs.reduce((s,x)=>s+x.v,0)/cs.length).toFixed(2)});X.weather.sort((x,y)=>x.d<y.d?-1:1);saveX();markWx();renderJourney()};
function renderJourney(){
  const avg=a=>a.reduce((s,x)=>s+x.v,0)/a.length,w=X.weather.slice().sort((a,b)=>a.d<b.d?-1:1),DAY=864e5;
  const mid=t=>{const q=new Date(t);return new Date(q.getFullYear(),q.getMonth(),q.getDate()).getTime()};
  const pd=d=>{const m=String(d).split('-');return new Date(+m[0],+m[1]-1,+m[2]).getTime()};
  const t0=mid(Math.min(S.start||Infinity,w.length?pd(w[0].d):Infinity)),N=Math.max(0,Math.round((mid(Date.now())-t0)/DAY))+1;
  if(!isFinite(t0)||!w.length){$('#chart').innerHTML='<p class="mut">Check in on the Home page, as often as you like. Each day’s average will draw itself here.</p>'}
  else{
    const pts=w.map(x=>({i:Math.round((pd(x.d)-t0)/DAY),v:x.v,n:wxCs(x).length,d:x.d})).filter(p=>p.i>=0&&p.i<N);
    const step=N<=45?13:N<=120?9:N<=400?6:4,L=62,R=14,T=16,B=44,W=L+R+Math.max(N-1,1)*step,H=T+B+150,py=v=>T+150-v*37.5,px=i=>L+i*step;
    const dl=i=>new Date(t0+i*DAY),fm=i=>dl(i).toLocaleDateString('en',{day:'numeric',month:'short'});
    let g='';
    for(let v=0;v<=4;v++)g+=`<path d="M${L} ${py(v)}H${W-R}" stroke="var(--line)" stroke-dasharray="${v%2?'2 4':''}"/><text x="${L-8}" y="${py(v)+3}" text-anchor="end" font-size="9" fill="${WC[v]}" letter-spacing=".4">${WS[v].toUpperCase()}</text>`;
    const lab=N<=45?7:N<=120?14:N<=400?30:60;
    for(let i=0;i<N;i++){const dd=dl(i),first=dd.getDate()===1;
      if(i%lab===0||(N>120&&first&&i%lab!==0&&false)){g+=`<path d="M${px(i)} ${T+150}v5" stroke="var(--line)"/><text x="${px(i)}" y="${T+168}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".75">${fm(i)}</text><text x="${px(i)}" y="${T+180}" text-anchor="middle" font-size="8" fill="currentColor" opacity=".5">day ${i}</text>`}
      else if(N<=120)g+=`<path d="M${px(i)} ${T+150}v2" stroke="var(--line)"/>`}
    g+=`<path d="M${L} ${T}V${T+150}" stroke="var(--line)"/>`;
    // line segments: connect consecutive recorded days; dashed across gaps
    for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],gap=b.i-a.i>1;g+=`<path d="M${px(a.i)} ${py(a.v)}L${px(b.i)} ${py(b.v)}" stroke="var(--acc)" stroke-width="2" fill="none" ${gap?'stroke-dasharray="3 4" opacity=".55"':''}/>`}
    g+=pts.map(p=>`<circle cx="${px(p.i)}" cy="${py(p.v)}" r="${step>=9?4.5:3}" fill="${WC[Math.round(p.v)]}" stroke="var(--acc)"><title>${fm(p.i)} · day ${p.i}: ${WS[Math.round(p.v)]} (${p.v.toFixed(1)} of 4), ${p.n} check-in${p.n>1?'s':''}</title></circle>`).join('');
    const tot=w.reduce((s,x)=>s+wxCs(x).length,0),all=avg(w);
    $('#chart').innerHTML=`<div class="wxsum"><span><b>${N}</b> days</span><span><b>${pts.length}</b> with check-ins</span><span><b>${tot}</b> check-ins</span><span>average <b style="color:${WC[Math.round(all)]}">${WS[Math.round(all)]}</b></span></div><div class="wxscroll" id="wxs"><svg viewBox="0 0 ${W} ${H}" width="${Math.max(W,320)}" height="${H}" style="display:block;min-width:100%">${g}</svg></div>`;
    const sc=$('#wxs');sc.scrollLeft=sc.scrollWidth;
  }
  let tr='Healing zigzags. That’s normal.';
  if(w.length>=6){const h=Math.floor(w.length/2),a=avg(w.slice(0,h)),b=avg(w.slice(h));tr=b>a+.2?'Your recent days are a little brighter than your earlier ones.':b<a-.2?'The last few days have been heavier. That’s part of it, not a step backward.':'Steady. Healing is mostly showing up.'}
  $('#trend').textContent=tr;
  const d=S.start?Math.floor((Date.now()-S.start)/864e5):-1;
  $('#ms').innerHTML=MS.map(m=>`<div class="stamp${d>=m[0]?' on':''}"><b>${m[1]}</b><span class="mut">${d>=m[0]?m[2]:'Still ahead'}</span></div>`).join('');
  $('#stats').innerHTML=[['Pages written',S.writes.length],['Video diaries',S.vids.length],['Small lights',X.thanks.length],['Thoughts in the cabinet',X.thoughts.filter(t=>!t.off).length],['Solutions written',X.thoughts.filter(t=>t.sd).length],['Things you already know',lights().length],['Things before you',X.before.length]].map(s=>`<div class="stamp on"><b>${s[1]}</b><span class="mut">${s[0]}</span></div>`).join('');
}

/* fill in a past day with its overall mood */
(function(){const d=$('#wxPD');if(!d)return;$('#wxPW').innerHTML=WX.map((w,i)=>`<button class="chip wxc" data-w="${i}" style="--c:${WC[i]}">${WS[i]}</button>`).join('');
  const show=()=>{const v=d.value,w=X.weather.find(x=>x.d===v);$$('#wxPW .chip').forEach((c,i)=>c.classList.toggle('on',!!w&&Math.round(wxAvg(w))===i));$('#wxPM').textContent=!v?'Choose the day first.':w?'That day is saved as '+WN[Math.round(wxAvg(w))].toLowerCase()+' ('+wxCs(w).length+' check-in'+(wxCs(w).length>1?'s':'')+'). Pick another to change it.':'Nothing saved for that day yet.'};
  d.max=today();d.onchange=show;
  $('#wxPW').onclick=e=>{const k=e.target.dataset.w;if(k==null)return;const v=d.value;if(!v){$('#wxPM').textContent='Choose the day first.';return}if(v>today()){$('#wxPM').textContent='That day hasn’t happened yet.';return}
    const old=X.weather.find(x=>x.d===v);if(old)wxCs(old).forEach(x=>typeof tomb==='function'&&tomb(x.t));
    const t=new Date(v+'T12:00').getTime()+Math.floor(Math.random()*59000)+500;
    X.weather=X.weather.filter(x=>x.d!==v);X.weather.push({d:v,c:[{t,v:+k}],v:+k});X.weather.sort((a,b)=>a.d<b.d?-1:1);saveX();show();renderJourney();if(v===today())markWx();$('#wxPM').textContent='Saved: '+new Date(v+'T12:00').toLocaleDateString('en',{day:'numeric',month:'long'})+' was '+WN[+k].toLowerCase()+'.'}})();
