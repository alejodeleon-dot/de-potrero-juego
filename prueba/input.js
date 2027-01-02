// Gestor central de entradas. Un control tiene como máximo un dedo dueño y un dedo como máximo un control.
// Es la única vía que escribe el estado táctil: jx, jy, keys.TouchSprint, keys.padBoost y la carga del remate.
let keys={},jx=0,jy=0,bot=null,autopilot=false
const key=(a,b)=>+(keys[a]||keys[b]||(a==='ShiftLeft'&&(keys.TouchSprint||keys.padBoost))||false)
// Dirección en coordenadas de simulación. Aplica el cambio de lado una sola vez.
function steer(){
 if(bot)return {x:bot.x,y:bot.y,m:Math.hypot(bot.x,bot.y)}
 if(CamaraV.activa()){const q=CamaraV.dedo(jx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),jy+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'));return {x:q.x,y:q.y,m:Math.hypot(q.x,q.y)}}
 const s=viewSign(),x=s*(jx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')),y=s*(jy+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'))
 return {x,y,m:Math.hypot(x,y)}
}
const sprinting=()=>bot?!!bot.run:!!key('ShiftLeft','ShiftRight')
const Input={
 owners:new Map(),controls:{},resets:0,lastReset:'',menu:-1e9,sordo:0,
 register(name,el,down,up){
  this.controls[name]={el,down,up}
  el.onpointerdown=e=>{e.preventDefault?.();this.down(name,e)}
  el.onlostpointercapture=e=>this.up(e,true)
  // Accesibilidad: teclado o lector de pantalla generan click sin puntero.
  if(name!=='pad')el.onclick=e=>{if(e.detail===0&&this.enabled()){down?.(e);up?.(false)}}
 },
 enabled(){return !observe&&!paused&&!menuOpen&&!sheetOpen()},
 // Partido recién abierto con un toque: el segundo golpe de un doble toque caería sobre un botón de la cancha.
 // Desde que la cancha se ve y por casi medio segundo, los botones de acción no oyen un dedo nuevo. La palanca sí: ahí no hace daño.
 // Se compara la hora del toque, no la de cuando se atiende: el primer cuadro puede tardar. Pase lo que pase, a los 1,2 s ya oyen.
 recien(){const t=performance.now();if(t-this.menu>900){this.sordo=0;return}this.sordo=t+1200;requestAnimationFrame(()=>requestAnimationFrame(()=>{this.sordo=Math.min(t+1200,performance.now()+450)}))},
 oye(name,e){return this.enabled()&&(name==='pad'||(e?.timeStamp||performance.now())>=this.sordo)},
 ownerOf(name){for(const [id,o] of this.owners)if(o.name===name)return id;return null},
 down(name,e){
  if(!this.oye(name,e))return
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
   // Lo mismo con Correr, que también se mantiene.
   if(e.buttons&&this.enabled())for(const n of ['pad','run']){const k=this.controls[n];if(k&&this.ownerOf(n)===null&&(e.target===k.el||k.el.contains?.(e.target))){this.down(n,e);break}}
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
  if(k){k.el.firstElementChild.style.transform=x||y?'translate3d('+(x*56).toFixed(1)+'%,'+(y*56).toFixed(1)+'%,0)':'';k.el.classList.toggle('boost',!!boost)}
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
  keys={};charge=-1;volley=false;queued=apretado=null
  this.stick(0,0,false)
  for(const [id,o] of held)try{this.controls[o.name].el.releasePointerCapture(id)}catch{}
  for(const n in this.controls)this.controls[n].el.classList.toggle('on',false)
  this.resets++;this.lastReset=reason
 },
 idle(){return !this.owners.size&&!jx&&!jy&&!Object.values(keys).some(Boolean)&&charge<0&&!volley&&!apretado},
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
  this.seguro()
 },
 // El navegador a veces se come el click de un botón de menú tocado justo después de levantar varios dedos.
 // Si el toque empezó y terminó en el mismo botón y el click no llega, se lo da el juego; el tardío no cuenta dos veces.
 seguro(){
  let q=null,dado=null
  const boton=e=>{const k=e.target?.closest?.('button');return k&&!Object.values(this.controls).some(c=>c.el===k)?k:null}
  addEventListener('pointerdown',e=>{const k=boton(e);q=k?{k,id:e.pointerId,x:e.clientX,y:e.clientY}:null},{capture:true})
  addEventListener('pointercancel',()=>{q=null},{capture:true})
  addEventListener('pointerup',e=>{
   if(boton(e))this.menu=performance.now()
   const t=q;if(!t||t.id!==e.pointerId||e.pointerType==='mouse')return
   if(boton(e)!==t.k||Math.hypot(e.clientX-t.x,e.clientY-t.y)>14){q=null;return}
   setTimeout(()=>{if(q!==t)return;q=null;dado={k:t.k,at:performance.now()};t.k.click()},110)
  },{capture:true})
  addEventListener('click',e=>{
   if(!e.isTrusted)return
   if(dado&&boton(e)===dado.k&&performance.now()-dado.at<450){e.stopPropagation();e.preventDefault();dado=null}
   q=null
  },{capture:true})
 }
}
