// Cache only public application assets. Never store user inputs or generated files.
const cacheName='snowman-docs-v1'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','doc/pdf-lib.min.js','doc/pdf.min.mjs','doc/pdf.worker.min.mjs','engine/worker.js','engine/tf.min.js','engine/tf-tflite.min.js','engine/fairscan.tflite','engine/tflite_web_api_cc_simd.js','engine/tflite_web_api_cc_simd.wasm']))))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',self.location)
 if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return
 const rel=u.pathname.slice(root.pathname.length)
 if(rel&&!/^(doc|ort|engine)\/[a-zA-Z0-9._-]+$/.test(rel))return
 e.respondWith(fetch(e.request).then(async r=>{
  if(r.ok){let c=await caches.open(cacheName);c.put(u.pathname,r.clone()).catch(()=>{})}
  return r
 }).catch(()=>caches.open(cacheName).then(c=>c.match(u.pathname))))
})
