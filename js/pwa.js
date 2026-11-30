/* Real-website extras: full-screen button, "Install app" button and the offline service worker. Silent where unsupported (e.g. the single-file build). */
(()=>{const framed=window.top!==window;if(framed)return;const fs=$('#fs'),inst=$('#inst'),de=document.documentElement,isFs=()=>document.fullscreenElement||document.webkitFullscreenElement,standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone;
  if(!standalone&&(de.requestFullscreen||de.webkitRequestFullscreen)&&!/iPhone|iPad/.test(navigator.userAgent)){fs.hidden=false;
    fs.onclick=()=>{try{isFs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(de.requestFullscreen||de.webkitRequestFullscreen).call(de)}catch(e){}};
    document.addEventListener('fullscreenchange',()=>fs.textContent=isFs()?'⛶ Exit full screen':'⛶ Full screen')}
  let dp=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(!standalone)inst.hidden=false});
  inst.onclick=async()=>{if(!dp)return;dp.prompt();await dp.userChoice.catch(()=>{});dp=null;inst.hidden=true};
  addEventListener('appinstalled',()=>inst.hidden=true);
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!document.baseURI.startsWith('blob:'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
