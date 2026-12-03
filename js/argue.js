/* Internal Argument: two of your skills argue about one of your thoughts. You listen and take sides for three rounds.
   The winner says how it sees the thing, and you can take that as the draft of your solution (nothing is saved until you press Save). */
const AV={
'LOGIC':['Let us be precise about this. “{p}” What is actually known here, and what is only feared?','Fear is not evidence. Write down what happened, in order. Then write down what you added.','A conclusion needs premises. You keep reaching one without them.','The facts are smaller than the feeling. Start from the facts and the next step is plain.'],
'ENCYCLOPEDIA':['“{p}” Do you know how many people have stood exactly here? It is a very well-documented place.','Every grief has a shape, and the shape is a curve. It bends. It always bends.','Others have survived this and written it down. You are not a first case.','It is a known process with a known duration. You are somewhere in the middle of it.'],
'RHETORIC':['“{p}” Say it out loud. A thing said well can be turned around.','You are telling this story badly. The villain has all the good lines. Rewrite the scene.','Choose your words, because you will be believing them later.','Say it again, this time as someone who is going to be fine.'],
'DRAMA':['“{p}” Oh, this has everything. Betrayal, silence, the rain at the window. And you are alone on stage.','You are playing the wounded one so well that you forgot you are also allowed to leave the set.','Even in the dark, a part is only a part. Take off the costume. See who is under it.','Then play it for real: someone who is hurt and still turns up.'],
'CONCEPTUALIZATION':['“{p}” Consider that this is not an event, it is a material. What could you make from it?','Pain is a raw colour. You are only using it for one picture.','What if the ending is a beginning in disguise? You have the pieces.','Make something out of it. Anything. A page, a song, a different Tuesday.'],
'VISUAL CALCULUS':['“{p}” Let me reconstruct the scene. Where was everyone standing? What was the angle of it all?','You keep replaying the same frame. Move the camera.','The trajectory is clear: it was already leaving before you noticed.','It was not a collision, it was a drift. There was nothing you could have braced against.'],
'VOLITION':['“{p}” You are still here. That matters. Say it again: you are still here.','You do not need to resolve everything. You only need to stay upright through this hour.','Stop fighting the feeling. Hold your ground beside it instead.','You are not broken by this. You are the one who keeps going on, quietly. Keep going.'],
'INLAND EMPIRE':['“{p}” The room remembers it. Even the walls are holding a little of it for you.','Something in you already knows what it means. It is just shy.','Listen to the small hours. They are telling you something you are not ready to say.','It is not over, it is changing shape. Let it become something you can live next to.'],
'EMPATHY':['“{p}” You are hurting, and the other person is probably hurting too, in their own way.','Be as kind to yourself as you would be to a stranger crying on this exact bench.','They were not a monster. You were not a fool. Two people, one failing thing.','You can hold your sadness and your kindness together. Neither cancels the other.'],
'AUTHORITY':['“{p}” This is a decision, not a weather event. Stand up and make it.','You are allowed to set limits. You are allowed to say: no more of that.','Respect yourself. If you will not, who will start?','It is settled. You decide what gets space in your life from now on.'],
'ESPRIT DE CORPS':['“{p}” You are not the only one who has had a night like this. Look who is around you.','Somewhere there is a person who would rather hear it than not. Let them.','You do not have to carry this alone. Not for the whole road.','Call someone. Anyone from the list. That is the whole solution for tonight.'],
'SUGGESTION':['“{p}” Think of how it could look in a month, calm, and a little relieved. Doesn’t that feel nice?','You are the one who gets to say how the story goes at dinner. Choose gently.','People are easy to lead when they feel safe. You can lead yourself, too.','Tell yourself it is getting easier. Say it until you are saying it for the first time.'],
'ENDURANCE':['“{p}” You are still standing. That is not nothing. That is, in fact, most of it.','The body keeps going whatever the mind says. Eat. Sleep. Walk to the corner.','It is long, yes. Long things are survived by being long.','Take it a day at a time. Not a metaphor. An instruction.'],
'PAIN THRESHOLD':['“{p}” It hurts. Good. That means the sensors still work.','Pain is a signal, not a verdict. You can stand more of it than you think.','You walked through worse. You may not remember, but your feet do.','You can bear this. It is only pain. It will leave in its own time.'],
'PHYSICAL INSTRUMENT':['“{p}” Your shoulders are up to your ears. Have you noticed? Put them down.','This is not a thinking problem, it is a body problem. Move. Lift something. Sweat.','Stop pondering. Strength comes from using it. Go for a run.','Go and do something with your arms. The rest will follow.'],
'ELECTROCHEMISTRY':['“{p}” Honestly? Something sweet and loud would take the edge off. Just saying.','You are in withdrawal from a person. Of course it is unbearable. Everything is turned up.','No judgement. But you know the cheap fix will cost double tomorrow.','Choose the warm thing that is also good for you: a hot shower, music, real food.'],
'SHIVERS':['“{p}” The city is quiet tonight. It knows. It breathes with you.','Every street has stood where you stand now. They do not mind.','There is a wind through all of this. It will take the heaviest parts, slowly.','The world goes on, and it will carry you with it, ready or not.'],
'HALF LIGHT':['“{p}” Be careful. It could happen again. Do not trust anything that looks like kindness.','You are bracing for the next hit. Stay alert. Keep one foot toward the door.','Fear is protecting you. Do not dismiss it, only thank it.','Good. You have learned. Next time you will notice the warning signs sooner.'],
'HAND/EYE COORDINATION':['“{p}” Pick up a pen. Anything. Small precise things steady the whole hand.','Fix something that is broken, and it will remind you that you can still fix things.','Do one small task very well. Make it perfect. Then the next.','Pick up the small task. Do it carefully. That is enough for now.'],
'PERCEPTION':['“{p}” Look closer. What is in the room right now that is not part of this feeling?','There is light on the wall. A sound outside. Small things you have not counted.','Details are the way back. Count five things you can see.','The world is still full of small, ordinary, good details. Go and notice three of them.'],
'REACTION SPEED':['“{p}” Don’t think, move! Block the number. Close the tab. Do it now!','The first reflex is the right one. Don’t second-guess the cut.','Quick, before it gets heavy again: stand up, drink water, open a window.','Act in the next ten seconds. Whatever it is, it will be easier tomorrow.'],
'SAVOIR FAIRE':['“{p}” Smooth it over. Keep your head up and walk out like it was your idea.','Style is a kind of strength. Show up looking like someone who is fine.','Nobody needs to see the seams. You can fall apart in private and be magnificent in public.','Dress well, step out and make them wonder what you know that they do not.'],
'INTERFACING':['“{p}” Put the phone down. This is not a thing that is in there.','Every device in the house is full of them. Turn the screen over, face down.','It is only a mechanism. Remove the cord, and the machine stops wanting.','Unplug for the night. Let your hands remember what they are for.'],
'COMPOSURE':['“{p}” Chin up. Not a muscle on your face needs to give it away.','You have already shown more than enough. Pause. Let your face rest.','Calm is not the absence of feeling. It is deciding how to carry it.','Straighten your collar. You are not falling apart. You are simply taking your time.'],
};
const APAIR=[['LOGIC','INLAND EMPIRE'],['ENCYCLOPEDIA','SHIVERS'],['RHETORIC','EMPATHY'],['DRAMA','COMPOSURE'],['CONCEPTUALIZATION','PERCEPTION'],['VISUAL CALCULUS','ELECTROCHEMISTRY'],['VOLITION','HALF LIGHT'],['AUTHORITY','SUGGESTION'],['ESPRIT DE CORPS','PAIN THRESHOLD'],['ENDURANCE','SAVOIR FAIRE'],['PHYSICAL INSTRUMENT','INTERFACING'],['REACTION SPEED','HAND/EYE COORDINATION']];
const aOpp=(n,again)=>{const have=Object.keys(AV);if(!again){for(const p of APAIR){if(p[0]===n&&AV[p[1]])return p[1];if(p[1]===n&&AV[p[0]])return p[0]}}
  const rest=have.filter(x=>x!==n);return rest[Math.floor(Math.random()*rest.length)]};
