/* Music: drop in songs. The cover, title and lyrics are found for you, and you pick the lines that feel like yours.
   Track = {link,src (when added from a Spotify/YouTube link, no audio file),id,title,artist,album,art,lyrics,picks:[line text],note,u}. The audio lives in IndexedDB (key 'm'+id),
   a downloaded cover in 'mc'+id. Only the small text part is stored in X.music. */
let mEmb=null,mSort=ls.get('hp_musort','date'),mRec=null,mRecCh=[],mRecT0=0,mRecTick=null,mRecStream=null;
let mSel=null,mAudio=null,mPlaying=null,mObj={};
const MUS=()=>X.music;
const mFind=id=>MUS().find(t=>t.id==id);
/* ---- ID3 tags (title, artist, album, cover, embedded lyrics) ---- */
function id3dec(b,enc){try{return new TextDecoder(enc===1?'utf-16':enc===2?'utf-16be':enc===3?'utf-8':'iso-8859-1').decode(b).replace(/\0+$/,'')}catch(e){return ''}}
function id3end(b,i,enc){if(enc===1||enc===2){for(;i+1<b.length;i+=2)if(!b[i]&&!b[i+1])return i;return b.length}for(;i<b.length;i++)if(!b[i])return i;return b.length}
async function readTags(f){const o={};try{
  const h=new Uint8Array(await f.slice(0,10).arrayBuffer());if(String.fromCharCode(...h.slice(0,3))!=='ID3')return o;
  const v=h[3],sz=(h[6]<<21)|(h[7]<<14)|(h[8]<<7)|h[9],b=new Uint8Array(await f.slice(10,10+sz).arrayBuffer());let p=0;
  const idl=v===2?3:4,hl=v===2?6:10;
  while(p+hl<=b.length){const id=String.fromCharCode(...b.slice(p,p+idl));if(!/^[A-Z0-9]+$/.test(id))break;
    let fs=0;if(v===2)fs=(b[p+3]<<16)|(b[p+4]<<8)|b[p+5];else if(v===3)fs=((b[p+4]<<24)|(b[p+5]<<16)|(b[p+6]<<8)|b[p+7])>>>0;else fs=(b[p+4]<<21)|(b[p+5]<<14)|(b[p+6]<<7)|b[p+7];
    const d=b.slice(p+hl,p+hl+fs);p+=hl+fs;if(!d.length)continue;const enc=d[0];
    if(/^(TIT2|TT2)$/.test(id))o.title=id3dec(d.slice(1),enc);
    else if(/^(TPE1|TP1)$/.test(id))o.artist=id3dec(d.slice(1),enc).split('\0')[0];
    else if(/^(TALB|TAL)$/.test(id))o.album=id3dec(d.slice(1),enc);
    else if(/^(USLT|ULT)$/.test(id)){const e=id3end(d,4,enc),st=e+((enc===1||enc===2)?2:1);o.lyrics=id3dec(d.slice(st),enc)}
    else if(/^(APIC|PIC)$/.test(id)&&!o.cover){let i=1,mime='';if(v===2){mime='image/'+(id3dec(d.slice(1,4),0)||'jpeg').toLowerCase();i=4}else{const e=id3end(d,1,0);mime=id3dec(d.slice(1,e),0);i=e+1}
      i++;const e=id3end(d,i,enc);i=e+((enc===1||enc===2)?2:1);if(i<d.length)o.cover=new Blob([d.slice(i)],{type:/^image\//.test(mime)?mime:'image/jpeg'})}}
  }catch(e){}return o}
/* ---- names ---- */
function guessName(fn){let n=fn.replace(/\.[a-z0-9]{2,4}$/i,'').replace(/_/g,' ').replace(/^\s*\d{1,3}\s*[-.)]\s*/,'').replace(/\s*[\(\[](official|lyrics?|audio|video|hd|hq|remaster)[^\)\]]*[\)\]]/ig,'').trim();
  const m=n.split(/\s+-\s+/);return m.length>1?{artist:m[0].trim(),title:m.slice(1).join(' - ').trim()}:{title:n,artist:''}}
/* ---- lookups: cover from iTunes (the same official album art), lyrics from lrclib ---- */
function jsonp(u){return new Promise((ok,no)=>{const cb='_mj'+Date.now()+Math.floor(Math.random()*1e4),s=document.createElement('script');
  const cl=()=>{clearTimeout(t);delete window[cb];s.remove()},t=setTimeout(()=>{cl();no()},8000);window[cb]=d=>{cl();ok(d)};s.onerror=()=>{cl();no()};s.src=u+'&callback='+cb;document.head.appendChild(s)})}
const nrm=s=>(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/\(.*?\)|\[.*?\]/g,' ').replace(/\b(feat|ft)\b.*$/,' ').replace(/\s-\s.*(remaster|version|mix|edit|live|mono|stereo).*$/,' ').replace(/[^a-z0-9]+/g,' ').trim();
const sameT=(a,b)=>{a=nrm(a);b=nrm(b);return !!a&&!!b&&(a===b)};
const sameA=(a,b)=>{a=nrm(a);b=nrm(b);return !a||!b||a.includes(b)||b.includes(a)};
/* only an exact title match (and the same artist, if we know it) is accepted: we never guess another song */
async function findArt(title,artist){try{const d=await jsonp('https://itunes.apple.com/search?media=music&entity=song&limit=25&term='+encodeURIComponent((artist+' '+title).trim()));
  const r=(d.results||[]).find(x=>x.artworkUrl100&&sameT(x.trackName,title)&&sameA(x.artistName,artist));return r?{art:r.artworkUrl100.replace(/\/\d+x\d+bb/,'/600x600bb'),album:r.collectionName,artist:r.artistName,title:r.trackName}:null}catch(e){return null}}
async function findLyrics(title,artist){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
  const r=await fetch('https://lrclib.net/api/search?track_name='+encodeURIComponent(title)+(artist?'&artist_name='+encodeURIComponent(artist):''),{signal:c.signal});clearTimeout(t);
  const a=await r.json(),x=(a||[]).find(z=>z.plainLyrics&&sameT(z.trackName,title)&&sameA(z.artistName,artist));return x?x.plainLyrics:''}catch(e){return ''}}
