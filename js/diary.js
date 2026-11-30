/* Video diary, part 1: the webcam recorder. A finished recording goes to the clip editor (js/clip.js). */
let stream,rec,chunks=[],tick,t0,pendingDate=null;
function camError(e){const n=e&&e.name;
  $('#camMsg').textContent=!navigator.mediaDevices?'This page can’t use the camera here. It needs https or localhost, and a page embedded inside another app can have the camera switched off. Use the phone-camera button below, or open the page in its own browser tab.'
   :n==='NotAllowedError'||n==='SecurityError'?'The camera or microphone is blocked. Allow it from the lock icon in the address bar. If this page is embedded inside another app, that app may block the camera, so open the page in its own tab, or use the button below.'
   :n==='NotFoundError'||n==='OverconstrainedError'?'I can’t find a camera or microphone on this device. You can still use the button below, or just write.'
   :n==='NotReadableError'?'The camera or microphone is being used by another app. Close that app and try again.'
   :'I couldn’t start the camera ('+(n||'unknown error')+'). You can use the button below instead, or just write.'}
async function cam(){try{if(!navigator.mediaDevices||!window.MediaRecorder)throw Object.assign(new Error('unsupported'),{name:!navigator.mediaDevices?'':'NotSupportedError'});
  stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});$('#pv').style.display='block';$('#pv').srcObject=stream;$('#pv').play();$('#rec').disabled=false;$('#cam').style.display='none';$('#camMsg').textContent=''}
  catch(e){camError(e)}}
function stopCam(){if(rec&&rec.state==='recording')return;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const p=$('#pv');p.srcObject=null;p.style.display='none';$('#cam').style.display='';$('#rec').disabled=true}
$('#cam').onclick=cam;
$('#rec').onclick=()=>{
  if(rec&&rec.state==='recording'){rec.stop();clearInterval(tick);$('#rec').textContent='● Start recording';$('#timer').textContent='';return}
  chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{const blob=new Blob(chunks,{type:rec.mimeType||'video/webm'}),dur=Math.round((Date.now()-t0)/1e3);stopCam();openEditor(blob,{dur,date:pendingDate||ymd(new Date())})};
  rec.start();t0=Date.now();$('#rec').textContent='■ Stop';
  tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1e3);if(s>=300&&rec.state==='recording'){$('#rec').click();return}$('#timer').innerHTML=`<span class="dot"></span>${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},500)};
