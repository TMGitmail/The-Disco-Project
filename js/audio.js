/* Background sound: the background music (Instrument of Surrender). */
let bgm,ambOn=false;
const BGM_SRC='audio/Instrument_of_Surrender.mp3';
function startAmb(){bgm=bgm||Object.assign(new Audio((window.QA&&QA[BGM_SRC])||BGM_SRC),{loop:true,volume:.3});bgm.play().catch(()=>{ambOn=false;$('#mt').textContent='♪ Music off';$('#mt').classList.remove('on')})}
$('#mt').onclick=e=>{ambOn=!ambOn;if(ambOn)startAmb();else bgm&&bgm.pause();e.target.textContent=ambOn?'♪ Music on':'♪ Music off';e.target.classList.toggle('on',ambOn)};