let AG=null;
/* Where the lines come from. Inside Claude the page asks Claude to write the argument from what you actually wrote (the "sample" capability).
   Anywhere else (your own website) it falls back to scripted voices that quote your own words back. */
function aFrags(text){const parts=(text||'').replace(/\s+/g,' ').split(/[.!?;\n]+|,\s+(?:and|but|because|so|though|while)\s+/i).map(x=>x.trim().replace(/^(and|but|so)\s+/i,'')).filter(x=>x.split(' ').length>=3).map(x=>{const w=x.split(' ');return w.length>14?w.slice(0,14).join(' ')+'…':x});
  if(!parts.length)return[aTrim(text),aTrim(text),aTrim(text)];const out=[];for(let i=0;i<3;i++)out.push(parts[Math.min(parts.length-1,Math.round(i*(parts.length-1)/2))]);return out}
function aLocal(t,a,b){const F=aFrags(t.problem),L=(n,r)=>{const l=AV[n][r];return r===0?l.replace('{p}',F[0]):'“'+F[r]+'” '+l};
  return{rounds:[0,1,2].map(r=>({a:L(a,r),b:L(b,r)})),endA:AV[a][3],endB:AV[b][3],local:1}}
async function aAsk(t,a,b){let sm=null;try{sm=window.claude&&claude.use?await claude.use('sample'):null}catch(e){}
  if(!sm)return aLocal(t,a,b);
  let ctx='';try{ctx=lights().slice(0,5).map(x=>'- '+x.text).join('\n')}catch(e){}
  const q=`Write a short inner argument between two Disco Elysium skills, ${a} and ${b}, about a thought a person wrote down while healing from heartbreak.

THE PERSON'S THOUGHT
Title: ${t.title}
What they wrote: ${t.problem}
${t.solution?'Their current solution draft: '+t.solution+'\n':''}${ctx?'Things they have already told themselves that helped:\n'+ctx+'\n':''}
RULES
- Every line must engage with the specific words, details and feelings the person actually wrote: quote a fragment or paraphrase it closely. Never give generic advice that could apply to anyone.
- ${a} and ${b} have different, distinct voices (as in the game) and disagree about how to treat this thought, but both care about the person. Address the person as "you".
- Round 2 answers round 1, round 3 sharpens the disagreement. Each line is 12 to 35 words, vivid, a little dark-humoured at most, never clinical, no diagnoses, no medical advice.
- "endA" and "endB": one first-person sentence of up to 25 words that the person could adopt as their own solution, in that skill's spirit, grounded in their details.
- If the text suggests the person may hurt themselves, drop the argument: make every line gently urge them to tell a real person or a crisis line right now.
Answer with ONLY this JSON: {"rounds":[{"a":"","b":""},{"a":"","b":""},{"a":"","b":""}],"endA":"","endB":""}`;
  try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),40000);const j=await sm.json(q,{signal:c.signal,cache:false,modelTier:'default'});clearTimeout(tm);
    if(j&&j.rounds&&j.rounds.length>=3&&j.rounds.every(r=>r&&r.a&&r.b)&&j.endA&&j.endB)return{rounds:j.rounds.slice(0,3).map(r=>({a:String(r.a),b:String(r.b)})),endA:String(j.endA),endB:String(j.endB)}}catch(e){}
  return aLocal(t,a,b)}
