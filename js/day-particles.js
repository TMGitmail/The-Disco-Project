/* Soft golden motes drifting up around "Day X of healing". Pauses when hidden; a still glow if reduced motion is on. */
(()=>{const c=$('#dayfx'),x=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;let W,H,P=[],raf,dpr=Math.min(2,devicePixelRatio||1);
const size=()=>{const r=c.getBoundingClientRect();W=r.width;H=r.height;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};
const mk=(init)=>({x:Math.random()*W,y:init?Math.random()*H:H+6,r:.5+Math.random()*.9,v:.15+Math.random()*.45,dx:(Math.random()-.5)*.25,ph:Math.random()*6.28,life:0,max:180+Math.random()*220,spark:Math.random()<.18});
function start(){size();if(!P.length)for(let i=0;i<46;i++)P.push(mk(true));cancelAnimationFrame(raf);if(!reduce)loop()}
function loop(){x.clearRect(0,0,W,H);
  for(const p of P){p.life++;p.y-=p.v;p.x+=p.dx+Math.sin(p.ph+p.life*.02)*.18;
    const f=Math.min(1,p.life/40,(p.max-p.life)/60);if(p.life>p.max||p.y<-6){Object.assign(p,mk(false));continue}
    const a=Math.max(0,f)*(.35+.4*Math.sin(p.ph+p.life*.06)**2);
    const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);g.addColorStop(0,`rgba(255,244,205,${a})`);g.addColorStop(.4,`rgba(255,210,110,${a*.45})`);g.addColorStop(1,'rgba(255,200,90,0)');
    x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r*3,0,6.28);x.fill();
    if(p.spark){x.strokeStyle=`rgba(255,246,215,${a*.8})`;x.lineWidth=.6;x.beginPath();x.moveTo(p.x-p.r*2.5,p.y);x.lineTo(p.x+p.r*2.5,p.y);x.moveTo(p.x,p.y-p.r*2.5);x.lineTo(p.x,p.y+p.r*2.5);x.stroke()}}
  raf=requestAnimationFrame(loop)}
addEventListener('resize',start);document.addEventListener('visibilitychange',()=>document.hidden?cancelAnimationFrame(raf):start());start();
if(reduce){/* single still frame */P.forEach(p=>{p.life=60});}})();
