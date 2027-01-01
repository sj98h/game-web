// Stories contain only authored text and known location names.
export function transcript(...lines){
 return lines.map(([role,line,detail])=>{
  if(role==='scene')return '<h3>'+line+'</h3>'
  if(role==='cue')return '<p class="cue">'+line+'</p>'
  if(role==='slip')return '<div class="letter"><span>'+line+'</span><strong>'+detail+'</strong></div>'
  return '<p class="speech"><b>'+role+'：</b> '+line+'</p>'
 }).join('')
}
