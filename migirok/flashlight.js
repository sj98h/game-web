// Radius is measured in the 60-degree shadow camera's projection.
// A concentrated hotspot, a much dimmer spill and a soft outer rim.
const core=[.26,.425],spill=[.68,.96]
const hot=.87,halo=.36
function feather(r,[a,b]){
 const t=Math.max(0,Math.min(1,(r-a)/(b-a)))
 return 1-t*t*(3-2*t)
}
export function beam(r){
 return hot*feather(r,core)+halo*feather(r,spill)*(1-.32*r*r)
}
export const beamGLSL=`(${hot}*(1.-smoothstep(${core},r))+${halo}*(1.-smoothstep(${spill},r))*(1.-.32*r*r))`

// Index by squared radius to avoid per-fragment square roots on CPU.
export function beamTable(){
 return Float32Array.from({length:1025},(_,i)=>beam(Math.sqrt(i/1024)))
}
