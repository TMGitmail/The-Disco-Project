/* Video diary, part 2: pick any video, choose a 5–20 second moment of it and a cover, and keep it as that day's entry.
   Cropping uses ffmpeg.wasm (vendor/ffmpeg): a straight copy of that stretch, no re-recording, almost instant even for hour-long files.
   If ffmpeg isn't available (e.g. the single-file hosted page), it falls back to playing the part and recording it, which takes as long as the clip. */
let E=null,tv=null;
const okFile=f=>f&&(/^video\//.test(f.type)||/\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i.test(f.name||''));
const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+p2(s%60)};
const once=(el,ev,ms=4000)=>new Promise(ok=>{let d=0;const f=()=>{if(!d){d=1;el.removeEventListener(ev,f);ok()}};el.addEventListener(ev,f);setTimeout(f,ms)});
async function fixDur(v){if(v.duration===Infinity||isNaN(v.duration)){v.currentTime=1e101;await once(v,'timeupdate');v.currentTime=0;await once(v,'seeked',800)}}
function loadVid(v,url){return new Promise((ok,no)=>{v.preload='auto';v.playsInline=true;v.onloadedmetadata=()=>ok();v.onerror=()=>no(new Error('unreadable'));v.src=url})}
const MAXC=300; /* longest entry: 5 minutes per day */
const cvv=$('#cv'),thc=$('#edTh'),thx=thc.getContext('2d');
function openDiary(){const d=$('#newVid');d.open=true}
async function openEditor(blob,opt={}){
  closeEditor();E={blob,url:URL.createObjectURL(blob),start:0,len:12,dur:0,own:null,date:opt.date||ymd(new Date()),busy:false,abort:false};
  openDiary();$('#edit').style.display='block';$('#edMsg').textContent='Reading the video…';$('#edSave').disabled=true;$('#edProg').style.display='none';
  $('#edT').value='';$('#edN').value='';$('#edMute').checked=false;$('#edWhole').checked=false;$('#edD').value=E.date;$('#edD').max=ymd(new Date());$('#edOwn').textContent='Use my own image';
  $('#edit').scrollIntoView({behavior:'smooth',block:'start'});
  try{await loadVid(cvv,E.url);await fixDur(cvv)}catch(e){$('#edMsg').textContent='I couldn’t read this video. Your browser may not support its format. A .mp4 or .mov from a phone usually works.';return}
  E.dur=isFinite(cvv.duration)&&cvv.duration>0?cvv.duration:(opt.dur||0);
  if(!E.dur){$('#edMsg').textContent='I couldn’t work out how long this video is.';return}
  tv=document.createElement('video');tv.muted=true;try{await loadVid(tv,E.url);await fixDur(tv)}catch(e){tv=null}
  const min=Math.min(5,E.dur),max=Math.min(MAXC,E.dur);
  E.len=max;E.start=E.dur>E.len?Math.min(E.dur*.0,E.dur-E.len):0;
  const L=$('#edL');L.min=min;L.max=max;L.step=max>60?1:.5;L.value=E.len;L.disabled=max<=min;
  $('#edWholeL').style.display=E.dur<=MAXC&&blob.size<=400*1048576?'':'none';
  $('#edMsg').textContent=E.dur<5?'This video is shorter than 5 seconds, so you will keep all of it.':'';
  $('#edSave').disabled=false;upd(true)}
function closeEditor(){if(E){E.abort=true;try{URL.revokeObjectURL(E.url)}catch(e){}}E=null;tv=null;cvv.pause();cvv.removeAttribute('src');cvv.load();$('#edit').style.display='none'}
function upd(cover){if(!E)return;E.start=Math.max(0,Math.min(E.start,E.dur-Math.min(E.len,E.dur)));E.len=Math.min(E.len,E.dur-E.start);
  $('#edL').value=E.len;$('#edLv').textContent=E.len.toFixed(E.len%1?1:0)+' s';$('#edRange').textContent=mmss(E.start)+' – '+mmss(E.start+E.len)+' of '+mmss(E.dur);
  if(cover!==false)drawCover()}
let drawing=0;
async function drawCover(){if(!E||E.own)return;const my=++drawing,t=E.start+E.len*($('#edC').value/100);
  if(!tv){thx.fillStyle='#16121c';thx.fillRect(0,0,thc.width,thc.height);return}
  tv.currentTime=Math.min(t,Math.max(0,E.dur-.05));await once(tv,'seeked',1500);if(my!==drawing||!E)return;fitDraw(tv,tv.videoWidth,tv.videoHeight)}
