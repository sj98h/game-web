// Keep imports lazy so opening the atlas or a record never builds a scene.
const sources={
 school:{files:'wall tile dirt wood rust brick trees bush moss iron ceiling forest',load:()=>import('./school.js')},
 lake:{files:'wall dirt wood rust brick forest iron',load:()=>import('./lake.js')},
 village:{files:'wall wood dirt',load:()=>import('./village.js')},
 gokcheon:{files:'wall wood moss rust forest dirt',load:()=>import('./gokcheon.js')},
 sauna:{files:'wall wood rust iron',load:()=>import('./sauna.js')}
}
function sourceFor(id){
 if(!Object.hasOwn(sources,id))throw new RangeError('Unknown field '+id)
 return sources[id]
}
export async function readGeometry(id){
 const {field}=await sourceFor(id).load()
 if(field?.id!==id)throw new Error('Invalid field module '+id)
 return field
}
export async function readField(id){
 const {files}=sourceFor(id)
 const imgs={}
 const [field]=await Promise.all([readGeometry(id),...files.split(' ').map(async name=>{
  const image=new Image()
  image.decoding='async'
  image.src='materials/'+name+'.webp'
  await image.decode()
  imgs[name]=image
 })])
 return {field,imgs}
}
export async function enterField(view,id){
 const [engine,resources]=await Promise.all([import('./world.js'),readField(id)])
 return engine.init(view,resources)
}
