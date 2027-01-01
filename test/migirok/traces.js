// Layers are kept separate so previews and free walks use the original survey.
export function traces({box,texture,field}){
 const cream=0xc4bca4,rust=0x553e33
 for(const key of ['trace','frame'])texture(key,4,4)
 const piece=(...p)=>box(...p,'trace')
 const frame=(...p)=>box(...p,'frame')
 const [x,y,z]=field.shoes
 // A second pair of abandoned field shoes, toes aligned with the entrance.
 for(const d of [-.115,.115]){
  piece(x+d,y+.047,z,.154,.085,.32,0x2b2925)
  piece(x+d,y+.119,z+.056,.151,.12,.194,rust)
  piece(x+d,y+.18,z+.065,.103,.007,.133,0x161514)
  for(let i=0;i<3;i++)piece(x+d,y+.129+i*.014,z-.055+i*.012,.133,.012,.038,cream)
 }
 // Additional lintels, bays, and bricked-up windows above passable head height.
 field.frames(frame,cream,rust)
}
