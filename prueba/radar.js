// Radar táctico de las cámaras desde atrás: la cancha entera en chico, con el mismo arriba que la pantalla. Única global: Radar.
// Ocupa el lugar del minimapa (el lienzo #map) y lo devuelve tal cual cuando se vuelve a la cámara de costado. Solo lee el juego.
// Ver, tamaño, transparencia y flechas viven en CamaraV.pref().radar: se guardan con los ajustes, no con el club.
const Radar=(()=>{
const PROPIO='#35e0d6',RIVAL='#ff6a52',YO='#ffdc31'
let puesto='',tapa=1,cuenta=1,hayCartel=false,cruza=false
// ---- El dibujo, separado del partido: la pantalla de cámara muestra este mismo en chico.
// d: {W,H de la cancha en la unidad de la vista, pts:[[u,v,tipo,ángulo]], ve:[[u,v]...] lo que entra en la pantalla}. u a la derecha y v al fondo, desde el medio.
function pintar(g,w,h,d){
 const m=Math.max(3,w*.045),k=Math.min((w-2*m)/d.W,(h-2*m)/d.H),X=u=>w/2+u*k,Y=v=>h/2-v*k,L=Math.max(1,w/80),area=d.area||[d.W*.42,d.H*.12],r=w*.046
 g.clearRect(0,0,w,h);g.beginPath();if(g.roundRect)g.roundRect(0,0,w,h,w*.085);else g.rect(0,0,w,h);g.fillStyle='#123f33b8';g.fill()
 g.save();g.beginPath();g.rect(X(-d.W/2),Y(d.H/2),d.W*k,d.H*k);g.clip();g.fillStyle='#ffffff10';for(let i=0;i<8;i+=2)g.fillRect(0,Y(d.H/2-i*d.H/8),w,d.H/8*k+.5)
 // Lo que se está viendo ahora en la pantalla, más claro que el resto.
 if(d.ve){g.beginPath();d.ve.forEach(([u,v],i)=>i?g.lineTo(X(u),Y(v)):g.moveTo(X(u),Y(v)));g.closePath();g.fillStyle='#ffffff26';g.fill();g.strokeStyle='#ffffff8c';g.lineWidth=L;g.stroke()}
 g.restore();g.strokeStyle='#ffffffa6';g.lineWidth=L;g.strokeRect(X(-d.W/2),Y(d.H/2),d.W*k,d.H*k);g.beginPath();g.moveTo(X(-d.W/2),Y(0));g.lineTo(X(d.W/2),Y(0));g.stroke();g.beginPath();g.arc(X(0),Y(0),d.W*.13*k,0,7);g.stroke()
 for(const s of [-1,1])g.strokeRect(X(-area[0]/2),s>0?Y(d.H/2):Y(-d.H/2+area[1]),area[0]*k,area[1]*k)
 // El arco al que atacás, marcado: nunca hay duda de para dónde es.
 g.lineCap='round';g.strokeStyle=YO;g.lineWidth=L*2.6;const s=d.ataca||1;g.beginPath();g.moveTo(X(-d.W*.1),Y(s*d.H/2));g.lineTo(X(d.W*.1),Y(s*d.H/2));g.stroke()
 const punto=(u,v,R,f,o,a)=>{g.beginPath();g.arc(X(u),Y(v),R,0,7);g.fillStyle=f;g.fill();g.lineWidth=a||L*1.1;g.strokeStyle=o;g.stroke()}
 // El rival es rombo y los tuyos, redondos: se distinguen también sin ver bien los colores.
 const rombo=(u,v,R)=>{const x=X(u),y=Y(v);g.beginPath();g.moveTo(x,y-R);g.lineTo(x+R,y);g.lineTo(x,y+R);g.lineTo(x-R,y);g.closePath();g.fillStyle=RIVAL;g.fill();g.lineWidth=L*1.1;g.strokeStyle='#2c0d08';g.stroke()}
 for(const [u,v,t] of d.pts)if(t==='rival')rombo(u,v,r*1.16);else if(t==='mio')punto(u,v,r*.98,PROPIO,'#06302f')
 for(const [u,v,t,a] of d.pts)if(t==='yo'){const x=X(u),y=Y(v);if(a!==undefined){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(r*2.5,0);g.lineTo(r*1.1,-r);g.lineTo(r*1.1,r);g.closePath();g.fillStyle=YO;g.fill();g.restore()}punto(u,v,r*1.34,YO,'#1b1602',L*1.5)}
 for(const [u,v,t] of d.pts)if(t==='pelota')punto(u,v,r*.8,'#fff','#071018',L*1.5)
}
// ---- En el partido
// El lugar: pegado a la pausa, desde arriba. Si con el tamaño elegido pisa el marcador, baja hasta despejarlo.
function acomodar(){
 const el=$('#map'),P=CamaraV.pref().radar,bajo=document.body.classList.contains('pru-mira'),firma=[innerWidth,innerHeight,P.ver,P.tam,$('#board').offsetWidth,bajo,$('#estado').hidden].join();if(firma===puesto)return
 puesto=firma;document.body.classList.toggle('desde-atras',true);el.classList.toggle('sin',!P.ver);el.classList.toggle('radar',true);if(!P.ver){avisar();return}
 const alto=innerHeight>innerWidth,H=Math.round(Math.min((alto?bajo?90:124:112)*P.tam,innerHeight*(alto?.3:.5))),W=Math.round(H*.7),dpr=Math.min(2,self.devicePixelRatio||1)
 el.style.width=W+'px';el.style.height=H+'px';el.style.top='';el.width=W*dpr;el.height=H*dpr
 const b=$('#board').getBoundingClientRect(),r=el.getBoundingClientRect(),pr=$('#pru')?.getBoundingClientRect?.()
 const piso=bajo&&pr?.height?pr.bottom+6:r.left<b.right+6?b.bottom+6:0;if(piso)el.style.top=Math.round(piso)+'px'
 avisar()
}
// La caja en puntos del lienzo del partido. null: no está.
function caja(){if(!CamaraV.pref().radar.ver||!puesto)return null;const r=$('#map').getBoundingClientRect();return r.width?[r.left,r.top,r.right,r.bottom].map(v=>v/cssScale):null}
const avisar=()=>{if(E?.vertical)E.radar=caja()}
// Devuelve true si el mapa es suyo en este cuadro. Lo llama minimap() desde hud.js.
function manda(){
 if(!CamaraV.activa()||!E?.vertical){soltar();return false}
 acomodar();const el=$('#map'),P=CamaraV.pref().radar;if(!P.ver)return true
 const C=E,s=viewSign(),en=(x,y)=>C.uv(viewX(x),viewY(y)),pts=[],W=1140/C.ax
 units.forEach((u,i)=>{if(i!==selected)pts.push([...en(u.x,u.y),u.red?'rival':'mio'])});pts.push([...en(gloves[0].x,keepers[0]),'mio'],[...en(gloves[1].x,keepers[1]),'rival'])
 const [dx,dy]=C.gira(p.d*s,p.dy*s);pts.push([...en(p.x,p.y),'yo',Math.atan2(dy,dx)],[...en(b.x,b.y),'pelota'])
 const piso=Math.min(C.h,C.zona[3]+.02*C.h),ve=[[0,C.techo],[C.w,C.techo],[C.w,piso],[0,piso]].map(q=>C.inv(...q)),area=[2*bigBox()/C.ax,sizeOf().area]
 pintar(el.getContext('2d'),el.width,el.height,{W,H:2400,pts,ve,area,ataca:CamaraV.sentido()})
 // Si la pelota, el que manejás o el arco rival con su arquero quedan debajo, se aclara. Con un cartel que se cruza, se va hasta que termina.
 const q=C.radar;let encima=false;if(q){const m=mouth(),L=[[-m,sizeOf().bar],[m,0]].map(([y,z])=>C.ver(viewX(2580),viewY(780+y),z)),x0=Math.max(q[0],Math.min(L[0][0],L[1][0])),x1=Math.min(q[2],Math.max(L[0][0],L[1][0])),y0=Math.max(q[1],L[0][1]),y1=Math.min(q[3],L[1][1]);encima=b.x>1500&&!enemy&&x1-x0>.2*Math.abs(L[1][0]-L[0][0])&&y1>y0}
 const cartel=$('#banner'),sale=cartel.classList.contains('show')&&!PruebaCam.activo;if(sale!==hayCartel){hayCartel=sale;if(sale){const a=cartel.getBoundingClientRect(),e=el.getBoundingClientRect();cruza=a.right>e.left&&a.left<e.right&&a.bottom>e.top&&a.top<e.bottom}else cruza=false}
 if(q){const t=C.Hpx*C.z*.8;for(const a of [p,b]){const [x,y]=C.ver(viewX(a.x),viewY(a.y));if(x>q[0]-8&&x<q[2]+8&&y>q[1]&&y-t<q[3])encima=true}}
 tapa+=((cruza?0:encima?.3:1)-tapa)*(cruza?.4:.16);const o=(P.opaco*tapa).toFixed(2);if(el.style.opacity!==o)el.style.opacity=o
 return true
}
function soltar(){
 const el=$('#map'),ver=CamaraV.pref().radar.ver;if(puesto){puesto='';document.body.classList.toggle('desde-atras',false);el.classList.toggle('radar',false);for(const k of ['width','height','top','opacity'])el.style[k]='';el.width=300;el.height=156}
 if(cuenta!==+ver){cuenta=+ver;el.classList.toggle('sin',!ver)}
}
return {pintar,manda,caja}
})()
