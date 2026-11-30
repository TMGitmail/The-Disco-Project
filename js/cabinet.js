/* Thought Cabinet: every thought as a card in the voice that would say it; change the voice, hide it, add your own. */
const skOptions=cur=>Object.keys(GROUPS).map(g=>`<optgroup label="${g[0].toUpperCase()+g.slice(1)}">${SKILLS.filter(s=>s[1]===g).map(s=>`<option value="${s[0]}"${s[0]===cur?' selected':''}>${s[0]}</option>`).join('')}</optgroup>`).join('');
function renderLight(){const l=lights();
  $('#llist').innerHTML=l.length?l.map((x,i)=>{const n=x.sk||skillFor(x.text);
    return vcard(n,diff(x.text),esc(x.text),`<div class="vdate">You, ${fmt(x.date)} \u00b7 ${esc(x.src)}</div><div class="row"><select class="skpick" data-t="${i}" title="Which inner voice says this?">${skOptions(n)}</select>${x.off?`<button class="b" data-a="${x.tid}">Make active again</button>`:''}<button class="g" data-h="${i}">Hide</button></div>`)}).join('')
    :'<div class="card mut">Nothing here yet. As you speak and write, the realizations you voice will appear here on their own. \ud83c\udf31</div>';
  $('#llist').onclick=e=>{const a=e.target.dataset.a;if(a){const t=tcFind(a);if(t){t.off=0;t.u=Date.now();saveX();renderTC();renderLight()}return}const h=e.target.dataset.h;if(h!=null){S.hidden.push(l[h].text);save();renderLight()}};
  $('#llist').onchange=e=>{const t=e.target.dataset.t;if(t!=null){X.sk[l[t].text]=e.target.value;saveX();renderLight()}}}
$('#addOwn').onclick=()=>{const t=$('#own').value.trim();if(t){S.own.unshift({id:Date.now(),text:t});save();$('#own').value='';renderLight()}};
