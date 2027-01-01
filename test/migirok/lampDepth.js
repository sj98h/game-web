// Layer 0 holds static casters except for repeat changes and animated poses.
// The shadow lens and target size are fixed, independent of the viewport.
export function lampDepth(renderer,scene,eye,target,shadow,U){
 let dirty=true
 function invalidate(){dirty=true}
 function draw(cam){
  if(!dirty&&eye.position.equals(cam.position)&&eye.quaternion.equals(cam.quaternion))return
  eye.position.copy(cam.position)
  eye.quaternion.copy(cam.quaternion)
  eye.updateMatrixWorld()
  U.cone.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  const material=scene.overrideMaterial
  const previous=renderer.getRenderTarget()
  try{
   scene.overrideMaterial=shadow
   renderer.setRenderTarget(target)
   renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(previous)
   scene.overrideMaterial=material
  }
  U.depth.value=target.depthTexture
  dirty=false
 }
 return {invalidate,draw}
}
