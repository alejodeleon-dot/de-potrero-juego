// Dónde se dibuja la pelota en las cámaras desde atrás, y cómo se acomoda el que patea una pelota quieta. Única global: PelotaV. Solo dibujo: nunca escribe en el juego.
// Por qué existe: mirando desde atrás, medio cuerpo hacia adelante en el pasto es medio cuerpo hacia arriba en la pantalla. La cuenta está bien, pero una pelota
// a la altura de la mano se lee en la mano. Acá se la acerca a los pies del que la lleva, y el corrimiento entra y sale de a poco: nunca salta.
// Medidas en alturas de jugador (h) tal como se lo ve en la pantalla; las del pateador, en alturas sobre la cancha.
const PelotaV=(()=>{
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mez=(a,b,k)=>a+(b-a)*k,su=t=>{t=lim(t,0,1);return t*t*(3-2*t)}
// TOPE: lo más que se aparta la pelota de los pies hacia el fondo, hacia el que mira y a los costados (suelta y a punto de pegarle). PIE: cuánto asoma al lado del botín cuando la tapa el cuerpo.
const TOPE={fondo:.145,cerca:.34,lado:.5,pega:.3},PIE=.115,CENTRO=11/26/8
const junta=(x,m)=>Math.sign(x)*m*(1-Math.exp(-Math.abs(x)/m))
let D=[0,0],lado=1,carga=0,mira=null,T=null,G=null,previa=null,ultima={x:0,y:0,h:1,id:null,orden:0}
function soltar(){D=[0,0];carga=0;mira=null;T=G=null}
// Al patear, la pelota sale desde el botín: el primer cuadro todavía está ahí y en siete centésimas alcanza a la de verdad, que ya viaja.
on('kick',d=>{if(d.kind==='shot'||d.kind==='pass'||d.kind==='long')G={t:0}})
const alto=(C,y)=>C.Hpx*C.z*C.fila(y)
// Quién la tiene, o quién está por recibirla, y cuánto le corresponde ya (0 a 1).
function duenio(C,actors){
 if(match?.phase==='penales'||restart||keeperBall||wait>0||regreso>0)return null
 const de=id=>actors.find(a=>a.id===id&&!a.goal);let a=null,w=1
 if(b.held)a=de(selected);else if(enemy&&!botPass)a=de(owner)
 else{const to=flight!==null?flight:botPass?.to;a=to===undefined||to===null?null:de(to);if(a)w=1-su((Math.hypot(b.x-a.wx,(b.y-a.wy)/axis())/C.H-.35)/.8)}
 return a&&w>0?[a,w*(1-su((air/C.H-.25)/.5))]:null
}
// Recibe dónde cae la pelota en la pantalla y devuelve dónde dibujarla.
function paso(C,dt,actors,bx,by){
 const q=duenio(C,actors),nueva=!C.conPelota,k=t=>nueva?1:1-Math.exp(-dt/t);C.conPelota=true;let meta=[0,0],h=alto(C,by)
 carga+=((b.held&&(charge>=0||queued)?1:0)-carga)*k(.05)
 if(q){const [a,w]=q;h=alto(C,a.y);const x=(bx-a.x)/h,y=(by-a.y)/h;if(mira!==a.id){mira=a.id;lado=Math.sign(x)||lado}else if(x*lado<-.07)lado=-lado
  const hondo=su((-y-Math.abs(x)*.45)/.14),X=junta(x,mez(TOPE.lado,TOPE.pega,carga)),asoma=lado*Math.max(PIE,X*lado)
  meta=[w*(mez(X,asoma,hondo)-x),w*(junta(y,y<0?TOPE.fondo:TOPE.cerca)-y)]}else mira=null
 // Mientras la lleva, el corrimiento la acompaña casi sin demora; al soltarla se desarma en un décimo de segundo, con la pelota ya en viaje.
 const g=k(q?.[1]>.9?.035:.1);D=[D[0]+(meta[0]-D[0])*g,D[1]+(meta[1]-D[1])*g]
 // Si llega de golpe muy alta (la robó, la bajó) no se espera: nunca se la ve a la altura de la cadera del que ya la lleva.
 if(q&&q[1]>.9){const y=(by-q[0].y)/h,t=-TOPE.fondo-.05;if(y+D[1]<t)D[1]+=(t-y-D[1])*Math.max(g,k(.02))}
 let X=bx+D[0]*h,Y=by+D[1]*h,vuela=1

 if(G){if(!T&&previa){const a=actors.find(z=>z.id===previa.id);if(a&&G.t<.07){let [x,y]=previa.d;const m=Math.hypot(x,y),z=m>.2?.2/m:1,s=su(G.t/.07);X=mez(a.x+x*z*previa.h,X,s);Y=mez(a.y+y*z*previa.h,Y,s);vuela=s;G.t+=dt}else G=null}else G=null}
 if(T&&T.sale!==undefined&&T.sale<.12){const s=su(T.sale/.12),[x,y]=C.pr(...T.b);X=mez(x,X,s);Y=mez(y,Y,s);vuela=s}
 if(q&&q[1]>.9)previa={id:q[0].id,d:[(X-q[0].x)/h,(Y-q[0].y)/h],h};else if(!G)previa=null
 ultima={x:X,y:Y,h,id:q&&q[1]>.9?q[0].id:null,orden:Y,vuela};return ultima
}
// ---- Pelota quieta. El que patea espera atrás y al costado, toma carrera y llega al botín justo. de y a: [costado, atrás] respecto de la pelota.
const CARRERA={penal:{de:[-.62,.29],a:[-.11,.2],dura:.36},corner:{de:[.5,.12],a:[.19,.06],dura:.12},arco:{de:[-.5,.32],a:[-.11,.2],dura:.12}}
function patea(C,dt,actors){
 const pens=match?.phase==='penales'?match.pens:null,r=restart&&!/ateral/.test(restart.type)&&restart.phase!=='afuera'?restart:null
 if(pens){
  const clave='penal'+pens.turn;if(T?.clave!==clave)T={clave,tipo:'penal',id:pens.kicker,b:C.uv(viewX((pens.red?180:2580)-(pens.red?-1:1)*penSpot()),viewY(780)),s:0,k:1,fase:0}
  if(pens.stage==='acomodo'||pens.stage==='apuntar'){if(charge>=0)T.s=Math.min(1,T.s+dt/CARRERA.penal.dura);else T.s=Math.max(0,T.s-dt*4)}
  else if(pens.stage==='carrera')T.s=Math.max(T.s,lim((pens.t-.14)/.46,0,1))
  else if(T.sale===undefined){T.sale=T.s>.97?9:0;T.hit=clock}else T.sale+=dt
 }else if(r){
  const corner=/rner/.test(r.type),clave=r.type+r.x+'/'+r.y+r.red;if(T?.clave!==clave)T={clave,tipo:corner?'corner':'arco',id:corner?r.id:100+ +r.red,b:C.uv(viewX(r.x),viewY(r.y)),s:0,k:0,fase:0}
  if(r.listo)T.k=Math.min(1,T.k+dt/.45)
 }else if(T){if(T.tipo==='penal'||!T.k){T=null;return}if(T.sale===undefined){T.sale=0;T.hit=clock;T.k0=T.k}else T.sale+=dt;if(T.sale>.3)T.k=Math.max(0,T.k-dt/.4)}
 if(!T)return
 if(T.sale!==undefined)T.s=Math.min(1,T.s+dt/.06)
 const a=actors.find(z=>z.id===T.id);if(!a)return
 // En el córner viene desde afuera: el costado es el de la línea. En los demás, del lado del pie que le pega.
 const q=CARRERA[T.tipo],l=T.tipo==='corner'?Math.sign(T.b[0])||1:1,e=T.s,off=[l*mez(q.de[0],q.a[0],e),-mez(q.de[1],q.a[1],e)],[u0,v0]=C.uv(viewX(a.wx),viewY(a.wy)),K=su(T.k),u=mez(u0,T.b[0]+off[0]*C.H,K),v=mez(v0,T.b[1]+off[1]*C.H,K)
 const du=T.u===undefined?0:u-T.u,dv=T.v===undefined?0:v-T.v,m=Math.hypot(du,dv);T.u=u;T.v=v
 // Mira a la pelota mientras espera y al arco cuando le pega; si vuelve a su lugar, mira para donde va.
 let mu=T.b[0]-u,mv=T.b[1]-v;const n0=Math.hypot(mu,mv)||1;mu/=n0;mv/=n0;if(T.tipo!=='corner'){mu*=1-.75*e;mv=Math.max(mv,.4+.6*e)}const n=Math.hypot(mu,mv)||1,s=viewSign()*C.s,anda=dt>0&&m>C.H*.25*dt&&m<C.H
 if(anda)T.fase+=2*Math.PI*m/(C.H*.95)
 if(K>.02){const [x,y]=C.pr(u,v);a.x=x;a.y=y;a.k=C.fila(y)
  const hit=T.hit===undefined?0:Math.max(0,TIMES.kick-(clock-T.hit));a.actua={hx:mv/n*s,hy:mu/n*s,running:anda&&!hit,vel:anda&&!hit?330:0,phase:T.fase,hit,wind:T.tipo==='penal'&&charge>=0&&e>.75?.35+.65*charge:0}}
}
return {paso,patea,soltar,TOPE,CENTRO,CARRERA,get ultima(){return ultima},get pateador(){return T}}
})()
