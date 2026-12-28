// Descifra en el navegador los archivos del portal. Sin la clave, el contenido no se puede leer.
const BASE=new URL('app/',self.location).pathname,TIPO={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',png:'image/png',py:'text/plain; charset=utf-8',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
let K=null,M=null;
const db=()=>new Promise((o,x)=>{const r=indexedDB.open('portal-hcq',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>o(r.result);r.onerror=()=>x(r.error)});
const llave=async()=>{if(K)return K;const d=await db();K=await new Promise((o,x)=>{const r=d.transaction('k').objectStore('k').get('clave');r.onsuccess=()=>o(r.result);r.onerror=()=>x(r.error)});d.close();return K};
const abrir=async(b,k)=>{const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));return new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('message',e=>{if(e.data==='nueva'){K=null;M=null}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||!u.pathname.startsWith(BASE))return;const p=decodeURIComponent(u.pathname.slice(BASE.length))||'index.html';if(p.startsWith('lib/'))return;e.respondWith(servir(p))});
async function servir(p){try{const k=await llave();if(!k)return Response.redirect(new URL('../',new URL('app/x',self.location)).href.replace(/app\/$/,''));
 if(p==='index.html')M=null;
 M||=JSON.parse(new TextDecoder().decode(await abrir(await (await fetch('enc/indice.bin',{cache:'no-cache'})).arrayBuffer(),k)));
 const f=M[p];if(!f)return new Response('No existe',{status:404});
 const r=await fetch('enc/'+f);if(!r.ok)return new Response('',{status:r.status});
 return new Response(await abrir(await r.arrayBuffer(),k),{headers:{'Content-Type':TIPO[p.split('.').pop()]||'application/octet-stream'}})}
 catch(x){return new Response('No se pudo abrir: '+x,{status:500})}}
