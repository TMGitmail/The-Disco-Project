/* The 24 inner-voice skills: group colours, artwork, the small portrait row and the big Volition-style card. */
const GROUPS={intellect:'#5fa8c9',psyche:'#8d84c4',physique:'#c8475f',motorics:'#d9b441'};
const SKILLS=[['LOGIC','intellect'],['ENCYCLOPEDIA','intellect'],['RHETORIC','intellect'],['DRAMA','intellect'],['CONCEPTUALIZATION','intellect'],['VISUAL CALCULUS','intellect'],
['VOLITION','psyche'],['INLAND EMPIRE','psyche'],['EMPATHY','psyche'],['AUTHORITY','psyche'],['ESPRIT DE CORPS','psyche'],['SUGGESTION','psyche'],
['ENDURANCE','physique'],['PAIN THRESHOLD','physique'],['PHYSICAL INSTRUMENT','physique'],['ELECTROCHEMISTRY','physique'],['SHIVERS','physique'],['HALF LIGHT','physique'],
['HAND/EYE COORDINATION','motorics'],['PERCEPTION','motorics'],['REACTION SPEED','motorics'],['SAVOIR FAIRE','motorics'],['INTERFACING','motorics'],['COMPOSURE','motorics']];
const SK={},SLUG={},SGRP={};SKILLS.forEach(([n,g])=>{SK[n]=GROUPS[g];SGRP[n]=g;SLUG[n]=n.toLowerCase().replace(/[^a-z]+/g,'-')});
const imgsrc=f=>(window.IMG&&window.IMG[f])||f;
const artOf=n=>n==='VOLITION'?(window.VOLIMG||'img/volition.jpg'):imgsrc('img/skills/'+SLUG[n]+'.jpg');
const DIFF=['Easy','Medium','Challenging','Formidable','Legendary','Heroic'];
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const diff=t=>DIFF[hash(t)%DIFF.length];
/* small portrait + name row (used in the toast) */
const sk=n=>`<div class="skr"><div class="pt" style="--c:${SK[n]}"><img src="${artOf(n)}" alt=""></div><div class="sk" style="color:${SK[n]}">${n} [${DIFF[hash(n)%3]}: Success]</div></div>`;
/* the big card: artwork on the left fading into the dark, name in the skill's colour, quote below. body must already be escaped. */
const vcard=(n,tag,body,extra='')=>`<div class="vcard${n==='VOLITION'?' vol':''}" style="--c:${SK[n]}"><img src="${artOf(n)}" alt=""><div class="vtxt"><div class="vname" style="font-size:${n.length>14?22:n.length>10?27:34}px">${n.replace('/',' / ')}</div><div class="vtag">[${tag}: Success]</div><div class="vq">${body}</div>${extra}</div></div>`;