async function fetchBlob(u){try{const r=await fetch(u);if(!r.ok)return null;return await r.blob()}catch(e){return null}}
/* ---- adding songs ---- */
const isAudio=f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(f.name);
async function addSongs(files){const fl=[...files].filter(isAudio);const msg=$('#muMsg');if(!fl.length){msg.textContent='That doesn’t look like an audio file.';return}
  for(const f of fl){msg.textContent='Reading “'+f.name+'”…';const id=Date.now()+Math.floor(Math.random()*1e3),tg=await readTags(f),g=guessName(f.name);
    const t={id,title:(tg.title||g.title||'Untitled').trim(),artist:(tg.artist||g.artist||'').trim(),album:tg.album||'',art:'',lyrics:tg.lyrics||'',picks:[],note:'',u:id};
    await putV('m'+id,f);if(tg.cover)await putV('mc'+id,tg.cover);
    MUS().unshift(t);saveX();renderMusic();
    msg.textContent='Looking for the cover and the lyrics of “'+t.title+'”…';
    const [a,ly]=await Promise.all([findArt(t.title,t.artist),t.lyrics?'':findLyrics(t.title,t.artist)]);
    if(a){if(!t.album)t.album=a.album||'';if(!t.artist)t.artist=a.artist||'';if(!tg.cover){t.art=a.art;const bl=await fetchBlob(a.art);if(bl){await putV('mc'+id,bl);t.artLocal=1}}}
    if(ly){t.lyrics=ly;t.pi=undefined}t.u=Date.now();saveX();renderMusic()}
  msg.textContent='';}
