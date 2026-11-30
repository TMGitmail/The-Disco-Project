/* Home section: greeting, day counter and the featured thought. */
function renderHome(){
  const h=new Date().getHours();$('#hello').textContent=h<5?'Still up? I’m here.':h<12?'Sunrise, parabellum.':h<18?'Good afternoon. Be kind to yourself.':'Good evening. You made it through today.';
  if(S.start){const d=Math.max(0,Math.floor((Date.now()-S.start)/864e5));$('#day').textContent=d===0?'Day one. Just breathe.':`Day ${d} of healing`;
    $('#dayset').innerHTML='<button class="g" id="chg">change date</button>';$('#chg').onclick=askDate}
  else{$('#day').textContent='When did it begin?';askDate()}
  typeof renderHomeBefore==='function'&&renderHomeBefore();
  const p=pick();$('#homeVc').innerHTML=vcard(p.sk,diff(p.text),esc(p.text),`<div class="vdate">${esc(p.src)}</div>`);
}
function askDate(){$('#dayset').innerHTML='<input type="date" id="dd" style="width:auto"><button class="b" id="ds">Save</button>';
  $('#ds').onclick=()=>{const v=$('#dd').value;if(v){S.start=new Date(v+'T00:00').getTime();ls.set('hp_startT',Date.now());save();renderHome()}}}
$('#another').onclick=renderHome;
