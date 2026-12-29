// SnowmanLab 2026-12-30, GPL-3.0-or-later. See ../COPYING.txt
importScripts('./tf.min.js','./tf-tflite.min.js')
;(async()=>{
 await tf.setBackend('cpu')
 tflite.setWasmPath(new URL('./',location.href).href)
 const m=await tflite.loadTFLiteModel(new URL('./fairscan.tflite',location.href).href,{numThreads:1})
 onmessage=({data:{id,a}})=>{
  try{
   const prob=tf.tidy(()=>m.predict(tf.tensor4d(a,[1,256,256,3])).dataSync().slice())
   postMessage({id,prob},[prob.buffer])
  }catch(e){postMessage({id})}
 }
 postMessage({ready:true})
})().catch(e=>{console.warn(e);postMessage({failed:true})})
