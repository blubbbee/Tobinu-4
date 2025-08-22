
const CACHE = "tobinu-pro-v1";
const FILES = ["/","/index.html","/admin.html","/dashboard.html","/login.html","/style.css","/app_pro.js","/admin_pro.js","/dashboard_pro.js","/menu-default.json","/manifest.json","/assets/logo-192.png","/assets/logo-512.png"];
self.addEventListener("install", e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))); self.skipWaiting();});
self.addEventListener("activate", e=> e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e=>{ e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request).then(resp=> { if(e.request.destination==='image'){ caches.open(CACHE).then(c=> c.put(e.request, resp.clone())); } return resp; }).catch(()=> caches.match('/index.html')) )); });
