/* Sync: your journal's text lives in private per-person documents in the artifact database, so your phone and
   laptop share it. Only runs on the published page. Videos stay on the device that recorded them. */
const TOMB=ls.get('hp_del',[]);
const tomb=id=>{TOMB.push(+id);ls.set('hp_del',TOMB);syncSoon()};
let DB=null,UID=null,pt,lastSent='',ready=0;
const col=()=>DB.collection('data/users/'+UID);
const snap=()=>({core:{start:S.start,startT:ls.get('hp_startT',0),hidden:S.hidden,sk:X.sk,care:X.care,thanks:X.thanks,weather:X.weather,del:TOMB},writes:{a:S.writes},vids:{a:S.vids},own:{a:S.own},letters:{a:X.letters},before:{a:X.before},thoughts:{a:X.thoughts},music:{a:X.music},flags:{a:X.flags},me:{a:X.me},games:{g:X.games}});
const uni=(a,b)=>{const m=new Map();[...(b||[]),...(a||[])].forEach(x=>m.set(x.id,x));return[...m.values()]};
const mergeU=(a,b)=>{const m=new Map();[...(b||[]),...(a||[])].forEach(x=>{const o=m.get(x.id);if(!o||(x.u||0)>=(o.u||0))m.set(x.id,x)});return[...m.values()]};
const alive=a=>a.filter(x=>!TOMB.includes(x.id));
const ui=msg=>{const e=$('#syncMsg');if(e)e.textContent=msg};
function syncSoon(){typeof cloudSoon==='function'&&cloudSoon();if(!DB||ready<11)return;clearTimeout(pt);pt=setTimeout(push,900)}
async function push(){const k=snap(),h=JSON.stringify(k);if(h===lastSent)return;lastSent=h;
  try{await Promise.all(Object.entries(k).map(([n,v])=>col().doc(n).set(v)));ui('☁ Synced')}catch(e){lastSent='';ui('☁ Sync paused')}}
function refreshAll(){renderHome();renderV();renderW();renderCare();renderJar();markWx();renderLight();renderLetters();renderJourney();renderBefore();renderHomeBefore();renderTC();typeof renderMusic==="function"&&renderMusic();typeof renderFlags==="function"&&renderFlags();typeof renderMe==="function"&&renderMe();typeof renderGames==="function"&&renderGames()}
function pull(n,d){const before=JSON.stringify(snap());
  if(n==='core'){(d.del||[]).forEach(i=>{if(!TOMB.includes(i))TOMB.push(i)});ls.set('hp_del',TOMB);
    S.hidden=[...new Set([...S.hidden,...(d.hidden||[])])];X.sk={...(d.sk||{}),...X.sk};
    if(d.start&&(!S.start||(d.startT||0)>ls.get('hp_startT',0))){S.start=d.start;ls.set('hp_startT',d.startT||0)}
    X.thanks=uni(X.thanks,d.thanks);
    X.weather=mergeWx(d.weather||[],X.weather);
    if(d.care&&d.care.d===today())X.care={d:today(),done:[...new Set([...(X.care.d===today()?X.care.done:[]),...(d.care.done||[])])]}}
  if(n==='writes')S.writes=uni(S.writes,d.a);
  if(n==='vids')S.vids=uni(S.vids,d.a).sort((a,b)=>b.id-a.id);
  if(n==='own')S.own=uni(S.own,d.a);
  if(n==='letters')X.letters=uni(X.letters,d.a);
  if(n==='before')X.before=uni(X.before,d.a);
  if(n==='thoughts')X.thoughts=mergeU(X.thoughts,d.a);
  if(n==='music')X.music=mergeU(X.music,d.a);
  if(n==='flags')X.flags=mergeU(X.flags,d.a);
  if(n==='me')X.me=mergeU(X.me,d.a);
  if(n==='games'&&typeof mergeGames==='function')X.games=mergeGames(X.games,d.g);
  S.writes=alive(S.writes);S.vids=alive(S.vids);S.own=alive(S.own);X.letters=alive(X.letters);X.before=alive(X.before);X.thoughts=alive(X.thoughts);X.music=alive(X.music);X.flags=alive(X.flags);X.me=alive(X.me);X.thanks=alive(X.thanks);
  if(JSON.stringify(snap())!==before){save();saveX();refreshAll()}}
(async()=>{try{const c=window.claude;if(!c||!c.use)return;
  const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
  UID=await user.id();if(!UID)return;DB=db;ui('☁ Connecting…');
  const t=setTimeout(()=>ui('☁ Sync unavailable'),10000);
  ['core','writes','vids','own','letters','before','thoughts','music','flags','me','games'].forEach(n=>col().doc(n).onSnapshot(s=>{clearTimeout(t);ready++;if(s.exists)pull(n,s.data());ui('☁ Synced');syncSoon()},()=>ui('☁ Sync unavailable')))}catch(e){}})();
