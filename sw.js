self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{});
self.addEventListener("push",e=>{
  let d={title:"Infinity Orders",body:""};
  try{d=Object.assign(d,e.data.json())}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title,{body:d.body,tag:d.tag||"inf",renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300],icon:"icon-192.png",badge:"icon-192.png"}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c)return c.focus()}return self.clients.openWindow("./#waiter")}));
});
