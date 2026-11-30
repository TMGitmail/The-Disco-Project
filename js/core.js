/* Shared helpers, localStorage wrapper and app state (S). */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const S={start:ls.get('hp_start',null),writes:ls.get('hp_writes',[]),vids:ls.get('hp_vids',[]),own:ls.get('hp_own',[]),hidden:ls.get('hp_hidden',[])};
const save=()=>{ls.set('hp_start',S.start);ls.set('hp_writes',S.writes);ls.set('hp_vids',S.vids);ls.set('hp_own',S.own);ls.set('hp_hidden',S.hidden);typeof syncSoon==='function'&&syncSoon()};
const fmt=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});

/* Two-tap confirm: pop-up dialogs are blocked inside embedded pages, so a delete button first asks "Sure?" and deletes on the second tap. */
function sure(b){if(b.dataset.sure)return true;const o=b.textContent;b.dataset.sure=1;b.textContent='Sure? Tap again';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=o}},3500);return false}

const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('could not load '+src));document.head.appendChild(s)});
const saveText=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob instanceof Blob?blob:new Blob([blob],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
