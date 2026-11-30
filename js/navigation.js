/* Tab switching between sections. */
function go(t){$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('section').forEach(s=>s.classList.toggle('on',s.id===t));
  if(t!=='diary')stopCam();if(t==='home')renderHome();if(t==='light'){renderLight();renderHome()}if(t==='rest')renderRest();if(t==='letters')renderLetters();if(t==='journey')renderJourney();if(t==='music')renderMusic();if(t==='before')renderBefore();setBackdrop(t);window.scrollTo(0,0);const nb=$('#nav button.on');nb&&nb.scrollIntoView&&nb.scrollIntoView({inline:'center',block:'nearest'})}
$('#nav').onclick=e=>{if(e.target.dataset.t)go(e.target.dataset.t)};
