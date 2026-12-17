importScripts('./sw-assets.js?build=7f42b9c8e1d5')

const PREFIX = 'little-woodland-'
const BUILD = '7f42b9c8e1d5'
const ASSETS_REVISION = self.LW_ASSETS_REVISION || '00000000'
const CACHE = PREFIX + BUILD + '-' + ASSETS_REVISION
const scope = self.registration.scope
const shell = new URL('./index.html?build=' + BUILD,scope).href
const assets = new Set([
  './style.css','./catalog.js','./town.js','./town-art.js','./activities.js','./town-state.js',
  './assets-manifest.js','./assets-registry.js','./presentation-director.js','./scene-config.js','./venue-view.js','./venue-play.js','./world.js','./challenge.js','./audio.js','./art.js','./game.js'
].map(path => new URL(path + '?build=' + BUILD,scope).href))
for (const path of [
  './manifest.webmanifest',
  './favicon.ico',
  './favicon-16x16.png',
  './favicon-32x32.png',
  './apple-touch-icon.png',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
]) {
  assets.add(new URL(path,scope).href)
}
const officialAssets = new Set(
  (Array.isArray(self.LW_ASSET_URLS) ? self.LW_ASSET_URLS : [])
    .map(path => new URL(path,scope).href)
)
const officialAssetsPrefix = new URL('./assets/',scope).pathname
const pages = new Set([new URL('./',scope).pathname,new URL('./index.html',scope).pathname])
const info = new URL('./build-info.json',scope)
const swAssetsUrl = new URL('./sw-assets.js',scope)

self.addEventListener('install',event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll([shell,...assets].map(url => new Request(url,{cache:'reload'})))
    if (officialAssets.size > 0) {
      await cache.addAll([...officialAssets].map(url => new Request(url,{cache:'reload'})))
    }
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
  if (url.pathname === info.pathname || url.pathname === swAssetsUrl.pathname) {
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
    event.respondWith(caches.open(CACHE).then(async cache => {
      try {
        const fresh = await fetch(event.request, { cache: 'no-cache' })
        if (fresh && fresh.ok && fresh.status === 200) {
          cache.put(event.request, fresh.clone())
        }
        return fresh
      } catch (error) {
        const cached = await cache.match(event.request)
        if (cached) return cached
        throw error
      }
    }))
    return
  }
  if (officialAssets.has(url.href) || url.pathname.startsWith(officialAssetsPrefix)) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const hit = await cache.match(event.request)
      if (hit) return hit
      const response = await fetch(event.request)
      if (response && response.ok && response.status === 200) {
        cache.put(event.request,response.clone())
      }
      return response
    }))
  }
})