/* ---- adding a Spotify / YouTube link: title and cover from oEmbed, then the same lookups ---- */
const linkKind=u=>/(^|\.)(open\.spotify\.com|spotify\.link)\//i.test(u.replace(/^https?:\/\//i,''))||/spotify\.com/i.test(u)?'spotify':/(youtube\.com|youtu\.be|music\.youtube\.com)/i.test(u)?'youtube':'';
async function oembed(u,kind){const ep=[kind==='spotify'?'https://open.spotify.com/oembed?url=':'https://www.youtube.com/oembed?format=json&url=','https://noembed.com/embed?url='];
  for(const e of ep){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000),r=await fetch(e+encodeURIComponent(u),{signal:c.signal});clearTimeout(t);const d=await r.json();if(d&&d.title)return d}catch(x){}}return null}
async function addLink(){const msg=$('#muMsg'),inp=$('#muLink'),u=inp.value.trim();if(!u)return;const kind=linkKind(u);
  if(!/^https?:\/\//i.test(u)||!kind){msg.textContent='That doesn’t look like a Spotify or YouTube link.';return}
  msg.textContent='Reading the link…';const d=await oembed(u,kind),id=Date.now();
  let title='',artist='';
  if(d){if(kind==='youtube'){const g=guessName(d.title||'');title=g.title;artist=g.artist||(d.author_name||'').replace(/\s*-?\s*(topic|vevo|official)$/i,'').trim()}else title=(d.title||'').trim()}
  const t={id,title:title||'Untitled',artist,album:'',art:d&&d.thumbnail_url||'',lyrics:'',picks:[],note:'',link:u,src:kind,u:id};
  MUS().unshift(t);saveX();renderMusic();inp.value='';mSel=id;renderMusic();
  if(!d){msg.textContent='I couldn’t reach Spotify or YouTube from here. The preview inside Claude blocks outside requests; on your own website the title, cover and lyrics are found by themselves. For now, type the title and artist below and save.';const x=$('#muEdit');if(x)x.style.display=''}
  else{msg.textContent='Looking for the cover and the lyrics of “'+t.title+'”…';
    const [a,ly]=await Promise.all([findArt(t.title,t.artist),findLyrics(t.title,t.artist)]);
    /* the cover and title that the link itself gave stay; the lookup only fills what is still empty */
    if(t.art){const bl=await fetchBlob(t.art);if(bl)await putV('mc'+id,bl)}
    if(a){if(!t.artist)t.artist=a.artist||'';if(!t.album)t.album=a.album||'';if(!t.art){t.art=a.art;const bl=await fetchBlob(a.art);if(bl)await putV('mc'+id,bl)}}
    if(ly){t.lyrics=ly;t.pi=undefined}t.u=Date.now();saveX();renderMusic();msg.textContent=a||ly||t.art?'':'Nothing found for that link. Check the title and artist under Edit details.'}}
$('#muLinkGo').onclick=addLink;$('#muLink').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addLink()}};
/* ---- covers ---- */
async function coverUrl(t){if(mObj['c'+t.id])return mObj['c'+t.id];const b=await getV('mc'+t.id);if(b)return mObj['c'+t.id]=URL.createObjectURL(b);return t.art||''}
function paintCovers(){$$('#muGrid [data-cv],#muHead [data-cv],#muPicks [data-cv]').forEach(el=>{const t=mFind(el.dataset.cv);if(!t)return;coverUrl(t).then(u=>{if(u&&el.isConnected){el.style.backgroundImage=`url("${u}")`;el.classList.add('img')}})})}
/* ---- player ---- */
async function playTrack(id){const t=mFind(id);if(!t)return;
  if(t.link&&!(await getV('m'+id))){mEmb=mEmb==id?null:id;renderMusicDetail();return}
  if(mAudio){mAudio.pause();mAudio=null}
  if(mPlaying==id){mPlaying=null;renderMusic();return}
  const b=await getV('m'+id);if(!b){$('#muMsg').textContent='The audio file isn’t on this device. Add it again to play it here.';return}
  if(typeof bgm!=='undefined'&&bgm&&!bgm.paused){bgm.pause();ambOn=false;$('#mt').textContent='♪ Music off';$('#mt').classList.remove('on')}
  mObj['a'+id]=mObj['a'+id]||URL.createObjectURL(b);mAudio=new Audio(mObj['a'+id]);mAudio.volume=.6;mPlaying=id;
  mAudio.onended=()=>{mPlaying=null;mAudio=null;renderMusic()};mAudio.play().catch(()=>{});renderMusic()}
