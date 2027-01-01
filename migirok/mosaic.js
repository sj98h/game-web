import {Ray,Vector3,Triangle} from './three.js'
// Survey anchors [x, y, z, width, height]. Keep the lower edge above
// head height on the local floor, including the basement and upper storey.
const sky=[[-7,20,-11,24,20],[12,22,13,19,24],[-23,15,1,12,11]]
export function mosaics(field){
 return {mask:field.anchors,void:field.voidAnchors??sky}
}

// One screen-aligned rectangle per anchor. Use the camera's right and up
// vectors (including roll) so both rasterizers see the same constant depth.
// Visibility is decided once per anchor, never per pixel.
const corners=[-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]
export function alignMosaics(points,cam,out,visible){
 const m=cam.matrixWorld.elements,p=cam.projectionMatrix.elements
 let k=0
 for(const point of points){
  const [x,y,z,w,h]=point
  const depth=(m[12]-x)*m[8]+(m[13]-y)*m[9]+(m[14]-z)*m[10]
  // Cap both dimensions proportionally on close approaches and steep looks.
  let s=depth<=cam.near?0:Math.min(.5,.42*depth/(p[0]*w),.44*depth/(p[5]*h))
  if(s&&visible){
   const dx=(x-m[12])*m[0]+(y-m[13])*m[1]+(z-m[14])*m[2]
   const dy=(x-m[12])*m[4]+(y-m[13])*m[5]+(z-m[14])*m[6]
   if(Math.abs(dx)>depth/p[0]+w*s||Math.abs(dy)>depth/p[5]+h*s||!visible(point,cam.position))s=0
  }
  for(let i=0;i<corners.length;i+=2){
   const u=corners[i]*w*s,v=corners[i+1]*h*s
   out[k++]=x+m[0]*u+m[4]*v
   out[k++]=y+m[1]*u+m[5]*v
   out[k++]=z+m[2]*u+m[6]*v
  }
 }
}

// Retain structural faces only. Thin trim, cables, leaves and glass must
// neither cut holes in the black layer nor toggle a whole rectangle.
export function mosaicVisibility(meshes){
 const faces=[],ray=new Ray(),hit=new Vector3(),target=new Vector3()
 const cache=new WeakMap()
 for(const mesh of meshes){
  if(!mesh.visible||!mesh.layers.isEnabled(0)||mesh.material.transparent)continue
  const p=mesh.geometry.attributes.position.array
  const tri=new Triangle()
  for(let i=0;i<p.length;i+=9){
   tri.a.fromArray(p,i);tri.b.fromArray(p,i+3);tri.c.fromArray(p,i+6)
   const area=tri.getArea()
   if(area<.08)continue
   const span2=Math.max(tri.a.distanceToSquared(tri.b),tri.b.distanceToSquared(tri.c),tri.c.distanceToSquared(tri.a))
   if(4*area*area>=.15*.15*span2)faces.push(tri.clone())
  }
 }
 return (point,eye)=>{
  let last=cache.get(point)
  if(last&&last.eye.distanceToSquared(eye)<.0009)return last.clear
  if(!last){last={eye:new Vector3()};cache.set(point,last)}
  last.eye.copy(eye)
  ray.origin.copy(eye)
  target.fromArray(point)
  ray.direction.subVectors(target,eye).normalize()
  const limit=eye.distanceTo(target)-.035
  for(const t of faces){
   if(ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceTo(eye)<limit)return last.clear=false
  }
  return last.clear=true
 }
}
