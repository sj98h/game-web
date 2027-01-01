const byId=id=>document.getElementById(id)
const stack=[]
new MutationObserver(changes=>{
 for(const {target} of changes){
  const i=stack.indexOf(target)
  if(i>=0)stack.splice(i,1)
  if(target.open)stack.push(target)
 }
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
window.migirokBack=()=>{
 const modal=stack.filter(d=>d.open&&d.tagName==='DIALOG').at(-1)||document.querySelector('dialog[open]')
 if(modal)modal.close()
 else if(!byId('hud').hidden)byId('menu').click()
 else if(!byId('home').hidden)byId('mapBack').click()
 else if(byId('sleep')&&!byId('sleep').hidden)return false
 else if(byId('finish'))byId('finish').click()
 else return false
 return true
}
