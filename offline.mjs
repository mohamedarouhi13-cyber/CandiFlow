import { readdirSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
const assets = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map(
    (f) =>
      f.parentPath.replaceAll('\\', '/').replace(/^dist/, '') + '/' + f.name,
  )
writeFileSync(
  'dist/sw.js',
  `
const cacheName='candiflow-${randomUUID()}'
const paths=${JSON.stringify(assets)}
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(paths))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('candiflow-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 const url=new URL(request.url)
 if(request.method!=='GET'||url.origin!==location.origin)return
 const key=url.pathname==='/'?'/index.html':url.pathname
 if(!paths.includes(key))return
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(key))||fetch(request)))
})
`,
)
