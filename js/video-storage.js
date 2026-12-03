/* IndexedDB storage for recorded video blobs (also music, covers and voice recordings).
   When you are signed in on the real website, every blob is also kept in your private cloud bucket (see cloud.js), and a blob this device
   does not have is fetched from there the first time it is needed. */
const mem={};
const idb=new Promise(r=>{try{const q=indexedDB.open('hp',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
async function putL(id,b){mem[id]=b;const d=await idb;if(d)try{d.transaction('v','readwrite').objectStore('v').put(b,id)}catch(e){}}
async function putV(id,b){await putL(id,b);if(typeof cloudPutMedia==='function')cloudPutMedia(id,b)}
async function getL(id){if(mem[id])return mem[id];const d=await idb;if(!d)return null;return new Promise(r=>{try{const q=d.transaction('v').objectStore('v').get(id);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)}catch(e){r(null)}})}
async function getV(id){const b=await getL(id);if(b)return b;if(typeof cloudGetMedia==='function'){const c=await cloudGetMedia(id);if(c){await putL(id,c);return c}}return null}
async function delV(id){delete mem[id];const d=await idb;if(d)try{d.transaction('v','readwrite').objectStore('v').delete(id)}catch(e){}if(typeof cloudDelMedia==='function')cloudDelMedia(id)}
async function keysV(){const d=await idb;if(!d)return[];return new Promise(r=>{try{const q=d.transaction('v').objectStore('v').getAllKeys();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])}catch(e){r([])}})}
