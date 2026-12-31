let pressure=-1,until=0,botAt=0,botPass=null,redAt=0,coverage=-1
function resetPlans(){pressure=-1;until=botAt=redAt=0;botPass=null;coverage=-1}
function danger(a,z,red){
 const dx=z.x-a.x,dy=z.y-a.y,den=dx*dx+dy*dy||1
 let risk=0
 for(const v of units){
  if(v.red===red)continue
  let t=((v.x-a.x)*dx+(v.y-a.y)*dy)/den
  if(t<.04||t>1.05)continue
  let sep=Math.hypot(v.x-a.x-dx*t,v.y-a.y-dy*t)
  risk=Math.max(risk,clamp(1-sep/112,0,1))
 }
 return risk
}
function presser(){
 if(enemy)return owner
 const candidate=nearest(true)
 if(pressure<0||clock>until||distance(units[pressure],b)>distance(units[candidate],b)+125){
  if(pressure<0||distance(units[pressure],b)>distance(units[candidate],b)+38)pressure=candidate
  until=clock+.36
 }
 return pressure
}
function plan(u,i,attack,dir,press){
 const rank=i%(count()),wing=Math.abs(u.homeY-780)>300
 const back=rank<(lines()[0]),front=rank>=(lines()[1])
 u.role=back?(wing?'LAT':'DFC'):front?'DEL':wing?'EXT':'MED'
 const state=attack?1:0
 if(!started||i===flight||i===botPass?.to){u.intent='Recibir';u.mark=-1;return [u.x,u.y]}
 if(u.planAt>clock&&state===u.state&&u.press===press)return [u.tx,u.ty]
 u.planAt=clock+.32+(i%7)*.041;u.state=state;u.press=press
 let [x,y]=assignment(u,i,attack,dir)
 u.mark=-1;u.intent=attack?(front?'Ruptura':wing?'Abrir':'Apoyo'):(back?'Cubrir':'Replegar')
 if(!attack&&!front){
  let best=325
  units.forEach((v,j)=>{
   if(v.red===u.red||j===selected||j===owner)return
   let d=Math.hypot(v.x-x,v.y-y)
   if(d<best){best=d;u.mark=j}
  })
  if(u.mark>=0){
   let v=units[u.mark];x=mix(x,v.x-dir*88,.48);y=mix(y,v.y,.5);u.intent='Marca'
  }else if(back&&Math.abs(b.y-u.y)<275){
   x+=clamp(b.x-x,-140,140)*.39;y+=clamp(b.y-y,-105,105)*.55;u.intent='Cobertura'
  }
 }else if(attack&&!back){
  const risk=danger(b,{x,y},u.red)
  if(risk>.28){
   let best=risk
   for(let dy of [-124,124]){
    const alt=clamp(y+dy,275,1285),val=danger(b,{x,y:alt},u.red)
    if(val+.14<best){u.intent='Línea libre';best=val;y=alt;break}
   }
  }
 }
 if(attack&&!back&&nearSupport(u)&&Math.abs(x-b.x)>495){
  x=mix(x,b.x-dir*195,.38);u.intent='Apoyo'
 }
 if(!attack&&back&&Math.abs(b.x-x)<415&&Math.abs(b.y-y)<205){
  x=mix(x,b.x-dir*103,.72);y=mix(y,b.y,.84);u.intent='Cerrar'
 }
 if(!attack&&back&&Math.abs(b.y-u.homeY)<240){x=mix(x,b.x-dir*240,.22);u.intent="Respaldo"}
 if(attack&&!back&&!front&&Math.abs(u.homeY-780)<210&&i!==owner&&i!==selected){x=clamp(b.x-dir*238,458,2120);y=clamp(b.y+(b.y>800?-137:137),400,1160);u.intent="Descarga"}
 if(attack&&wing&&!back){y=u.homeY<780?315:1245;x=mix(x,b.x+dir*295,.35)}
 ;[x,y]=findSpace(u,x,y,dir,attack)
 u.tx=clamp(x,260,2500);u.ty=clamp(y,240,1320)
 return [u.tx,u.ty]
}
function outlet(from,red){
 const u=units[from],dir=red?-1:1
 let id=-1,best=-545
 units.forEach((z,j)=>{
  if(z.red!==red||j===from||z.coolPass>clock)return
  const length=distance(u,z),gain=(z.x-u.x)*dir
  if(length<148||length>1150||gain< -410)return
  const value=(Math.abs(z.y-u.y)>460?68:0)+gain-.12*Math.abs(z.y-780)-.17*length-danger(u,z,red)*420
  if(value>best){id=j;best=value}
 })
 return id
}
// Conductor automático del local para IA vs IA y para las simulaciones de prueba.
function coach(dt){
 if(!started){started=true;botAt=clock+.23}
 bot={x:0,y:0,run:false}
 if(flight!==null||botPass||keeperBall)return
 if(!b.held&&clock>=botAt&&distance(p,b)>150){
  let best=nearest(false)
  if(distance(units[best],b)+40<distance(p,b))choose(best)
  botAt=clock+.25
 }
 let dx=b.x-p.x,dy=(b.y-p.y)/axis()
 if(b.held){
  const close=distance(units[nearest(true)],p)
  if(clock>=botAt&&p.x>2060&&Math.abs(p.y-780)<225){
   charge=.3+rand()*.6;bot={x:1,y:(rand()<.75?(keepers[1]>780?-1:1):(rand()<.5?1:-1))*.6,run:false};release();botAt=clock+.5;return
  }
  if(clock>=botAt&&p.x<2160){
   const dest=outlet(selected,false)
   if(dest!==-1&&(units[dest].x>p.x+45||close<124||Math.abs(p.x-1380)<84)&&(close<205||rand()<.35)){
    pass(distance(p,units[dest])>470&&danger(p,units[dest],false)>.5,{manual:false},dest);botAt=clock+1.1;return
   }
   botAt=clock+.28
  }
  dx=2460-p.x;dy=(780-p.y)*1.22
  if(close<150&&p.x<2070){dx=118;dy=p.y>units[nearest(true)].y?156:-156}
 }
 const len=Math.hypot(dx,dy)||1
 if(len<6&&!b.held)return
 bot={x:dx/len,y:dy/len,run:!b.held&&len>90&&units[selected]?.sta>.2}
}
function redDelivery(dt){
 const r=units[botPass.to],d=Math.hypot(r.x-b.x,r.y-b.y),v=passSpeed()*dt
 air=lofted?Math.sin(Math.PI*clamp(d/passStart,0,1))*Math.min(112,passStart*.18):0
 if(d<v+4){const free=botPass.free;owner=botPass.to;botPass=null;r.lead=null;air=0;b.x=r.x-29;b.y=r.y;stats.completed++;lock=.25;completed(true,owner);return}
 b.x+=(r.x-b.x)*v/d;b.y+=(r.y-b.y)*v/d
 const i=nearest(false)
 if(air<24&&passStart-d>62/pitch&&distance(units[i],b)<24/pitch*1.2){stats.turnovers++;homeBall(i,.4)}
}
function overlay(){
 c.save()
 units.forEach((u,i)=>{
  if(i===selected)return
  let x=viewX(u.targetX??u.homeX),y=viewY(u.targetY??u.homeY)
  const ux=viewX(u.x),uy=viewY(u.y),hx=viewX(u.homeX),hy=viewY(u.homeY)
  const tint=u.red?'#ffbaa2':'#93f9ff'
  rect(hx-130,hy-93,260,186,u.red?'#ff000014':'#00ffff16',tint)
  line(ux,uy,x,y,tint,3);dot(x,y,7,7,tint)
  if(u.mark>=0){let z=units[u.mark];line(ux,uy,viewX(z.x),viewY(z.y),'#ffc138',2)}
  line(ux,uy,ux+viewSign()*(u.mx||0)*52,uy+viewSign()*(u.my||0)*52,ink,5)
  rect(ux-90,uy+8,180,28,ink)
  label((u.role||'')+' · '+(u.intent||'Base'),ux,uy+29,17,tint)
  if(u.red===enemy&&i!==owner&&distance(u,b)<800)line(viewX(b.x),viewY(b.y),ux,uy,danger(b,u,u.red)>.4?'#e63e31aa':'#ffffffbb',2)
 })
 c.restore()
}

function nearSupport(u){return Math.abs(u.homeY-b.y)<365}