/* ---- rendering ---- */
const mLines=t=>(t.lyrics||'').replace(/\r/g,'').split('\n');
/* picked lines are remembered by their position in the lyrics (so a repeated line can be picked each time), and t.picks is always the text in lyric order */
function mPick(t){const L=mLines(t);if(!Array.isArray(t.pi)){t.pi=[];const used=new Set();(t.picks||[]).forEach(s=>{const i=L.findIndex((l,k)=>!used.has(k)&&l.trim()===s);if(i>=0){used.add(i);t.pi.push(i)}})}
  t.pi=[...new Set(t.pi)].filter(i=>i<L.length&&L[i].trim()).sort((a,b)=>a-b);t.picks=t.pi.map(i=>L[i].trim());return t.pi}
const mList=()=>[...MUS()].sort(mSort==='az'?(a,b)=>(a.title||'').localeCompare(b.title||'',undefined,{sensitivity:'base'})||b.id-a.id:(a,b)=>b.id-a.id);
function embedUrl(t){const u=t.link||'';let m;
  if(t.src==='spotify'){m=u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);return m?'https://open.spotify.com/embed/'+m[1]+'/'+m[2]:''}
  m=u.match(/[?&]v=([\w-]{6,})/)||u.match(/youtu\.be\/([\w-]{6,})/)||u.match(/(?:embed|shorts)\/([\w-]{6,})/);return m?'https://www.youtube.com/embed/'+m[1]:''}
function renderMusic(){if(!$('#muGrid'))return;const T=mList();
  $$('#muSort button').forEach(b=>b.classList.toggle('on',b.dataset.s===mSort));
  $('#muGrid').innerHTML=T.length?T.map(t=>`<button type="button" class="mt${t.id==mSel?' sel':''}${t.id==mPlaying?' playing':''}" data-id="${t.id}" title="${esc(t.title)}${t.artist?' · '+esc(t.artist):''}"><div class="mt-c" data-cv="${t.id}"><span>♪</span></div><div class="mt-l"><b>${esc(t.title)}</b><i>${esc(t.artist||'')}</i></div>${t.picks.length?'<u title="You picked lines from this song">“</u>':''}${(t.recs||[]).length?'<s title="You have recordings of this song">●</s>':''}</button>`).join(''):'<div class="mut mu-empty">No songs yet. Open “Add songs” above, drop some in or paste a link, and I’ll find their covers and lyrics.</div>';
  renderMusicPicksOnly();renderMusicDetail();paintCovers()}
