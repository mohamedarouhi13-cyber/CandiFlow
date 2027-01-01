
const cacheName='candiflow-0bdaabc4-22ab-4a44-a9ee-4ea8addb6913'
const paths=["/CandiFlow/icon-192.png","/CandiFlow/icon-512.png","/CandiFlow/index.html","/CandiFlow/manifest.webmanifest","/CandiFlow/mark.svg","/CandiFlow/assets/exceljs.min-Cy2rdNel.js","/CandiFlow/assets/index-D7YmT6Am.js","/CandiFlow/assets/index-FMRAqmSj.js","/CandiFlow/assets/index-VY3_6g5c.css","/CandiFlow/assets/pdf-DnloWjiT.js","/CandiFlow/assets/pdf.worker.min-Bl6Vc5Go.js","/CandiFlow/assets/pdf.worker.min-CIqJB0yW.mjs","/CandiFlow/assets/_commonjs-dynamic-modules-TDtrdbi3.js","/CandiFlow/ocr/core.wasm.js","/CandiFlow/ocr/eng.traineddata.gz","/CandiFlow/ocr/fra.traineddata.gz","/CandiFlow/ocr/worker.min.js"]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(paths))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('candiflow-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 const url=new URL(request.url)
 if(request.method!=='GET'||url.origin!==location.origin)return
 const key=url.pathname==='/CandiFlow/'?'/CandiFlow/index.html':url.pathname
 if(!paths.includes(key))return
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(key))||fetch(request)))
})
