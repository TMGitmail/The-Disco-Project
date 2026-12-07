/* Welcome window for people who are not signed in (real website only; never shown inside the Claude artifact). */
function welcomeShow(){const w=$('#welcome');if(!w||!w.hidden)return;w.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>{const b=$('#wlGo');b&&b.focus()},60)}
function welcomeHide(keep){const w=$('#welcome');if(!w)return;w.hidden=true;document.body.style.overflow='';if(keep)try{sessionStorage.setItem('hp_welcome','1')}catch(e){}}
function welcomeMaybe(){let seen=false;try{seen=sessionStorage.getItem('hp_welcome')==='1'}catch(e){}if(!seen)welcomeShow()}
$('#wlGo').onclick=()=>{welcomeHide(true);go('journey');setTimeout(()=>{const c=$('#cloudCard');if(c){c.scrollIntoView({behavior:'smooth',block:'center'});const m=$('#cEmail');m&&m.focus({preventScroll:true})}},150)};
$('#wlLater').onclick=()=>welcomeHide(true);
$('#welcome').addEventListener('click',e=>{if(e.target.id==='welcome')welcomeHide(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#welcome')&&!$('#welcome').hidden)welcomeHide(true)});