function fitDraw(src,w,h){const W=thc.width,H=thc.height;thx.fillStyle='#000';thx.fillRect(0,0,W,H);if(!w||!h)return;const s=Math.max(W/w,H/h);thx.drawImage(src,(W-w*s)/2,(H-h*s)/2,w*s,h*s)}
$('#edSet').onclick=()=>{if(!E)return;E.start=cvv.currentTime;upd()};
$('#edM1').onclick=()=>{if(!E)return;E.start=Math.max(0,E.start-1);cvv.currentTime=E.start;upd()};
$('#edP1').onclick=()=>{if(!E)return;E.start=E.start+1;cvv.currentTime=E.start;upd()};
$('#edL').oninput=e=>{if(!E)return;E.len=+e.target.value;upd()};
$('#edC').oninput=()=>drawCover();
$('#edPlay').onclick=()=>{if(!E)return;const a=E.start,b=E.start+E.len;cvv.muted=$('#edMute').checked;cvv.currentTime=a;cvv.play();
  const stop=()=>{if(cvv.currentTime>=b-.05||cvv.ended){cvv.pause();cvv.removeEventListener('timeupdate',stop)}};cvv.addEventListener('timeupdate',stop)};
$('#edOwn').onclick=()=>{if(!E)return;if(E.own){E.own=null;$('#edOwn').textContent='Use my own image';drawCover()}else $('#edOwnF').click()};
$('#edOwnF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!E)return;
  try{const bm=await createImageBitmap(f);fitDraw(bm,bm.width,bm.height);E.own=true;$('#edOwn').textContent='Use a frame from the video instead'}catch(x){$('#edMsg').textContent='I couldn’t read that image.'}};
$('#edCancel').onclick=()=>{closeEditor();$('#upMsg').textContent=''};
const thumbBlob=()=>new Promise(ok=>thc.toBlob(ok,'image/jpeg',.82));
async function ffCut(onprog){
  const f=E.blob,nm=(f.name||'').toLowerCase(),ty=f.type||'';
  const webm=/webm/.test(ty)||/\.webm$/.test(nm),ext=webm?'webm':'mp4',mime=webm?'video/webm':'video/mp4';
  if(!window.FFmpegWASM)await loadScript('vendor/ffmpeg/ffmpeg.js');
  const ff=new FFmpegWASM.FFmpeg();ff.on('progress',({progress})=>{if(progress>=0&&progress<=1)onprog(progress)});
  await ff.load({coreURL:new URL('vendor/ffmpeg/ffmpeg-core.js',document.baseURI).href,wasmURL:new URL('vendor/ffmpeg/ffmpeg-core.wasm',document.baseURI).href});
  await ff.createDir('/in');await ff.mount('WORKERFS',{files:[new File([f],'in')]},'/in');
  const args=['-ss',String(E.start),'-i','/in/in','-t',String(E.len),'-c','copy','-map','0:v:0?','-map','0:a:0?',...($('#edMute').checked?['-an']:[]),'-avoid_negative_ts','make_zero','-movflags','+faststart','-y','/out.'+ext];
  const rc=await ff.exec(args);if(rc!==0)throw new Error('ffmpeg exit '+rc);
  const u8=await ff.readFile('/out.'+ext);try{ff.terminate()}catch(e){}
  if(!u8.byteLength)throw new Error('empty');return new Blob([u8],{type:mime})}
async function cutClip(onprog){
  const v=document.createElement('video');await loadVid(v,E.url);await fixDur(v);const a=E.start,len=E.len,mute=$('#edMute').checked;
  v.currentTime=a;await once(v,'seeked',2000);
  const W=Math.min(960,v.videoWidth||960)&~1,H=Math.round(W*(v.videoHeight||540)/(v.videoWidth||960))&~1,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const cs=c.captureStream(30);let ac=null;
  if(!mute){try{ac=new (window.AudioContext||window.webkitAudioContext)();const src=ac.createMediaElementSource(v),d=ac.createMediaStreamDestination();src.connect(d);d.stream.getAudioTracks().forEach(t=>cs.addTrack(t));await ac.resume()}catch(e){ac=null}}
  else v.muted=true;
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
  if(!mime)throw new Error('This browser can’t cut clips. Tick “Keep the whole video”, or try Chrome, Edge or Safari.');
  const r=new MediaRecorder(cs,{mimeType:mime,videoBitsPerSecond:1800000}),ch=[];r.ondataavailable=e=>e.data.size&&ch.push(e.data);
  const fin=new Promise(ok=>r.onstop=ok);r.start(300);
  try{await v.play()}catch(e){v.muted=true;await v.play()}
  await new Promise(ok=>{const iv=setInterval(()=>{x.drawImage(v,0,0,W,H);const p=Math.min(1,(v.currentTime-a)/len);onprog(p);
    if(E==null||E.abort||v.currentTime>=a+len||v.ended){clearInterval(iv);ok()}},33)});
  v.pause();r.state!=='inactive'&&r.stop();await fin;try{ac&&ac.close()}catch(e){}cs.getTracks().forEach(t=>t.stop());
  if(!E||E.abort)return null;
  return new Blob(ch,{type:mime.split(';')[0]})}
