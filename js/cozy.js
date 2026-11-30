/* Cozy atmosphere: drifting embers, a lamp glow that follows the pointer, and an ember burst. */
function burst(x,y){for(let i=0;i<16;i++){const e=document.createElement('i');e.className='ember b';e.style.cssText=`left:${x}px;top:${y}px;width:4px;height:4px;--dx:${(Math.random()-.5)*160}px;--dy:${-40-Math.random()*140}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),1600)}}
(()=>{
  for(let i=0;i<18;i++){const e=document.createElement('i');e.className='ember';
    e.style.cssText=`--l:${Math.random()*100}vw;--s:${2+Math.random()*3}px;--d:${16+Math.random()*16}s;--dl:-${Math.random()*30}s;--dx:${(Math.random()-.5)*120}px`;document.body.appendChild(e)}
  const lamp=document.createElement('div');lamp.id='lamp';document.body.appendChild(lamp);let raf;
  addEventListener('pointermove',e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{lamp.style.setProperty('--x',e.clientX+'px');lamp.style.setProperty('--y',e.clientY+'px')})});
})();
