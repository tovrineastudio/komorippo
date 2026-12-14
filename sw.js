const PREFIX = 'little-woodland-'
const BUILD = '802df13e420c'
const CACHE = PREFIX + BUILD
const scope = self.registration.scope
const shell = new URL('./index.html?build=' + BUILD,scope).href
const assets = new Set([
  './style.css','./catalog.js','./town.js','./town-art.js','./activities.js','./town-state.js',
  './assets-registry.js','./venue-view.js','./venue-play.js','./world.js','./challenge.js','./audio.js','./art.js','./game.js'
].map(path => new URL(path + '?build=' + BUILD,scope).href))
for (const path of ['./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png']) {
  assets.add(new URL(path,scope).href)
}
const pages = new Set([new URL('./',scope).pathname,new URL('./index.html',scope).pathname])
const info = new URL('./build-info.json',scope)

self.addEventListener('install',event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll([shell,...assets].map(url => new Request(url,{cache:'reload'})))
    // An older tab may remain open indefinitely. Activate only after the full new shell is cached.
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== info.origin) return
  if (url.pathname === info.pathname) {
    event.respondWith(fetch(event.request,{cache:'no-store'}))
    return
  }
  if (event.request.mode === 'navigate' && pages.has(url.pathname)) {
    event.respondWith((async () => {
      try {
        return await fetch(event.request,{cache:'no-store'})
      } catch (error) {
        const cache = await caches.open(CACHE)
        const offline = await cache.match(shell)
        if (offline) return offline
        throw error
      }
    })())
    return
  }
  if (assets.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache =>
      (await cache.match(event.request)) ?? fetch(event.request)))
  }
})