function renderMusicDetail(){const t=mFind(mSel),box=$('#muHead');if(!t){box.innerHTML='';box.style.display='none';return}box.style.display='';
  const L=mLines(t),PI=mPick(t),eu=embedUrl(t),playing=t.id==mPlaying,linkOnly=t.link&&!t.id;
  box.innerHTML=`<div class="mu-top"><div class="mu-cov" data-cv="${t.id}"><span>♪</span></div><div class="mu-meta"><h2 style="margin:0">${esc(t.title)}</h2><div class="mut">${esc(t.artist||'Unknown artist')}${t.album?' · '+esc(t.album):''}</div>
  <div class="row"><button class="b" data-a="play">${playing?'■ Stop':(t.link&&eu&&mEmb==t.id)?'■ Hide player':'▶ Play'}</button>${t.link?`<a class="g sm mu-open" href="${esc(t.link)}" target="_blank" rel="noopener">↗ Open in ${t.src==='spotify'?'Spotify':'YouTube'}</a>`:''}<button class="g sm" data-a="edit">Edit details</button><button class="g sm" data-a="del">Remove</button></div></div></div>
  ${t.link&&eu&&mEmb==t.id?`<iframe class="mu-emb ${t.src}" src="${eu}" allow="autoplay; encrypted-media; clipboard-write" loading="lazy" title="Player"></iframe><div class="mut mu-help" style="margin-top:4px">If the player stays empty, use “Open in ${t.src==='spotify'?'Spotify':'YouTube'}”.</div>`:''}
  <div id="muEdit" style="display:none"><div class="ed-grid"><label>Title<input type="text" id="meT" value="${esc(t.title)}"></label><label>Artist<input type="text" id="meA" value="${esc(t.artist)}"></label></div>
  <div class="row"><button class="b sm" data-a="relook">Look up cover and lyrics again</button><button class="g sm" data-a="art">Use my own cover</button><input type="file" id="meF" accept="image/*" hidden><button class="g sm" data-a="save">Save</button></div></div>
  <div class="mu-mine" id="muMine"></div>
  <details class="mu-lyd"${t.picks.length?'':' open'}><summary>${t.lyrics?'All the lyrics · tap the lines that are yours':'Lyrics'}</summary>
  ${t.lyrics?`<div class="mu-ly" id="muLy">${L.map((l,i)=>l.trim()?`<div class="ln${PI.includes(i)?' on':''}" data-i="${i}">${esc(l)}</div>`:'<div class="gap"></div>').join('')}</div><div class="mu-edit-l"><button class="g sm" data-a="pastelyr">Replace the lyrics</button></div>`
  :`<p class="mut mu-help">No lyrics found. You can paste them here.</p><textarea id="muPaste" placeholder="Paste the lyrics" style="min-height:140px"></textarea><div class="row"><button class="b sm" data-a="paste">Use these lyrics</button></div>`}</details>
  <textarea id="muNote" placeholder="Why these lines? What do they mean to you? (optional)" style="min-height:60px;margin-top:10px">${esc(t.note||'')}</textarea>
  <div class="mu-recs"><h3>Your voice with this song</h3>
    <div class="row"><button class="b" data-a="rec" id="muRecB">● Record</button><span class="mu-rt" id="muRecT"></span>${!t.link?'<label class="ed-chk"><input type="checkbox" id="muSing"> Play the song while I sing (use headphones)</label>':''}</div>
    <div class="row"><button class="g sm" data-a="recfile">Add a recording from a file</button><input type="file" id="muRecF" accept="audio/*,.m4a,.mp3,.wav,.ogg,.webm" hidden></div>
    <div id="muRecList">${(t.recs||[]).length?[...t.recs].sort((a,b)=>b.d-a.d).map(r=>`<div class="mu-r"><div class="mut">${esc(fmt(r.d))} · ${mmss(r.dur||0)}</div><audio controls preload="none" data-r="${r.id}"></audio><button class="g sm" data-a="rdel" data-r="${r.id}">Delete</button></div>`).join(''):'<div class="mut">No recordings yet. Sing a little. Nobody hears it but you.</div>'}</div></div>`;
  renderMineBlock(t);paintCovers();paintRecs(t);if(mRec)recUi()}
