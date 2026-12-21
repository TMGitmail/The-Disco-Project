/* Page backdrop: every section has its own painting, softly faded into the page; the hard-moment screen has one too. */
const BG={home:['home','50%'],diary:['diary','40%'],light:['cabinet','50%'],rest:['rest','55%'],letters:['letters','80%'],journey:['journey','60%'],before:['city','42%'],flags:['city','42%'],me:['letters','60%'],games:['city','50%']};
const bgEl=document.createElement('div');bgEl.id='bgart';document.body.prepend(bgEl);let bgCur=null;
function setBackdrop(t){const b=BG[t];if(!b||bgCur===t)return;bgCur=t;
  const l=document.createElement('div');l.className='bgl'+(t==='light'?' strong':'');
  l.style.backgroundImage=`url("${imgsrc('img/'+b[0]+'.jpg')}")`;l.style.backgroundPosition='center '+b[1];
  bgEl.appendChild(l);requestAnimationFrame(()=>requestAnimationFrame(()=>l.classList.add('on')));
  [...bgEl.children].slice(0,-1).forEach(o=>{o.classList.remove('on');setTimeout(()=>o.remove(),1500)})}
setBackdrop('home');
$('#sos').style.background=`linear-gradient(rgba(11,10,16,.72),rgba(11,10,16,.9)),url("${imgsrc('img/sos.jpg')}") center top/cover`;
