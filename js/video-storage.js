/* IndexedDB storage for recorded video blobs. */
const mem={};
const idb=new Promise(r=>{try{const q=indexedDB.open('hp',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
async function putV(id,b){mem[id]=b;const d=await idb;if(d)try{d.transaction('v','readwrite').objectStore('v').put(b,id)}catch(e){}}
async function getV(id){if(mem[id])return mem[id];const d=await idb;if(!d)return null;return new Promise(r=>{try{const q=d.transaction('v').objectStore('v').get(id);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)}catch(e){r(null)}})}
async function delV(id){delete mem[id];const d=await idb;if(d)try{d.transaction('v','readwrite').objectStore('v').delete(id)}catch(e){}}
