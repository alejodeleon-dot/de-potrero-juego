// Units on the pitch stay independent of canvas pixels and character art.
const FIELD=Object.freeze({width:2760,height:1440,left:180,right:2580,top:210,bottom:1350,mid:780,skirt:150})
const SHOTS=[
 {name:'Táctica',width:1990,mobile:1590,player:1.12,tilt:.78,lead:.10},
 {name:'Deportiva',width:1620,mobile:1300,player:1.23,tilt:.82,lead:.12},
 {name:'Arcade',width:1330,mobile:1020,player:1.22,tilt:.86,lead:.09}
]
const mix=(a,b,k)=>a+(b-a)*k
// Cambio de lado. La simulación siempre conserva al local atacando hacia +x.
// Con flip se gira 180 grados todo lo que se ve y la dirección que entra por los controles.
let flip=false
const viewX=x=>flip?FIELD.width-x:x,viewY=y=>flip?2*FIELD.mid-y:y,viewSign=()=>flip?-1:1
class MatchCamera{
 constructor(){this.index=1;this.debug=false;this.ready=false;this.fps=60;this.direction=0}
 update(dt,w,h,portrait,all,focus){
  const preset=SHOTS[this.index],W=FIELD.width,H=FIELD.height
  const a=this.ready?1-Math.exp(-dt*6):1
  const fast=this.ready?1-Math.exp(-dt*13):1
  const fit=Math.min(w/W,h/H)
  const pace=clamp((focus.speed-300)/900,0,1)
  let zoom=portrait?w/preset.mobile:1150/preset.width*(h/640)
  const danger=clamp((Math.abs(focus.x-W/2)-700)/370,0,1)
  zoom*=sizeOf().z*pitch*(1-.03*pace)
  zoom=mix(zoom,Math.min(zoom,Math.max(zoom*.93,h/(preset.tilt*700))),danger)
  this.z=mix(this.ready?this.z:zoom,all?fit:zoom,a)
  this.tilt=mix(this.ready?this.tilt:preset.tilt,all?1:preset.tilt,a)
  const art=preset.player/pitch*sizeOf().art/sizeOf().z
  this.sprite=mix(this.ready?this.sprite:art,all?1:art,a)
  this.direction=mix(this.direction,focus.direction,a)
  const vw=w/this.z,vh=h/(this.z*this.tilt)
  const cx=focus.x+(focus.pad||0)*danger*Math.sign(focus.x-W/2)*.6+vw*this.direction*preset.lead+clamp(focus.lead||0,-vw*.14,vw*.14)
  const cy=mix(focus.y-vh*.03+(focus.vy||0)*.03,810,danger*.6)
  const limit=(value,size,total,extra=0)=>size>=total+extra?(total+extra)/2:clamp(value,size/2,total+extra-size/2)
  const skirt=all||portrait?0:FIELD.skirt,wide=all||portrait?0:focus.pad||0
  // Margen lateral: los botones táctiles no tapan el arco.
  const limitX=v=>vw>=W+2*wide?W/2:clamp(v,vw/2-wide,W+wide-vw/2)
  this.x=limitX(mix(this.ready?this.x:cx,limitX(cx),fast))
  this.y=limit(mix(this.ready?this.y:cy,limit(cy,vh,H,skirt),fast),vh,H,skirt)
  if(!all){this.x=limitX(clamp(this.x,focus.x-vw*.36,focus.x+vw*.36));this.y=limit(clamp(this.y,focus.y-vh*.3,focus.y+vh*.26),vh,H,skirt)}
  this.left=this.x-vw/2;this.top=this.y-vh/2;this.vw=vw;this.vh=vh
  this.ready=true
 }
 apply(g){g.scale(this.z,this.z*this.tilt);g.translate(-this.left,-this.top)}
 actorScale(y){return this.sprite*(1+clamp((y-this.y)/this.vh,-.5,.5)*.13)}
 screen(x,y){return [(x-this.left)*this.z,(y-this.top)*this.z*this.tilt]}
}
const lens=new MatchCamera()
// 0.4.0: x crece 25 % e y 35 %. z sube para no achicar arcos ni zonas de contacto en pantalla.
const scales=[
 {x:2.5625,y:2.619,art:1.19,ball:1.15,radius:1.323,net:2.62,bar:148,depth:96,area:262,z:1.27},
 {x:3.197,y:3.4256,art:1.18,ball:1.15,radius:1.389,net:3.79,bar:160,depth:100,area:275,z:1.27},
 {x:3.65,y:3.8745,art:1.21,ball:1.15,radius:1.378,net:4.49,bar:166,depth:109,area:285,z:1.27}]
let scaleMode=1
const sizeOf=()=>scales[scaleMode],world=()=>pitch*sizeOf().x,axis=()=>.76*sizeOf().x/sizeOf().y
// Unidades físicas por segundo a coordenadas de cancha por segundo, en tiempo real.
// Se compensa el crecimiento para que un multiplicador de velocidad sea el que se percibe en pantalla.
const flow=()=>world()/GROW.x
const mouth=()=>112*sizeOf().net/sizeOf().y,reach=()=>sizeOf().radius/sizeOf().x
function applySize(i){
 scaleMode=i;seed=12;town()
 for(let j=0;j<3;j++)$('#s'+j).setAttribute('aria-pressed',String(i===j))
}
