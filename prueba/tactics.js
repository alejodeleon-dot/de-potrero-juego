let pressure=-1,until=0,botAt=0,botPass=null,redAt=0,coverage=-1
function resetPlans(){pressure=-1;until=botAt=redAt=0;botPass=null;coverage=-1;huella.length=0;huellaDe='';turno.t=turno.pica=-9;demora=0;avance=-9e9;acoso={t:-9,L:[]};contra=0;piloto={}}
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
 if(enemy&&!botPass)return owner
 // Con la pelota en viaje va el que llega antes.
 if(!b.held&&!restart){if(clock>until||pressure<0||pressure===botPass?.to){pressure=primero(true,botPass?.to??-1).id;until=clock+.18}return pressure}
 // El que quedó superado cede el turno: importa estar entre la pelota y el arco propio, no solo cerca.
 if(pressure<0||clock>until){
  const c=relevo(true),q=units[pressure],caido=q&&(q.slide>0||q.down>0||q.rise>0)
  if(pressure<0||caido||costoMarca(units[pressure],true)>costoMarca(units[c],true)+40)pressure=c
  until=clock+.24
 }
 return pressure
}
const costoMarca=(u,red)=>{const g=red?1:-1,atras=(b.x-u.x)*g;return distance(u,b)+(atras>0?Math.min(260,atras*1.1):0)+(u.slide>0||u.down>0||u.rise>0?600:0)}
function relevo(red,skip=-1,otro=-1){
 let best=Infinity,id=-1;units.forEach((u,i)=>{if(u.red!==red||i===skip||i===otro)return;const v=costoMarca(u,red);if(v<best){best=v;id=i}});return id
}
// Lo que hizo el que lleva la pelota en el último medio segundo. Cada marcador lo ve con su atraso y supone que sigue igual:
// por eso un cambio de dirección o de ritmo engaña más al que reacciona tarde.
const huella=[];let huellaDe=''
function pisar(){
 const red=enemy&&!botPass,w=b.held?p:red&&owner>=0?units[owner]:null
 if(!w){huella.length=0;huellaDe='';return}
 const quien=(red?'r':'l')+(red?owner:selected);if(quien!==huellaDe){huella.length=0;huellaDe=quien}
 const v=red?w.vel||0:0;huella.push([w.x,w.y,red?w.mx*v:p.vx||0,red?w.my*v:p.vy||0]);if(huella.length>60)huella.shift()
}
function loQueVe(reac){
 const n=huella.length;if(!n)return {x:b.x,y:b.y,vx:0,vy:0}
 const k=Math.max(0,n-1-Math.round(reac*120)),[x,y,vx,vy]=huella[k],t=(n-1-k)/120/flow()
 return {x:x+vx*t,y:y+vy*t*axis(),vx,vy}
}
// Turnos sin pelota: uno aprieta, otro lo cubre un paso más atrás y el resto marca o corta líneas.
const turno={t:-9,cubre:-1,pica:-9};let contra=0
// Demora: segundos que lleva el local con la pelota sin ganar metros. A partir de cierto punto el rival deja de esperar y sale a buscarla de a tres.
let demora=0,avance=-9e9
const HARTO=[14,11,6,5,4]
function contarDemora(dt){
 if(enemy&&!botPass||restart||wait||keeperBall){demora=0;avance=-9e9;return}
 if(!b.held&&flight===null)return
 if(b.x>avance+bodyH()*.8){avance=b.x;demora=0}else demora+=dt
}
const acosan=()=>demora>HARTO[skill]*(1-.4*Math.max(0,Momentos.apuro(true)))&&(b.held||flight!==null)
// Los que salen además del que aprieta: el segundo cierra el escape, el tercero y el cuarto tapan el pase corto más cercano.
let acoso={t:-9,L:[]}
function rolesAcoso(uno){
 if(clock<acoso.t)return acoso.L
 acoso={t:clock+.25,L:[]};if(!acosan()||uno<0)return acoso.L
 const libres=units.map((u,i)=>i).filter(i=>units[i].red&&i!==uno&&!(units[i].down>0)).sort((i,k)=>distance(units[i],b)-distance(units[k],b))
 const mios=units.map((u,i)=>i).filter(i=>!units[i].red&&i!==selected).sort((i,k)=>distance(units[i],b)-distance(units[k],b))
 for(const lado of skill>2?[1,-1]:[1]){const j=libres.shift();if(j!==undefined)acoso.L.push({i:j,k:'cierra',lado})}
 for(const m of mios.slice(0,2)){if(!libres.length||libres.length<2)break;const i=libres.reduce((a,z)=>distance(units[z],units[m])<distance(units[a],units[m])?z:a);libres.splice(libres.indexOf(i),1);acoso.L.push({i,k:'tapa',m})}
 return acoso.L
}
function cubre(red,uno){
 if(clock>turno.t){turno.t=clock+.22;turno.cubre=relevo(red,uno,red?-1:selected)}
 return turno.cubre===uno?-1:turno.cubre
}
// Marca de cerca. Se pone entre la pelota y su arco, acompaña y elige cuándo meter la pierna o tirarse.
function apretar(u,i){
 const M=mente(u.red),S=juegoDe(u.red),H=bodyH(),ax=axis(),F=flow(),alta=techo()*velo(u,i),jog=CONTROL.walk*tempo().jog,c=loQueVe(M.reac),w=u.red?p:units[owner]??b
 const gx=(u.red?2580:180)-c.x,gy=(780-c.y)/ax,g=Math.hypot(gx,gy)||1,nx=gx/g,ny=gy/g
 const dx=b.x-u.x,dy=(b.y-u.y)/ax,d=Math.hypot(dx,dy),vc=Math.hypot(c.vx,c.vy)
 u.intent='Presión';u.mark=-1
 // Al que da vueltas sin avanzar no lo esperan: le van encima y meten la pierna más seguido.
 const encima=u.red&&acosan()
 const vivo=started&&!wait&&!restart&&!keeperBall&&lock<=.1&&!(u.clavado>clock)&&!(u.slide>0||u.down>0||u.rise>0)
 if(u.mete>clock)return [b.x+(c.vx/F)*.06,b.y+(c.vy/F)*.06*ax,alta]
 if(vivo&&(u.quiteEn||0)<=clock&&d<H*1.3){
  if(!u.quiteEn||clock-(u.quiteEn||0)>2.5){u.quiteEn=clock+M.reac+rand()*.4*M.quite*(1.2-.6*S.press)}
  else{
   const cerca=b.x*(u.red?1:-1)>(u.red?1380+500:-1380+500),tirarse=d>H*.5&&vc>jog*.7&&rand()<M.barre*(.6+.8*S.press)*(cerca?1.5:1)*(u.red?encima?.25:1:.35)
   if(tirarse){tirar(u,i,c,M);return [u.x,u.y,0]}
   if(d<H*.68){u.mete=clock+.24;u.metio=clock;u.shot=clock;if(u.red)stats.rivQui=(stats.rivQui||0)+1;u.quiteEn=clock+M.quite*(.75+rand()*.5)*(1.3-.6*S.press)*(cerca?.8:1)*(encima?.5:1);return [b.x,b.y,alta]}
   u.quiteEn=clock+.18
  }
 }
 // Lejos corre a cortarle el camino; cerca se planta entre la pelota y el arco, a la distancia que le gusta.
 if(d>H*1.25){const t=Math.min(.7,d/(alta/F)*.6);return [c.x+c.vx/F*t+nx*H*.35,c.y+(c.vy/F*t+ny*H*.35)*ax,alta]}
 // Al que está quieto se le va encima; al que corre lo espera.
 const aire=H*mix(.62,.4,S.press)*clamp(vc/jog,.15,1)*(encima?.2:1),t=encima?Math.min(.35,d/(alta/F)):.16
 return [b.x+c.vx/F*t+nx*aire,b.y+(c.vy/F*t+ny*aire)*ax,encima?alta:clamp(vc*1.08+jog*.45,jog*.8,alta)]
}
// Barrida de un jugador que no maneja el usuario: apunta a donde cree que va a estar la pelota y ya no puede corregir.
function tirar(u,i,c,M){
 const ax=axis(),F=flow(),H=bodyH(),v=250*tempo().slide,t=clamp((distance(u,b)-H*.25)/v,.04,.35),e=(rand()+rand()-1)*M.mide*H
 const x=b.x+c.vx/F*t-u.x,y=(b.y-u.y)/ax+c.vy/F*t,m=Math.hypot(x,y)||1;u.sx=(x*1-y/m*e)/m;u.sy=(y+x/m*e)/m;const n=Math.hypot(u.sx,u.sy)||1;u.sx/=n;u.sy/=n
 u.slide=glideTime();u.gano=u.paso=false;u.mete=0;u.hx=u.sx;u.hy=u.sy;u.quiteEn=clock+M.quite*(1.1+rand()*.6);if(u.red)stats.rivBar=(stats.rivBar||0)+1
 emit('slide',{red:u.red,won:false})
}
// El cuerpo del que conduce tapa la pelota: por atrás no se llega.
function tapada(x,y,w){
 const ax=axis(),dx=b.x-x,dy=(b.y-y)/ax,L=Math.hypot(dx,dy)||1,px=w.x-x,py=(w.y-y)/ax,t=(px*dx+py*dy)/L
 return t>bodyH()*.12&&t<L-bodyH()*.07&&Math.abs(px*dy-py*dx)/L<bodyH()*.1
}
// Desliza, toca o se queda en el piso.
function resbalar(u,i,dt){
 const k=clamp(u.slide/glideTime(),0,1),v=(66+242*k)*tempo().slide*dt,s=slideReach(),w=u.red?p:units[owner]
 u.slide=Math.max(0,u.slide-dt);u.x=enX(u,u.sx*v);u.y=enY(u,u.sy*v*axis());u.vel=0;u.running=false
 const suya=u.red?b.held:enemy&&!botPass&&owner>=0
 if(!u.gano&&!u.paso&&!keeperBall&&!wait&&!restart&&air<bodyH()*.35&&(suya&&lock<=0||!b.held&&!enemy&&!strike)){
  const hx=b.x-u.x-s*.5*u.sx,hy=(b.y-u.y)/axis()-s*.5*u.sy,finta2=u.red?finta>clock:(w?.finta||0)>clock
  if(Math.hypot(hx,hy)<s*(finta2?.28:.56)&&!(suya&&tapada(u.x,u.y,w))){
   // Misma regla que para la persona: de atrás o tarde, el que la lleva la salta.
   if(suya&&rand()>limpieza(u.sx,u.sy,u.red?{mx:p.v>20?p.vx/p.v:p.d,my:p.v>20?p.vy/p.v:p.dy,running:p.v>20}:w,1-k))u.paso=true;else{
   u.gano=true;if(u.red)stats.rivBarOk=(stats.rivBarOk||0)+1;puntear(u,i,u.sx,u.sy,430+rand()*330);emit('slide',{red:u.red,won:true})}}
 }
 if(!u.slide){if(u.gano)u.rise=riseTime()*1.2;else u.down=mente(u.red).piso}
}
// Se la saca de los pies sin quedársela: la pelota sale despedida y es de quien llegue.
function puntear(u,i,x,y,v){
 const h=talla(),F=flow(),n=Math.hypot(x,y)||1,suya=u.red?b.held:enemy&&!botPass
 if(suya){stats[u.red?'turnovers':'steals']++;record('rec',u.red,i);emit('steal',{red:u.red});if(!u.red)emit('cheer',{mood:'quite'})}
 // Al que se la sacan le cuesta un instante volver a tocarla: si no, la recupera en el mismo paso.
 if(suya){const w=units[u.red?selected:owner];if(w)w.clavado=Math.max(w.clavado||0,clock+.32)}
 if(flight!==null&&u.red)stats.turnovers++
 b.held=enemy=false;owner=-1;flight=botPass=null;chain=null;charge=-1;volley=false;units.forEach(z=>z.lead=null)
 const a=Math.atan2(y/n,x/n)+(rand()-.5)*.9;b.u=Math.cos(a)*v*F*h;b.v=Math.sin(a)*v*F*h;b.w=0;b.modo='';b.fin=null;strike=null
 touch(u.red,i);soltada(u.red,i);b.por.t=clock-.2;lock=.12
}
// Qué tan buena es una posición para rematar: cuánto arco se ve y si hay alguien tapando.
function valorTiro(q,red){
 const ax=axis(),H=bodyH(),dx=red?q.x-180:2580-q.x,dy=(q.y-780)/ax,m=mouth()/ax;if(dx<H*.15)return 0
 const ang=Math.atan2(dy+m,dx)-Math.atan2(dy-m,dx),g=Math.hypot(dx,dy);let v=clamp((ang*Math.pow(2*H/m,.55)-.3)/.72,0,1)
 for(const z of units){if(z.red===red)continue;const zx=red?q.x-z.x:z.x-q.x,zy=(z.y-q.y)/ax,t=(zx*dx-zy*dy)/g;if(t>H*.2&&t<H*3&&Math.abs(zx*-dy-zy*dx)/g<H*.3)v-=.2}
 return Math.max(0,v)
}
// Compara a quién dársela. Devuelve el mejor compañero, cuánto vale y si conviene por arriba.
function mejorPase(from,red,ruido){
 const A=red?Momentos.apuro(true):0,u=units[from],H=bodyH(),dir=red?-1:1,S=juegoDe(red),yo=valorTiro(u,red);let r={id:-1,v:-9,long:false}
 units.forEach((z,j)=>{
  if(z.red!==red||j===from||z.coolPass>clock||z.slide>0||z.down>0)return
  const L=distance(u,z)/H,av=(z.x-u.x)*dir/H;if(L<.9||L>7.5||av<-3.2)return
  const bajo=riesgo(u,z,red),alto=L>2.6?riesgo(u,z,red,true)+.16-.3*(S.long-.4):9,long=alto<bajo&&bajo>.35
  const v=(.085+.05*A)*clamp(av,-3,5)+(clock<contra?.05*Math.max(0,av):0)+.34*aireDe(z,red)-(.75-.35*Math.min(0,A))*Math.min(alto,bajo)+.55*(valorTiro(z,red)-yo)+(S.pass-.5)*.3-.03*Math.max(0,L-3)+(rand()-.5)*ruido
  if(v>r.v)r={id:j,v,long}
 })
 return r
}
// Por dónde salir jugando: el rumbo con más aire que igual acerca al arco. lat: cuánto mira los costados.
function rumbo(u,red,reac=.2){
 const ax=axis(),H=bodyH(),dir=red?-1:1,gx=red?180:2580,a0=Math.atan2((780-u.y)/ax,gx+dir*-40-u.x);let best=-9,z={x:dir,y:0,aire:1}
 for(const g of [0,.4,-.4,.85,-.85,1.35,-1.35]){
  const a=a0+g,x=Math.cos(a),y=Math.sin(a);let libre=2.4
  for(const v of units){if(v.red===red||v.slide>0||v.down>0)continue;const dx=(v.x-u.x)/H,dy=(v.y-u.y)/ax/H,t=dx*x+dy*y;if(t<-.2||t>2.6)continue;const s=Math.abs(dx*y-dy*x);if(s<.75)libre=Math.min(libre,Math.max(0,t)+s*1.1)}
  const py=u.y+y*H*1.3*ax,px=u.x+x*H*1.3,fuera=(py<290||py>1270?.8:0)+(px<235||px>2525?1:0),sigue=.22*((u.hx||0)*x+(u.hy||0)*y)
  const v=libre*.62+Math.cos(g)*.95+sigue-fuera;if(v>best){best=v;z={x,y,aire:libre}}
 }
 return z
}
// Desmarque: mientras uno conduce, alguno de los de arriba pica al espacio. En contraataque, dos.
function desmarcar(red){
 if(clock<turno.pica)return
 const dir=red?-1:1,H=bodyH(),yo=red?owner:selected,M=mente(red);turno.pica=clock+(clock<contra?.45:Math.min(1.1,6.6/count()))+rand()*.5
 if(rand()>M.pique+.3*Math.max(0,Momentos.apuro(red)*red))return
 let best=.15,id=-1
 units.forEach((u,i)=>{
  if(u.red!==red||i===yo||(u.pica||0)>clock||(u.sta??1)<.25||i%count()<lines()[0])return
  const av=(u.x-b.x)*dir/H,L=distance(u,b)/H;if(av<(clock<contra?-2.8:-1.4)||L>6||(u.x-1380)*dir>930)return
  const q={x:clamp(u.x+dir*H*1.8,250,2510),y:u.y},v=aireDe(q,red)*.8+valorTiro(q,red)*.5-riesgo(b,q,red)*.4+rand()*.3;if(v>best){best=v;id=i}
 })
 if(id<0)return
 const u=units[id];u.pica=clock+1.3;u.px=1*dir;u.py=clamp((780-u.y)/900,-.45,.45);u.planAt=0
}
function plan(u,i,attack,dir,press){
 const rank=i%(count()),wing=Math.abs(u.homeY-780)>300,cerco=Math.min(1,1.25/pitch) // con once hay más gente: cierra solo el que está de verdad cerca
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
 if(!attack&&back&&Math.abs(b.x-x)<415*cerco&&Math.abs(b.y-y)<205*cerco){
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
// Piloto del local para IA contra IA y simulaciones. Juega como una persona razonable: ve tarde, decide cada tanto,
// apunta con el dedo y no con regla, y usa los mismos botones. No conoce lo que va a hacer el rival.
let piloto={}
function coach(dt){
 if(!started){started=true;botAt=clock+.23}
 const H=bodyH(),ax=axis(),P=piloto,va=(x,y,run)=>{const m=Math.hypot(x,y)||1;bot={x:x/m,y:y/m,run:!!run&&(units[selected]?.sta??1)>.18}}
 if(!b.held){P.tengo=0;P.carga=0}
 if(keeperBall||!squad){bot={x:0,y:0,run:false};return}
 if(b.held){
  if(!P.tengo){P.tengo=1;botAt=clock+.22+rand()*.2;P.d=null}
  if(P.carga){bot={x:.8,y:P.palo,run:false};if(charge>=P.carga){P.carga=0;release();botAt=clock+.5}return}
  if(clock>=botAt){
   botAt=clock+.28+rand()*.22
   const u=units[selected],cerca=distance(units[nearest(true)],p)/H,tiro=valorTiro(u,false),q=mejorPase(selected,false,.36),apuro=clamp((1.35-cerca)/.9,0,1)
   P.d=rumbo(u,false);P.corre=cerca>1.1||P.d.aire>1.6
   const llevar=.3+.14*Math.min(2,P.d.aire)-apuro*.34
   if(tiro>.45&&tiro*1.05+(rand()-.5)*.3>Math.max(llevar,q.v)*.9+.12){P.carga=.24+rand()*.48;P.palo=(rand()<.68?(keepers[1]>780?-1:1):(rand()<.5?-1:1))*(.3+rand()*.6);charge=0;bot={x:.8,y:P.palo,run:false};return}
   if(q.id>=0&&q.v+(rand()-.5)*.24>llevar){
    // Apunta con la palanca, con unos grados de error; el juego elige receptor como con cualquier persona.
    const z=units[q.id],a=Math.atan2((z.y-p.y)/ax,z.x-p.x)+(rand()+rand()-1)*.2,o={x:Math.cos(a),y:Math.sin(a),manual:true}
    pass(q.long,o,-1,{space:!q.long&&(z.pica||0)>clock&&rand()<.7});if(!b.held){P.tengo=0;return}
   }
   if(cerca<.8&&rand()<.22)gambeta()
  }
  P.d??=rumbo(units[selected],false);va(P.d.x,P.d.y,P.corre);return
 }
 if(flight!==null){bot={x:0,y:0,run:false};return}
 if(enemy&&!botPass&&owner>=0){
  // Sin la pelota: se pone entre el rival y el arco y mete cuando lo tiene a mano.
  const c=loQueVe(.26),d=distance(p,b)/H,gx=180-c.x,gy=(780-c.y)/ax,g=Math.hypot(gx,gy)||1,t=Math.min(.6,d*.35),aire=d>1.2?H*.3:H*.16
  if(clock>=(P.mete||0)&&d<1.25){P.mete=clock+.35+rand()*.5;if(d<.5)quite();else if(d>.6&&cool<=0&&rand()<.2)tackle()}
  va(c.x+c.vx/flow()*t+gx/g*aire-p.x,(c.y-p.y)/ax+c.vy/flow()*t+gy/g*aire,d>.7);return
 }
 const q=encuentro(p,CONTROL.sprint*tempo().sprint*.9),dx=q.x-p.x,dy=(q.y-p.y)/ax
 if(Math.hypot(dx,dy)<6)bot={x:0,y:0,run:false};else va(dx,dy,true)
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
