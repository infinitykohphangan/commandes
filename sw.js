self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{});
self.addEventListener("push",e=>{
  let d={title:"Infinity Orders",body:""};
  try{d=Object.assign(d,e.data.json())}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title,{body:d.body,tag:d.tag||"inf",renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300],icon:"icon-192.png",badge:"icon-192.png"}));
});
// An old copy left open for days never answers: reload it instead of just bringing it to the front.
const ask=c=>new Promise(res=>{const ch=new MessageChannel(),t=setTimeout(()=>res(false),900);
  ch.port1.onmessage=()=>{clearTimeout(t);res(true)};
  try{c.postMessage({type:"inf-open"},[ch.port2])}catch(x){clearTimeout(t);res(false)}});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const l=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const ok=await Promise.all(l.map(ask)),i=ok.indexOf(true);
    if(i>=0)return l[i].focus();
    const url="./?n="+Date.now()+"#waiter";
    for(const c of l){try{const n=await c.navigate(url);if(n)return n.focus()}catch(x){}}
    return self.clients.openWindow(url);
  })());
});
