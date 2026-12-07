/* Sync across your devices (phone, laptop). Sign in with your e-mail; your text (not videos) is merged and kept in your own private row
   of the Supabase table `journey`. Works only on the real website; hidden elsewhere. Same merge rules as the artifact sync (pull() in sync.js). */
let SB=null,cuser=null,cTimer=null,cBusy=false,cLast='',cMail='';
const cui=m=>{const e=$('#cloudMsg');if(e)e.textContent=m};
const cTime=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
function renderCloud(){const c=$('#cloudCard');if(!c)return;if(!SB){c.style.display='none';return}c.style.display='';
  $('#cloudOut').style.display=cuser?'none':'';$('#cloudIn').style.display=cuser?'':'none';
  if(cuser)$('#cloudWho').textContent='Signed in as '+cuser.email}
async function cloudSync(){if(!cuser||cBusy)return;cBusy=true;cui('☁ Syncing…');
  try{const {data,error}=await SB.from('journey').select('data').eq('user_id',cuser.id).maybeSingle();if(error)throw error;
    if(data&&data.data)Object.entries(data.data).forEach(([n,v])=>pull(n,v));
    const k=snap(),h=JSON.stringify(k);
    if(h!==cLast){const {error:e2}=await SB.from('journey').upsert({user_id:cuser.id,data:k,updated_at:new Date().toISOString()});if(e2)throw e2;cLast=h}
    cui('☁ Synced '+cTime());cloudMediaSync()}
  catch(e){cui('☁ Sync paused: '+((e&&e.message)||'offline')+' (it will retry)')}
  finally{cBusy=false}}
function cloudSoon(){if(!cuser)return;clearTimeout(cTimer);cTimer=setTimeout(()=>cBusy?cloudSoon():cloudSync(),2000)}
async function cloudInit(){
  if(!CLOUD.url||!/^https?:$/.test(location.protocol)||window.top!==window)return renderCloud();
  try{await loadScript('vendor/supabase.js');SB=supabase.createClient(CLOUD.url,CLOUD.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){SB=null;return renderCloud()}
  SB.auth.onAuthStateChange((ev,s)=>{const was=cuser;cuser=(s&&s.user)||null;renderCloud();if(cuser&&typeof welcomeHide==='function')welcomeHide();if(cuser&&!was){cloudSync();setTimeout(()=>{typeof refreshAll==='function'&&refreshAll()},4000)}});
  const {data}=await SB.auth.getSession();cuser=(data.session&&data.session.user)||null;renderCloud();if(cuser){cKeep();cloudSync()}else if(typeof welcomeMaybe==='function')welcomeMaybe()
  addEventListener('online',cloudSoon);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudSoon()});setInterval(()=>{if(!document.hidden)cloudSync()},90000)}
const cCreds=()=>{const m=$('#cEmail').value.trim(),p=$('#cPass').value;if(!/.+@.+\..+/.test(m)){cui('Type your e-mail address first.');return null}return{email:m,password:p}};
$('#cIn').onclick=async()=>{const k=cCreds();if(!k)return;if(!k.password){cui('Type your password.');return}cui('Signing in…');
  const {error}=await SB.auth.signInWithPassword(k);if(error)cui(/invalid/i.test(error.message)?'That e-mail or password doesn’t match. (New here? Use “Create account”.)':'Couldn’t sign in: '+error.message);else{$('#cPass').value='';cKeep()}};
$('#cNew').onclick=async()=>{const k=cCreds();if(!k)return;if(k.password.length<8){cui('Choose a password with at least 8 characters.');return}cui('Creating your account…');
  const {data,error}=await SB.auth.signUp(k);if(error){cui('Couldn’t create the account: '+error.message);return}
  if(data.session){$('#cPass').value='';cKeep()}else cui('Almost there: open the e-mail we just sent and confirm, then come back and press Sign in.')};
$('#cSend').onclick=async()=>{const k=cCreds();if(!k)return;cui('Sending…');const {error}=await SB.auth.signInWithOtp({email:k.email,options:{emailRedirectTo:location.origin+location.pathname}});
  cui(error?'Couldn’t send: '+error.message:'Sent. Open the e-mail on this device and tap the link. (Use this if you forgot your password.)')};