$('#edSave').onclick=async()=>{if(!E||E.busy)return;E.busy=true;const e0=E;$('#edSave').disabled=true;$('#edMsg').textContent='';
  const whole=$('#edWhole').checked||E.dur<5||(!$('#edMute').checked&&E.start<=.05&&E.len>=E.dur-.05);let clip=E.blob,dur=Math.round(E.dur);
  try{
    if(!whole){$('#edProg').style.display='block';const pg=p=>{$('#edBar').style.width=Math.round(p*100)+'%'};
      $('#edProgT').textContent='Cropping your moment…';
      try{clip=await ffCut(pg)}catch(x){console.warn('ffmpeg crop not used:',x);$('#edBar').style.width='0';
        $('#edProgT').textContent='Cutting your moment by playing it. Keep this tab open and visible for a few seconds…';clip=await cutClip(pg)}
      if(!clip)return;dur=Math.round(E.len)}
    const cover=await thumbBlob(),id=Date.now(),d=$('#edD').value||E.date,title=$('#edT').value.trim(),text=$('#edN').value.trim();
    await putV(id,clip);if(cover)await putV('th'+id,cover);
    ls.set('hp_eddl',$('#edDl').checked?1:0);if($('#edDl').checked)try{saveText(clip,'diary-'+d+(/mp4/.test(clip.type)?'.mp4':'.webm'))}catch(x){}
    S.vids.unshift({id,d,title,text,dur,clip:1});S.vids.sort((a,b)=>b.id-a.id);
    const found=typeof strongIn==='function'?strongIn(text).filter(s=>!S.own.some(o=>o.text===s)):[];
    found.forEach((s,i)=>S.own.unshift({id:id+i,text:s,src:'from your video diary'}));
    save();closeEditor();$('#upMsg').textContent='';pendingDate=null;$('#newVid').open=false;
    const dd=new Date(d+'T12:00');calY=dd.getFullYear();calM=dd.getMonth();renderCal();$('#calCard').scrollIntoView({behavior:'smooth'});
    found.length?say('LOGIC',`${found.length>1?found.length+' thoughts were':'One thought was'} placed in the Thought Cabinet.`):react()
  }catch(err){$('#edMsg').textContent=err&&err.message||'Something went wrong while cutting the clip.'}
  finally{e0.busy=false;if(E===e0){$('#edSave').disabled=false;$('#edProg').style.display='none';$('#edBar').style.width='0'}}};
/* getting a file in: click, phone camera, or drag and drop anywhere on the page */
function takeFile(f){if(!okFile(f)){$('#upMsg').textContent='That doesn’t look like a video file.';openDiary();return}
  typeof go==='function'&&go('diary');if(dmode!=='v')setMode('v');const lm=f.lastModified&&f.lastModified>9.5e11?new Date(f.lastModified):new Date();
  $('#upMsg').textContent='';openEditor(f,{date:pendingDate||ymd(lm>new Date()?new Date():lm)})}
const drop=$('#drop');drop.onclick=()=>$('#upF').click();drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#upF').click()}};
$('#capBtn').onclick=()=>$('#capF').click();
['#upF','#capF'].forEach(s=>$(s).onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)takeFile(f)});
let dc=0;addEventListener('dragenter',e=>{if(hasFiles(e)){dc++;drop.classList.add('over')}});
addEventListener('dragleave',e=>{if(hasFiles(e)&&--dc<=0){dc=0;drop.classList.remove('over')}});
addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault()});
addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dc=0;drop.classList.remove('over');const f=[...e.dataTransfer.files].find(okFile);f?takeFile(f):($('#upMsg').textContent='That doesn’t look like a video file.')});

$('#edDl').checked=ls.get('hp_eddl',0)==1;
