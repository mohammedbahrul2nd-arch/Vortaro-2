/* Vortaro service worker — offline + pengingat latar belakang */
const VERSION='8.12.83',CACHE='vortaro-'+VERSION;
importScripts('js/vr-core.js');
const SHELL=['./','index.html','css/app.css','css/ui.css','js/data.js','js/dedup-n3.js','js/dedup-lv.js','js/dedup-pv.js','js/dedup-pv2.js','js/dedup-pv3.js','js/data-fr.js','js/data-es.js','js/ai-class.js','js/prompt/ai-kelas-guru.js','js/prompt/ai-kelas-bahan.js','js/prompt/ai-kelas-format.js','js/pustaka.js','js/gram.js','js/ja-beda.js','js/ja-beda2.js','js/vclue.js','js/vr-core.js','js/reminder.js','js/speech.js','js/games.js','js/gamedata-a.js','js/games2.js','js/games3.js','js/gamedata-b.js','js/gamedata-gcl.js','js/gsk-ja-N3.js','js/gsb-all.js','js/ai-cloze.js','js/prompt/ai-cloze.js','js/ai-gameq.js','js/prompt/ai-soal-game.js','js/campur.js','js/daftar.js','js/statx.js','js/srsx.js','js/teks.js','js/kosabaru.js','js/prompt/kosakata-baru.js','js/adapt.js','js/prompt/adapt-konversi.js','js/prompt/adapt-naik-turun.js','js/prompt/adapt-perbaikan.js','js/vr-store.js','js/ui.js','js/back.js','js/nav2.js','js/app.js','manifest.webmanifest','icons/icon.svg','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vortaro-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* stale-while-revalidate: cepat & offline, lalu diperbarui diam-diam */
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),key=new Request(u.origin+u.pathname),hit=await c.match(key);
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return(await net)||new Response('Offline',{status:503});
 })());
});
const show=m=>{try{self.navigator.setAppBadge&&m.n>0&&self.navigator.setAppBadge(m.n)}catch(e){}return self.registration.showNotification(m.title,{body:m.body,icon:'icons/icon-192.png',tag:'vortaro-reminder',data:{url:'./?tab=fc'},actions:[{action:'study',title:'Mulai belajar'},{action:'later',title:'Nanti'}]})};
self.addEventListener('periodicsync',e=>{if(e.tag==='vortaro-reminder')e.waitUntil(VR.check(show))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('notificationclick',e=>{
 e.notification.close();if(e.action==='later')return;
 e.waitUntil((async()=>{
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cs){if('focus'in c){await c.focus();c.postMessage({go:'fc'});return}}
  await self.clients.openWindow(new URL((e.notification.data&&e.notification.data.url)||'./?tab=fc',self.registration.scope).href);
 })());
});