const aNm=n=>n.replace('/',' / ');
const aTrim=s=>{s=(s||'').replace(/\s+/g,' ').trim();return s.length>90?s.slice(0,88).replace(/\s\S*$/,'')+'…':s};
function aLine(n,text,side,i){return `<div class="ag-l ${side}" style="animation-delay:${i*.55}s"><div class="ag-pt" style="--c:${SK[n]}"><img src="${artOf(n)}" alt=""></div><div class="ag-b"><div class="ag-n" style="color:${SK[n]}">${aNm(n)}</div><div>${esc(text)}</div></div></div>`}
async function argueStart(a,b,t){const tok=Date.now();AG={t,a,b,r:0,s:{a:0,b:0,n:0},tok};$('#agLog').innerHTML=`<div class="ag-load">${aNm(a)} and ${aNm(b)} are clearing their throats…</div>`;$('#agAct').innerHTML='';
  const sc=await aAsk(t,a,b);if(!AG||AG.tok!==tok)return;AG.sc=sc;$('#agLog').innerHTML=sc.local?'<div class="ag-note">Scripted voices, quoting you. Inside Claude they write fresh lines about what you wrote.</div>':'';argueRound()}
function argueOpen(id){const t=tcFind(id);if(!t)return;const a=AV[t.sk]?t.sk:Object.keys(AV)[Math.floor(Math.random()*Object.keys(AV).length)];
  $('#arg').hidden=false;document.body.style.overflow='hidden';$('#agTitle').textContent=t.title;$('#agQuote').textContent='“'+aTrim(t.problem)+'”';argueStart(a,aOpp(a,false),t)}
