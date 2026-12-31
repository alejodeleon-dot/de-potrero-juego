// Gestor central de entradas. Un control tiene como máximo un dedo dueño y un dedo como máximo un control.
// Es la única vía que escribe el estado táctil: jx, jy, keys.TouchSprint, keys.padBoost y la carga del remate.
let keys={},jx=0,jy=0,bot=null,autopilot=false
const key=(a,b)=>+(keys[a]||keys[b]||(a==='ShiftLeft'&&(keys.TouchSprint||keys.padBoost))||false)
// Dirección en coordenadas de simulación. Aplica el cambio de lado una sola vez.
function steer(){
 if(bot)return {x:bot.x,y:bot.y,m:Math.hypot(bot.x,bot.y)}
 const s=viewSign(),x=s*(jx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')),y=s*(jy+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'))
 return {x,y,m:Math.hypot(x,y)}
}
const sprinting=()=>bot?!!bot.run:!!key('ShiftLeft','ShiftRight')
const Input={
 owners:new Map(),controls:{},resets:0,lastReset:'',
 register(name,el,down,up){
  this.controls[name]={el,down,up}
  el.onpointerdown=e=>{e.preventDefault?.();this.down(name,e)}
  el.onlostpointercapture=e=>this.up(e,true)
  // Accesibilidad: teclado o lector de pantalla generan click sin puntero.
  if(name!=='pad')el.onclick=e=>{if(e.detail===0&&this.enabled()){down?.(e);up?.(false)}}
 },
 enabled(){return !observe&&!paused&&!menuOpen&&!sheetOpen()},
 ownerOf(name){for(const [id,o] of this.owners)if(o.name===name)return id;return null},
 down(name,e){
  if(!this.enabled())return
  // Si el sistema se tragó un pointerup, el dedo nuevo reemplaza al dueño perdido en lugar de ser ignorado.
  if(this.owners.has(e.pointerId))this.release(e.pointerId,true)
  const stale=this.ownerOf(name)
  if(stale!==null)this.release(stale,true)
  const k=this.controls[name]
  this.owners.set(e.pointerId,{name,touch:e.pointerType!=='mouse'&&e.pointerType!=='pen'})
  try{k.el.setPointerCapture(e.pointerId)}catch{}
  if(name==='pad')this.drag(e);else k.down?.(e)
 },
 move(e){
  const o=this.owners.get(e.pointerId)
  if(!o){
   // Un dedo que sigue apoyado en la palanca la recupera después de una pausa.
   if(e.buttons&&this.enabled()&&this.ownerOf('pad')===null&&this.controls.pad&&e.target===this.controls.pad.el)this.down('pad',e)
   return
  }
  if(e.buttons===0&&!o.touch)return this.release(e.pointerId,true)
  if(o.name==='pad')this.drag(e)
 },
 drag(e){
  const r=this.controls.pad.el.getBoundingClientRect(),R=r.width/2||1
  const x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-r.height/2)/R,d=Math.hypot(x,y),m=Math.max(.6,d)
  const boost=prefs.edge&&d>(keys.padBoost?.84:.95)
  if(d<.13)this.stick(0,0,false);else this.stick(x/m,y/m,boost)
 },
 // Posición lógica y visual cambian juntas o no cambian.
 stick(x,y,boost){
  jx=x;jy=y;keys.padBoost=!!boost
  const k=this.controls.pad
  if(k){k.el.firstElementChild.style.transform=x||y?'translate('+(x*56).toFixed(1)+'%,'+(y*56).toFixed(1)+'%)':'';k.el.classList.toggle('boost',!!boost)}
 },
 up(e,abort=false){if(this.owners.has(e.pointerId))this.release(e.pointerId,abort)},
 release(id,abort){
  const o=this.owners.get(id);if(!o)return
  this.owners.delete(id)
  if(o.name==='pad')this.stick(0,0,false);else this.controls[o.name].up?.(abort)
  try{this.controls[o.name].el.releasePointerCapture(id)}catch{}
 },
 // La lista de toques del navegador es la autoridad: si un control no tiene dedo, se suelta.
 reconcile(e){
  const live=Array.from(e.touches||[])
  for(const [id,o] of [...this.owners]){
   if(o.touch&&!live.some(t=>t.target===this.controls[o.name].el||this.controls[o.name].el.contains?.(t.target)))this.release(id,e.type==='touchcancel')
  }
 },
 // Vuelve todo a neutral. No ejecuta remates ni pases pendientes.
 neutral(reason=''){
  const held=[...this.owners]
  this.owners.clear()
  keys={};charge=-1;volley=false;queued=null
  this.stick(0,0,false)
  for(const [id,o] of held)try{this.controls[o.name].el.releasePointerCapture(id)}catch{}
  for(const n in this.controls)this.controls[n].el.classList.toggle('on',false)
  this.resets++;this.lastReset=reason
 },
 idle(){return !this.owners.size&&!jx&&!jy&&!Object.values(keys).some(Boolean)&&charge<0&&!volley},
 listen(){
  addEventListener('pointermove',e=>this.move(e),{capture:true})
  addEventListener('pointerup',e=>this.up(e,false),{capture:true})
  addEventListener('pointercancel',e=>this.up(e,true),{capture:true})
  for(const t of ['touchstart','touchend','touchcancel'])addEventListener(t,e=>this.reconcile(e),{capture:true,passive:true})
  const leave=why=>()=>{this.neutral(why);interrupt()}
  addEventListener('blur',leave('foco'));addEventListener('pagehide',leave('pagehide'))
  addEventListener('orientationchange',()=>{this.neutral('orientación');lens.ready=false})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave('segundo plano')()})
  document.addEventListener('contextmenu',e=>{if(!menuOpen)e.preventDefault()})
  document.addEventListener('gesturestart',e=>e.preventDefault())
 }
}
