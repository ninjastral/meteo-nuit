const C='meteo-v2',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./index.html'))});
self.addEventListener('periodicsync',e=>{if(e.tag==='nuit')e.waitUntil(check())});
async function check(){
 const m=await caches.open('meteo-cfg'),q=await m.match('cfg.json');if(!q)return;const g=await q.json();if(!g.notif)return;
 const j=await(await fetch('https://api.open-meteo.com/v1/forecast?latitude='+g.lat+'&longitude='+g.lon+'&hourly=temperature_2m,cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m,dew_point_2m,wind_speed_10m,is_day&timezone=auto&forecast_days=2')).json();
 const h=j.hourly,iso=new Date(Date.now()+j.utc_offset_seconds*1000).toISOString(),today=iso.slice(0,10),i=h.time.findIndex(t=>t.slice(0,13)===iso.slice(0,13));if(i<0)return;
 const l=await m.match('last');if(l&&await l.text()===today)return;
 const sc=k=>Math.max(0,Math.min(100,100-(.5*h.cloud_cover_low[k]+.3*h.cloud_cover_mid[k]+.2*h.cloud_cover_high[k])-Math.max(0,h.relative_humidity_2m[k]-70)*.6-Math.max(0,3-(h.temperature_2m[k]-h.dew_point_2m[k]))*6-Math.max(0,h.wind_speed_10m[k]-15)*.8));
 let b=null;for(let k=i;k<Math.min(i+10,h.time.length-2);k++){if(h.is_day[k]||h.is_day[k+1]||h.is_day[k+2])continue;const s=(sc(k)+sc(k+1)+sc(k+2))/3;if(!b||s>b.s)b={s:Math.round(s),w:h.time[k].slice(11,13)+'h – '+String((+h.time[k+2].slice(11,13)+1)%24).padStart(2,'0')+'h'}}
 if(b&&b.s>=75){await m.put('last',new Response(today));await self.registration.showNotification('Bonne nuit d’observation',{body:(g.n||'')+' : '+b.w+' · score '+b.s+' %',icon:'icon-192.png',badge:'icon-192.png',tag:'nuit'})}}