function renderMineBlock(t){const m=$('#muMine');if(!m)return;m.innerHTML=t.picks.length?`<div class="mu-mh">Lines that are mine</div>`+t.picks.map(l=>`<p>${esc(l)}</p>`).join(''):''}
async function paintRecs(t){for(const a of $$('#muRecList audio[data-r]')){const b=await getV('r'+a.dataset.r);if(b&&a.isConnected){mObj['r'+a.dataset.r]=mObj['r'+a.dataset.r]||URL.createObjectURL(b);a.src=mObj['r'+a.dataset.r]}else if(a.isConnected){a.replaceWith(Object.assign(document.createElement('div'),{className:'mut',textContent:'This recording is on another device.'}))}}}
/* ---- voice recordings (microphone, or a file) ---- */
function recUi(){const b=$('#muRecB'),tt=$('#muRecT');if(!b)return;b.textContent=mRec?'■ Stop':'● Record';if(tt)tt.innerHTML=mRec?`<span class="dot"></span>${mmss((Date.now()-mRecT0)/1e3)}`:''}
async function addRec(t,blob,dur){const id=Date.now();await putV('r'+id,blob);(t.recs=t.recs||[]).push({id,d:id,dur:Math.round(dur||0)});t.u=Date.now();saveX();renderMusic()}
async function recToggle(t){const msg=$('#muMsg');
  if(mRec){mRec.stop();return}
  try{mRecStream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){msg.textContent='I can’t use the microphone here (the preview inside Claude blocks it, or you said no). On your own website it works. For now you can add a recording from a file.';return}
  msg.textContent='';mRecCh=[];const sing=$('#muSing')&&$('#muSing').checked;
  mRec=new MediaRecorder(mRecStream);mRec.ondataavailable=e=>e.data.size&&mRecCh.push(e.data);
  mRec.onstop=async()=>{clearInterval(mRecTick);mRecStream.getTracks().forEach(x=>x.stop());const blob=new Blob(mRecCh,{type:mRec.mimeType||'audio/webm'}),dur=(Date.now()-mRecT0)/1e3;mRec=null;if(mPlaying==t.id&&mAudio){mAudio.pause();mAudio=null;mPlaying=null}await addRec(t,blob,dur)};
  if(sing&&mPlaying!=t.id)await playTrack(t.id);
  mRecT0=Date.now();mRec.start();recUi();mRecTick=setInterval(()=>{if(Date.now()-mRecT0>=18e4&&mRec&&mRec.state==='recording')mRec.stop();else recUi()},500)}
