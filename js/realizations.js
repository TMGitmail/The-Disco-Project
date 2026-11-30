/* Finding realizations in your writing and diary, starter thoughts, and picking one to show. */
const KEY=/\b(i reali[sz]ed|i[’']ve (learned|reali[sz]ed)|i learned|i know (now|that)|i deserve|i[’']m (enough|stronger|worth|proud|getting|starting|learning|healing|okay|going to be)|i am (enough|stronger|worth|proud|healing|learning|okay)|it[’']s okay|it was never|not my fault|i can (do|get|be|breathe|heal)|i will (be|get|heal)|let(ting)? go|i forgive|worthy|i don[’']t need|healing|growing|stronger|better off|i choose|i[’']m allowed)\b/i;
const STARTERS=[["VOLITION","You don’t have to feel whole to get up. Standing is enough for today."],["EMPATHY","Missing them doesn’t make you weak. It means the love was real, and it’s still looking for the door."],["ENDURANCE","Your body has carried you through every worst day so far. It keeps a perfect record."],["INLAND EMPIRE","The rain falls on everyone out there. You are one of many lit windows."],["COMPOSURE","You can fall apart in private and still be a person in the morning."],["SHIVERS","Somewhere in this city, someone else is learning to be alone without being lonely."],["ELECTROCHEMISTRY","Be gentle. You’re allowed one good thing today: a song, a hot shower, a pastry."],["LOGIC","Evidence: you have survived every worst day you’ve ever had."]];
const skillFor=t=>(X.sk&&X.sk[t])||classify(t);
function derive(){
  const out=[],seen=new Set();
  const scan=(txt,date,src)=>(txt||'').split(/(?<=[.!?])\s+|\n+/).forEach(s=>{
    s=s.trim();if(s.length<22||s.length>220||!isStrong(s))return;
    const k=s.toLowerCase();if(seen.has(k))return;seen.add(k);out.push({text:s,date,src});});
  S.writes.forEach(w=>scan(w.text,w.id,'from your pages'));
  S.vids.forEach(v=>scan(v.text,v.id,v.up?'from an uploaded video':'from your video diary'));
  return out;
}
const lights=()=>[...X.thoughts.filter(t=>t.sd&&t.solution).map(t=>({text:t.solution,date:t.sd,src:'solved: '+t.title,own:1,tid:t.id,off:t.off,sk:(X.sk&&X.sk[t.solution])||t.sk})),...X.thoughts.filter(t=>t.off&&!(t.sd&&t.solution)).map(t=>({text:t.solution||t.problem,date:t.u||t.id,src:'inactive thought: '+t.title,own:1,tid:t.id,off:1,sk:t.sk})),...S.own.map(o=>({text:o.text,date:o.id,src:o.src||'added by you',own:1})),...derive()].filter(l=>!S.hidden.includes(l.text)).filter((l,i,a)=>a.findIndex(x=>x.text.toLowerCase()===l.text.toLowerCase())===i).sort((a,b)=>b.date-a.date);
function pick(){const l=lights();if(!l.length){const t=STARTERS[Math.floor(Math.random()*STARTERS.length)];return{text:t[1],sk:t[0],src:'Your inner voices, until your own words arrive.'}}
  const x=l[Math.floor(Math.random()*l.length)];return{text:x.text,sk:x.sk||skillFor(x.text),src:`You, ${fmt(x.date)} · ${x.src}`}}

/* Hungarian patterns (no \b: it misbehaves next to accented letters) and a helper that returns the strong sentences in a text. */
const HU=/(rájöttem|megtanultam|megérdemlem|elég vagyok|elég jó vagyok|erősebb|erős vagyok|meg fogom|el tudom|nem az én hibám|elenged|gyógyul|megbocsát|büszke vagyok|jobb lesz|jobban leszek|tovább lépek|továbblépek|fejlőd|döntök|választom|rendben leszek|túl leszek|túléltem|nem vagyok egyedül|megérdemel|bízom)/i;
const isStrong=s=>KEY.test(s)||HU.test(s);
const strongIn=t=>(t||'').split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(s=>s.length>=22&&s.length<=220&&isStrong(s));
