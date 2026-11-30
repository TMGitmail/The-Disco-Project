/* Backup / restore of your journey as one JSON file (merges into what is already here, never wipes). */
$('#bkSave').onclick=()=>{const f='heartbreak-journey-'+today()+'.json';saveText(new Blob([JSON.stringify({app:'heartbreak-project',v:1,at:Date.now(),data:snap()})],{type:'application/json'}),f);$('#bkMsg').textContent='Saved as '+f+'. Keep it somewhere safe.'};
$('#bkLoad').onclick=()=>$('#bkF').click();
async function bkRestore(txt){const m=$('#bkMsg');
  try{const j=JSON.parse(txt.trim());if(j.app!=='heartbreak-project'||!j.data)throw 0;
    Object.entries(j.data).forEach(([n,v])=>pull(n,v));save();saveX();refreshAll();m.textContent='Restored. Everything in the file was added to what you already have.'}
  catch(err){m.textContent='That doesn’t look like a Heartbreak Project backup.'}}
$('#bkF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)bkRestore(await f.text())};
$('#bkPaste').onclick=()=>{if($('#bkP').value.trim())bkRestore($('#bkP').value).then(()=>{$('#bkP').value=''})};
/* copy &amp; paste route: works everywhere, including the claude.ai page where file downloads are blocked */
$('#bkShow').onclick=()=>{const t=$('#bkT');t.value=JSON.stringify({app:'heartbreak-project',v:1,at:Date.now(),data:snap()});t.style.display='';$('#bkTrow').style.display='';t.focus();t.select();$('#bkMsg').textContent='Copy all of this text, then paste it into “Restore from pasted text” on the other site.'};
$('#bkCopy').onclick=()=>{const t=$('#bkT');t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}try{navigator.clipboard&&navigator.clipboard.writeText(t.value).then(()=>{},()=>{});ok=true}catch(e){}$('#bkMsg').textContent=ok?'Copied.':'Select the text and copy it (Ctrl/Cmd+C).'};