/* ---- events ---- */
$('#muGrid').onclick=e=>{const b=e.target.closest('.mt');if(!b)return;mSel=mSel==b.dataset.id?null:+b.dataset.id;renderMusic();if(mSel)$('#muHead').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('#muHead').onclick=async e=>{const t=mFind(mSel);if(!t)return;const ln=e.target.closest('.ln');
  if(ln){const i=+ln.dataset.i,pi=mPick(t),k=pi.indexOf(i),y0=ln.getBoundingClientRect().top;if(k>=0)pi.splice(k,1);else pi.push(i);t.pi=pi;mPick(t);t.u=Date.now();ln.classList.toggle('on',k<0);saveX();
    renderMusicPartial();const d=ln.getBoundingClientRect().top-y0;if(Math.abs(d)>1)window.scrollBy(0,d);return}
  const a=e.target.dataset.a;if(!a)return;
  if(a==='play')return playTrack(t.id);
  if(a==='rec')return recToggle(t);
  if(a==='recfile')return $('#muRecF').click();
  if(a==='rdel'&&sure(e.target)){const r=e.target.dataset.r;await delV('r'+r);t.recs=(t.recs||[]).filter(x=>x.id!=r);t.u=Date.now();saveX();return renderMusicDetail()}
  if(a==='edit'){const x=$('#muEdit');x.style.display=x.style.display==='none'?'':'none';return}
  if(a==='del'&&sure(e.target)){if(mPlaying==t.id&&mAudio){mAudio.pause();mAudio=null;mPlaying=null}await delV('m'+t.id);await delV('mc'+t.id);tomb(t.id);X.music=MUS().filter(x=>x.id!==t.id);mSel=null;saveX();renderMusic();return}
  if(a==='save'){t.title=$('#meT').value.trim()||t.title;t.artist=$('#meA').value.trim();t.u=Date.now();saveX();return renderMusic()}
  if(a==='art')return $('#meF').click();
  if(a==='relook'){t.title=$('#meT').value.trim()||t.title;t.artist=$('#meA').value.trim();$('#muMsg').textContent='Looking…';const [r,ly]=await Promise.all([findArt(t.title,t.artist),findLyrics(t.title,t.artist)]);
    if(r){t.art=r.art;t.album=r.album||t.album;const bl=await fetchBlob(r.art);if(bl)await putV('mc'+t.id,bl);delete mObj['c'+t.id]}if(ly){t.lyrics=ly;t.pi=undefined}t.u=Date.now();saveX();$('#muMsg').textContent=r||ly?'':'Nothing found. Check the title and artist, or paste the lyrics.';return renderMusic()}
  if(a==='paste'){const v=$('#muPaste').value.trim();if(!v)return;t.lyrics=v;t.pi=[];t.picks=[];t.u=Date.now();saveX();return renderMusic()}
  if(a==='pastelyr'){t.lyrics='';t.picks=[];t.pi=[];t.u=Date.now();saveX();return renderMusic()}};
function renderMusicPartial(){const t=mFind(mSel);if(!t)return;renderMineBlock(t);renderMusicPicksOnly();
  const card=$(`#muGrid .mt[data-id="${t.id}"]`);if(card){const u=card.querySelector('u');if(t.picks.length&&!u)card.insertAdjacentHTML('beforeend','<u title="You picked lines from this song">“</u>');else if(!t.picks.length&&u)u.remove()}}
function renderMusicPicksOnly(){const all=MUS().filter(t=>t.picks.length);
  $('#muPicks').innerHTML=all.length?'<h2>Lines that are mine, from every song</h2>'+all.map(t=>`<figure class="mq"><div class="mq-c" data-cv="${t.id}"></div><blockquote>${t.picks.map(l=>`<p>${esc(l)}</p>`).join('')}${t.note?`<div class="mq-n">${esc(t.note)}</div>`:''}<figcaption>${esc(t.title)}${t.artist?' · '+esc(t.artist):''}</figcaption></blockquote></figure>`).join(''):'';paintCovers()}
$('#muHead').oninput=e=>{if(e.target.id==='muNote'){const t=mFind(mSel);if(t){t.note=e.target.value;t.u=Date.now();clearTimeout(window._mn);window._mn=setTimeout(()=>{saveX();renderMusicPicksOnly()},500)}}};
$('#muHead').onchange=async e=>{if(e.target.id==='meF'){const f=e.target.files[0],t=mFind(mSel);e.target.value='';if(!f||!t)return;await putV('mc'+t.id,f);delete mObj['c'+t.id];t.u=Date.now();saveX();renderMusic()}};
/* drop or pick */
const mdrop=$('#muDrop');mdrop.onclick=()=>$('#muF').click();mdrop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#muF').click()}};
$('#muF').onchange=e=>{addSongs(e.target.files);e.target.value=''};
['dragenter','dragover'].forEach(ev=>$('#music').addEventListener(ev,e=>{if([...(e.dataTransfer?.items||[])].some(i=>i.kind==='file')){e.preventDefault();mdrop.classList.add('over')}}));
['dragleave','drop'].forEach(ev=>$('#music').addEventListener(ev,e=>{mdrop.classList.remove('over');if(ev==='drop'&&e.dataTransfer?.files?.length){e.preventDefault();e.stopPropagation();addSongs(e.dataTransfer.files)}}));

$('#muHead').addEventListener('change',async e=>{if(e.target.id==='muRecF'){const f=e.target.files[0],t=mFind(mSel);e.target.value='';if(!f||!t)return;
  let d=0;try{const a=new Audio(URL.createObjectURL(f));await once(a,'loadedmetadata',3000);d=isFinite(a.duration)?a.duration:0}catch(x){}
  await addRec(t,f,d)}});
$('#muSort').onclick=e=>{const b=e.target.closest('button');if(!b)return;mSort=b.dataset.s;ls.set('hp_musort',mSort);renderMusic()};
