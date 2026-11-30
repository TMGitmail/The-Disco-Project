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
    cui('☁ Synced '+cTime())}
  catch(e){cui('☁ Sync paused: '+((e&&e.message)||'offline')+' (it will retry)')}
  finally{cBusy=false}}
function cloudSoon(){if(!cuser)return;clearTimeout(cTimer);cTimer=setTimeout(()=>cBusy?cloudSoon():cloudSync(),2000)}
async function cloudInit(){
  if(!CLOUD.url||!/^https?:$/.test(location.protocol)||window.top!==window)return renderCloud();
  try{await loadScript('vendor/supabase.js');SB=supabase.createClient(CLOUD.url,CLOUD.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){SB=null;return renderCloud()}
  SB.auth.onAuthStateChange((ev,s)=>{const was=cuser;cuser=(s&&s.user)||null;renderCloud();if(cuser&&!was)cloudSync()});
  const {data}=await SB.auth.getSession();cuser=(data.session&&data.session.user)||null;renderCloud();if(cuser){cKeep();cloudSync()}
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
cloudInit();
