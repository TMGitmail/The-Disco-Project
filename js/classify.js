/* Which inner voice would say this? A keyword scorer over the 24 skills (English + Hungarian).
   A trailing "_" means "whole word"; otherwise the keyword matches as a word start (so Hungarian suffixes still match).
   Edit the lists freely; you can also override any single thought from the Thought Cabinet. */
const CUES={
'LOGIC':['realiz','realis','figured','makes sense','evidence','because','reason','truth','fact_','learned','i know','logic','obvious','understand','rájöttem','logikus','értelme','tény','megtanultam','tudom','igaz','világos','megértettem','miért'],
'ENCYCLOPEDIA':['history','historically','read_','book','knowledge','always been','people have','everyone goes','everybody','countless','millions','others have','wisdom','tanultam','könyv','történelem','tudás','mindenki','mások is','emberek'],
'RHETORIC':['say_','said','tell','speak','words','argue','explain','voice','out loud','conversation','mondom','mondani','beszél','szavak','szó','kimondom','elmondom','érv','magyaráz'],
'DRAMA':['pretend','act_','acting','mask','perform','fake','play a role','lied to myself','facade','façade','smile through','színlel','maszk','szerep','megjátsz','mosoly','mutatom'],
'CONCEPTUALIZATION':['story','chapter','meaning','create','creative','art_','metaphor','weave','turn this into','transform','become','new version','who i am','identity','történet','fejezet','jelentés','alkot','kreatív','átalakul','ki vagyok','új én'],
'VISUAL CALCULUS':['pattern','looking back','look back','piece','picture','hindsight','retrospect','trace','see how','connect the','add up','minta','visszatekint','visszanézve','összerak','összefügg','kép_','látom hogy'],
'VOLITION':['will_','i will','choose','chose','decide','decision','deserve','worth','enough','proud','allowed','keep going','get up','stay the course','commit','refuse','willpower','give up','akarat','döntök','döntés','választ','megérdemel','megérdeml','elég','büszke','tovább','felkelek','nem adom fel','megteszem','meg fogom'],
'INLAND EMPIRE':['dream','sense','intuition','hope','sky','universe','somewhere','something in','feels like','feel like','sign_','stars','future','magic','álom','álmod','remény','érzem','világ','csillag','jövő','valahol','valami'],
'EMPATHY':['miss','love','forgive','compassion','kind_','kindness','they felt','their pain','hurt','heart','care about','tender','gentle','hiányzik','szeret','megbocsát','megért','fáj','együttérz','szív','kedves','gyengéd'],
'AUTHORITY':['respect','boundar','standard','dignity','not allowed','no longer','won\'t accept','won\'t tolerate','deserve better','in charge','my life','control','határ','tisztelet','méltóság','nem engedem','nem fogadom el','többé nem','irányít','az én életem'],
'ESPRIT DE CORPS':['friend','family','together','support','not alone','people who','community','we_','us_','team','mom','dad','sister','brother','barát','család','együtt','támogat','nem vagyok egyedül','közösség','anya','apa','testvér'],
'SUGGESTION':['ask for help','reach out','ask_','let others','let people','call someone','invite','persuade','convince','segítséget','megkér','kérek','kérni','megkeres','felhív','meghív','meggyőz'],
'ENDURANCE':['stronger','strong','surviv','get through','got through','keep going','tired','rest_','sleep','one day at a time','endure','outlast','long road','road to','erősebb','erős','túlél','kibír','kitartás','fáradt','pihen','napról napra','hosszú út'],
'PAIN THRESHOLD':['pain','scar','wound','bear_','it hurts','hurts but','ache','bruise','heal_','healing','fájdalom','seb','heg','elbír','gyógyul','gyógyít'],
'PHYSICAL INSTRUMENT':['body','exercise','gym','run_','running','workout','health','eat_','eating','sweat','stretch','moving','testem','edz','mozgás','futás','egészség','étkez','eszem','mozog'],
'ELECTROCHEMISTRY':['crave','urge','drink','drunk','pleasure','treat_','indulge','tempt','impulse','enjoy','dance','party','sweet','coffee','vágy','kísért','élvez','ital','iszom','buli','tánc','nasi','kávé'],
'SHIVERS':['city','street','night','rain','the world','wind','outside','walk','dawn','sunrise','cold','város','utca','éjszaka','eső','szél','séta','hajnal','napkelte','hideg'],
'HALF LIGHT':['anger','angry','rage','hate','betray','afraid','scared','threat','furious','resent','revenge','dühös','harag','gyűlöl','árul','félek','félelem','fenyeget','bosszú'],
'HAND/EYE COORDINATION':['one thing','small step','little step','step by step','do something','make_','cook','craft','write','writing','clean','fix','build','tidy','lépés','apró','csinál','főz','ír_','írok','írás','rendet','javít','épít','takarít'],
'PERCEPTION':['notice','aware','awareness','watch','observe','attention','present','now_','észrevet','megfigyel','látom','figyel','tudatos','jelen','most_'],
'REACTION SPEED':['quick','sudden','in the moment','react','pause','before i','instant','immediately','catch myself','gyors','hirtelen','pillanat','reagál','mielőtt','azonnal','elkapom'],
'SAVOIR FAIRE':['graceful','grace','smooth','style','confident','cool_','walk away','move on','moving on','let go','letting go','leave','dignified','elegan','magabiztos','továbblép','tovább lép','elenged','méltósággal','elhagy','hátat fordít'],
'INTERFACING':['phone','delete','block','unfollow','mute','routine','system','habit','schedule','plan_','app_','screen','text_','telefon','töröl','blokkol','rutin','rendszer','szokás','napirend','terv','képernyő','üzenet'],
'COMPOSURE':['calm','breathe','breath','steady','collected','okay','ok_','fine_','keep it together','settle','peace','nyugodt','lélegz','higgadt','rendben','megnyugsz','béke','csend']};
const TIE=['VOLITION','EMPATHY','ENDURANCE','COMPOSURE','LOGIC','INLAND EMPIRE','SAVOIR FAIRE','PAIN THRESHOLD','HALF LIGHT','PERCEPTION'];
const FALLBACK=['VOLITION','EMPATHY','ENDURANCE','COMPOSURE','INLAND EMPIRE','LOGIC'];
const rxEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const CRX=Object.fromEntries(Object.entries(CUES).map(([n,l])=>[n,new RegExp('(?<![\\p{L}])(?:'+l.map(k=>k.endsWith('_')?rxEsc(k.slice(0,-1))+'(?![\\p{L}])':rxEsc(k)).join('|')+')','gu')]));
function classify(text){const t=String(text).toLowerCase().replace(/[’‘]/g,"'");let best=null,bs=0;
  for(const n of Object.keys(CRX)){const m=t.match(CRX[n]);const s=m?m.length:0;
    if(s>bs||(s===bs&&s>0&&TIE.indexOf(n)>-1&&(TIE.indexOf(best)<0||TIE.indexOf(n)<TIE.indexOf(best)))){best=n;bs=s}}
  return best||FALLBACK[hash(t)%FALLBACK.length]}