/* ask the browser not to clear this site's data, so you stay signed in */
function cKeep(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
$('#cSetPass').onclick=async()=>{const p=$('#cNewPass').value;if(p.length<8){cui('Choose a password with at least 8 characters.');return}
  const {error}=await SB.auth.updateUser({password:p});if(error)cui('Couldn’t save the password: '+error.message);else{$('#cNewPass').value='';cui('Password saved. Now you can sign in on your phone with your e-mail and this password.')}};
$('#cNow').onclick=()=>cloudSync();
$('#cOut').onclick=async()=>{await SB.auth.signOut();cuser=null;cLast='';renderCloud();cui('Signed out. Your journey stays on this device.')};
/* ---- videos, music and recordings: kept in the private Supabase Storage bucket "media" (folder = your user id) ---- */
const cKey=k=>/^(th|r|p)\d/.test(String(k)); /* to the cloud go the cover pictures of video entries (th<id>) and your voice recordings (r<id>); the videos and music files stay on the device */
const cMediaOn=()=>ls.get('hp_cmedia',1)!==0&&ls.get('hp_cmedia',1)!==false;
const cMediaMsg=m=>{const e=$('#cMediaMsg');if(e)e.textContent=m};
function cMediaErr(e){const m=(e&&(e.message||e.error))||String(e);cMediaMsg(/bucket/i.test(m)&&/not found/i.test(m)?'The cloud bucket “media” does not exist yet. Create it once in Supabase (see supabase-media.sql in the project).':'Cloud copy paused: '+m)}
const cBig=new Map(); /* files the cloud refused for size: key -> bytes (not retried this session) */
const cIsBig=e=>{const m=(e&&(e.message||e.error))||String(e);return /exceed|too large|payload|maximum allowed size|413/i.test(m)||(e&&(e.statusCode==413||e.status==413))};
async function cloudPutMedia(k,b){if(!SB||!cuser||!cMediaOn()||!b||!cKey(k))return false;if(cBig.has(String(k)))return 'big';try{const {error}=await SB.storage.from('media').upload(cuser.id+'/'+k,b,{upsert:true,contentType:b.type||'application/octet-stream'});if(error)throw error;return true}catch(e){if(cIsBig(e)){cBig.set(String(k),b.size||0);return 'big'}cMediaErr(e);return false}}
async function cloudGetMedia(k){if(!SB||!cuser||!cMediaOn()||!cKey(k))return null;try{const {data,error}=await SB.storage.from('media').download(cuser.id+'/'+k);if(error||!data)return null;return data}catch(e){return null}}
async function cloudDelMedia(k){if(!SB||!cuser||!cKey(k))return;try{await SB.storage.from('media').remove([cuser.id+'/'+k])}catch(e){}}
let cMBusy=false;
async function cloudMediaSync(){if(!SB||!cuser||!cMediaOn()||cMBusy)return;cMBusy=true;
  try{const have=new Set();let off=0;for(;;){const {data,error}=await SB.storage.from('media').list(cuser.id,{limit:1000,offset:off});if(error)throw error;(data||[]).forEach(x=>have.add(x.name));if(!data||data.length<1000)break;off+=1000}
    const todo=[];for(const k of await keysV()){if(!cKey(k))continue;if(have.has(String(k))||cBig.has(String(k)))continue;const b=await getL(k);if(b)todo.push([String(k),b])}
    todo.sort((x,y)=>x[1].size-y[1].size); /* small files first, so one huge video never blocks the rest */
    let n=0,done=0,ok=true;
    for(const [k,b] of todo){cMediaMsg('☁ Copying to the cloud… '+(++n)+' of '+todo.length);const r=await cloudPutMedia(k,b);if(r===true)done++;else if(r===false){ok=false;break}}
    if(ok){const big=[...cBig.values()],mb=x=>Math.round(x/1048576)+' MB';
      cMediaMsg((done?'☁ '+done+' file'+(done>1?'s':'')+' copied to the cloud. ':todo.length?'':'☁ Everything that fits is in the cloud. ')+(big.length?big.length+' file'+(big.length>1?'s are':' is')+' too big for your Supabase upload limit ('+big.map(mb).join(', ')+') and stay'+(big.length>1?'':'s')+' on this device only. Raise the limit in Supabase → Storage → Settings, or trim the clip to 50 MB or less.':''))}}
  catch(e){cMediaErr(e)}finally{cMBusy=false}}
cloudInit();

$('#cMedia').checked=cMediaOn();$('#cMedia').onchange=e=>{ls.set('hp_cmedia',e.target.checked?1:0);if(e.target.checked)cloudMediaSync();else cMediaMsg('Covers and recordings stay on this device only.')};
