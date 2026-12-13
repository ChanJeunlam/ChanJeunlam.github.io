const files={"assets/atlas-BzxLH2aF.js":"c798285a42a520547b2ed9b2a53208a038e3d7d1a6e3e6616c5d65841173243f","assets/index-CA_HDCL9.css":"7679c6e7ad5a72598e3815ebd0247cb332c452647630f3a3456f0e87c2a39e32","assets/index-CD6fFvuX.js":"cda0fa180e1dd5f1e8c938d3f91e41cba06df179296a7b284f12e14ada4b92c7","assets/storms-BWJaO9uD.js":"9e38cb8a9a0302b15d4ba0d6f3a1e149c56cda76998aac9121d40dde5231ca7f","cyclone.svg":"430048d654baf85d53a0614b035fee26a0eb15d8616a5c872c7ca5cfd79b1244","data-credits.txt":"ac643ee2ca41cd5ae9eb63bff20e2ed81557b1efacbc16898b1d0afd8c4d06fc","globe.webp":"1937433a8b2923cb37db6bd5176f31eed7c1ae206e497313f295f92f8da614b8","icon-180.png":"a1ca55dcd1acedb4878aa57874638e0d460b0464a0f1146bfbcb14f15416ae2c","icon-192.png":"c7d3f82afe6cf68ef4c43ddf826f76cebe1e22dafef2b5c1b157ae8d565d22b9","icon-512.png":"0611ac11174c65ce05c6b905527830d82de3be4d7d66cf03660b185ba548d782","index.html":"a6b8cdd9ea9afc40744ebecc2218d9530a85a760e7c0641952f0c04a01b88e69","install.html":"4fba0e17f009356685ba94af3d16afa1971d64dca5a18dcc5b15fdcac8073120","manifest.webmanifest":"96bf1d510e6ef3e2d1fd7db8310a4a08095947a108f2b31d30dc04ded26c4023","pacific.webp":"cbdf6badc5c1967bdd1b8bc0f6de521c1d623b9efd3278d179abee91a07ebd83","register.js":"1daa8a71c927dfa67dfdeb0cc8128f0c29f1cc2b8c5485270c54c6368498672d","vortex.webp":"1a5abe742c255d841eb804dc8b631489a55616b5d14b8afda094102297c981f8"}
const version="2d608ddba4372e2c24d1"
// files 与 version 在构建时根据静态资源内容生成。每个部署目录的缓存独立。
const prefix = 'typhoon-forecaster:' + self.registration.scope + ':'
const cacheName = prefix + version
const urls = new Map(Object.keys(files).map(file => [new URL(file,self.registration.scope).href,file]))
urls.set(self.registration.scope,'index.html')
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // 全部校验通过才写缓存。避免把登录页、错误页或另一构建的文件当成游戏资源。
    const entries = await Promise.all(Object.entries(files).map(async ([path,hash]) => {
      const url = new URL(path,self.registration.scope).href
      const response = await fetch(url,{cache:'no-store',redirect:'error'})
      if (!response.ok) throw new Error(path)
      const digest = await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
      const actual = Array.from(new Uint8Array(digest),x => x.toString(16).padStart(2,'0')).join('')
      if (actual !== hash) throw new Error('Integrity check failed for '+path)
      return [url,response]
    }))
    const cache = await caches.open(cacheName)
    await Promise.all(entries.map(([url,response]) => cache.put(url,response)))
  })())
})
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith(prefix) && k!==cacheName).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const file = urls.get(req.url)
  if (!file) return
  event.respondWith((async () => {
    const url = new URL(file,self.registration.scope).href
    const cache = await caches.open(cacheName)
    return await cache.match(url) || fetch(req)
  })())
})