function argueClose(){$('#arg').hidden=true;document.body.style.overflow='';AG=null}
function argueRound(){const{a,b,r}=AG,R=AG.sc.rounds[r],L=$('#agLog');
  L.insertAdjacentHTML('beforeend',`<div class="ag-rd">${['First','Second','Third'][r]} round</div>`+aLine(a,R.a,'l',0)+aLine(b,R.b,'r',1));
  const A=`<span style="color:${SK[a]}">${aNm(a)}</span>`,B=`<span style="color:${SK[b]}">${aNm(b)}</span>`;
  const C=[['Go on, '+A+'. I’m listening.','Wait. '+B+' has a point.','Both of you, quiet. Let me hear myself think.'],[A+' is closer to it.','No. '+B+' sees it clearer.','You are both circling something.'],['I think '+A+' is right.','I think '+B+' is right.','Neither. I’ll carry it unresolved a while longer.']][r];
  $('#agAct').innerHTML=`<div class="ag-ch" style="animation-delay:1.3s">`+C.map((x,i)=>`<button type="button" data-c="${'abn'[i]}"><i>${i+1}.</i> ${x}</button>`).join('')+'</div>';setTimeout(()=>{const s=$('#arg .ag-sc');s&&(s.scrollTop=s.scrollHeight)},1600);const s=$('#arg .ag-sc');s.scrollTop=s.scrollHeight}
function argueChoose(c){if(!AG||!AG.sc)return;AG.s[c]++;const{a,b}=AG,L=$('#agLog');
  const txt={a:'You side with '+aNm(a)+'.',b:'You side with '+aNm(b)+'.',n:'You let the silence stand.'}[c];
  L.insertAdjacentHTML('beforeend',`<div class="ag-you">${txt}</div>`);$('#agAct').innerHTML='';AG.r++;
  if(AG.r<3)return setTimeout(argueRound,500);
  const {a:sa,b:sb,n}=AG.s,win=sa>sb&&sa>=n?a:sb>sa&&sb>=n?b:null;
  if(!win){$('#agAct').innerHTML=`<div class="ag-end"><p>Neither of them won. That is allowed. Some things do not need settling tonight.</p><div class="row"><button class="g" data-c="again">Argue again with someone else</button><button class="b" data-c="close">Close</button></div></div>`;return}
  const line=win===a?AG.sc.endA:AG.sc.endB;AG.draft=line;
  $('#agLog').insertAdjacentHTML('beforeend',`<div class="ag-win" style="--c:${SK[win]}"><img src="${artOf(win)}" alt=""><div><div class="ag-n" style="color:${SK[win]}">${aNm(win)} wins the argument [Success]</div><div class="ag-wq">${esc(line)}</div></div></div>`);
  $('#agAct').innerHTML=`<div class="ag-end"><div class="row"><button class="b" data-c="take">Use it as my solution draft</button><button class="g" data-c="again">Argue again with someone else</button><button class="g" data-c="close">Close</button></div></div>`;const s=$('#arg .ag-sc');setTimeout(()=>s.scrollTop=s.scrollHeight,100)}
document.addEventListener('click',e=>{const b=e.target.closest('#arg [data-c]'),o=e.target.closest('[data-argue]');
  if(o)return argueOpen(o.dataset.argue);
  if(e.target.id==='arg'||e.target.id==='agX')return argueClose();
  if(!b||!AG)return;const c=b.dataset.c;
  if(c==='close')return argueClose();
  if(c==='again'){const t=AG.t,a=AG.a;return argueStart(a,aOpp(a,true),t)}
  if(c==='take'){const t=AG.t,d=AG.draft;argueClose();tcSel=t.id;tcTab='s';tcEdit=false;renderTC();const f=$('#tcSol');if(f&&!f.value.trim()){f.value=d;f.focus()}return}
  argueChoose(c)});
document.addEventListener('keydown',e=>{if(!AG||$('#arg').hidden)return;if(e.key==='Escape')return argueClose();const k={1:'a',2:'b',3:'n'}[e.key];if(k&&$('#agAct [data-c="'+k+'"]'))argueChoose(k)});
