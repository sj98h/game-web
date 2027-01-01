import {paintVillage} from './villageMaterials.js'

// Geometry scattering continues from the final texture seed on both paths.
export function palette(imgs,texture,seed){
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 return {jobs:paintVillage({imgs,texture,rand}),end:()=>seed}
}
async function inWorker(imgs,seed){
 const worker=new Worker(new URL('./villageWorker.js',import.meta.url),{type:'module'})
 let timer
 try{
  return await new Promise((resolve,reject)=>{
   worker.onmessage=e=>resolve(e.data)
   worker.onerror=e=>{e.preventDefault();reject(e.message)}
   worker.onmessageerror=reject
   timer=setTimeout(reject,10000)
   Promise.all([createImageBitmap(imgs.wall),createImageBitmap(imgs.dirt)])
    .then(([wall,dirt])=>worker.postMessage({imgs:{wall,dirt},seed},[wall,dirt])).catch(reject)
  })
 }finally{clearTimeout(timer);worker.terminate()}
}
export async function prepareVillage(imgs,texture,seed,breathe){
 if(globalThis.Worker&&globalThis.OffscreenCanvas&&globalThis.createImageBitmap){
  const result=await inWorker(imgs,seed).catch(()=>null)
  if(result){
   for(const [name,img] of result.surfaces){
    texture(name,img.width,img.height,c=>{c.clearRect(0,0,img.width,img.height);c.drawImage(img,0,0)})
    img.close()
   }
   return result.seed
  }
 }
 // Older WebViews have no module workers. Give input a chance between surfaces.
 const p=palette(imgs,texture,seed)
 for(const _ of p.jobs)await breathe()
 return p.end()
}
