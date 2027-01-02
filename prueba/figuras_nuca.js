'use strict'
// Futbolistas · la cabeza vista de atrás: nuca y tres cuartos de espalda, con el mismo peinado, orejas y piel que de frente (figuras_rostro.js).
// FIG.Nuca(H, ap, 'espalda' | 'atras'). En 'atras' la cara mira a la derecha y se aleja: asoman el pómulo, la mandíbula y una sola oreja.
;(F=>{
const R=F.Rostro;if(!R)return
const ESC=.695,CALMA={gr:0,as:0}
function dibuja(H,ap,v){const r=R.rasgos(ap),M=R.piel(r.piel),K=R.medidas(r,'espalda',CALMA),Pe=R.pelo(r.vello||r.tinte),pe=R.Pelo?.de(r),me=v==='atras'
 K.M=M;K.Pe=Pe;K.mini=true;K.nuca=true;K.vincha=r.vincha
 if(me){const q=p=>{const z=[p[0]*.9-(p[0]>0?10:5),p[1]];if(p[2]===0)z[2]=0;return z},P0=K.P;K.craneo=K.craneo.map(q);K.cara=K.cara.map(q);K.P=l=>P0(l).map(q)}
 // La mandíbula de atrás se mete: se ve la nuca y no un óvalo sin cara.
 const c=K.craneo,lo=me?[[50,-96],[36,-78],[8,-68],[-26,-68],[-46,-80],[-64,-100]]:[[60,-98],[42,-78],[18,-67],[-18,-67],[-42,-78],[-60,-98]],sil=[...c,...lo]
 const oreja=(x,y,s,k=1)=>{const q=l=>l.map(p=>[x+p[0]*s*k,y+p[1]*k,...(p[2]===0?[0]:[])]);H.pieza({m:M,p:q([[10,-17],[4,-26],[-7,-25],[-13,-12],[-11,3],[-6,15],[1,23],[8,17],[10,5]]),dentro:[{p:q([[-4,-32],[16,-32],[16,30],[-1,26],[3,0]]),f:M.s}]},6)}
 if(me){// De atrás solo asoma la barba que cubre la mandíbula: el candado, la perilla y los bigotes quedan del otro lado. La de tres días es apenas una sombra.
  const barba=({corta:.55,completa:.8,larga:.85,tres_dias:.2,bigoteSombra:.2})[r.barba]||0,p=[[18,-206],[46,-204],[62,-192],[68,-172],[67,-156],[77,-140],[76,-122],[67,-104],[64,-84],[56,-64],[40,-54],[12,-58],[0,-110]].map(q=>[q[0],K.Y(q[1])])
  H.pieza({m:M,p,dentro:[{p:[[-10,-120],[46,-124],[54,-92],[70,-78],[60,-40],[-10,-40]],f:M.s},barba&&{p:[[-10,-118],[52,-118],[66,-96],[90,-92],[70,-40],[-10,-40]],f:F.tinte(M.s,Pe.t,barba)}].filter(Boolean)},8.5)}
 else{oreja(-76,K.oreja[1],1);oreja(76,K.oreja[1],-1)}
 H.pieza({m:M,p:sil,dentro:[{p:[[-110,-104],[-30,-88],[0,-84],[30,-88],[110,-104],[110,-30],[-110,-30]],f:M.s}]},8.5)
 // Con el pelo largo la oreja queda debajo, como de frente.
 const tapada=r.peinado==='melena'||r.peinado==='rulosLargos'
 if(me&&tapada)oreja(48,K.oreja[1]+2,-1,1.12)
 if(pe){pe.frente(H,K,r)
  // Costados rapados: de atrás el pelo baja esfumado hasta la nuca; con tres pasos se lee como corte y no como piel.
  if(H.lados){const n=K.P([[-78,-176],[-79,-150],[-74,-120],[-62,-100],[-46,-86,0],[-20,-79],[0,-78],[20,-79],[46,-86,0],[62,-100],[74,-120],[79,-150],[78,-176]]);H.ops.push({c:H.dibuja(n,.33)});const t=(a,u)=>H.mancha([[-130,a+8,0],[0,a,0],[130,a+8,0],[130,-60,0],[-130,-60,0]],F.tinte(M.s,F.claridad(Pe.b)>.42?Pe.p:Pe.t,u));t(-170,.68);t(-142,.56);t(-117,.42);t(-97,.26);H.ops.push({c:0})}}
 if(me&&!tapada)oreja(48,K.oreja[1]+2,-1,1.12)
 if(pe?.encima)pe.encima(H,K,r);if(r.vincha&&R.Pelo)R.Pelo.vincha(H,K,r.vincha)}
F.Nuca=(H,ap,v)=>{const m=H.mini,n=H.ops.length,ra=H.raya,it=H.interior,f=H.fuera;H.mini=true;H.fuera=8.5;{const e=R.PEINADOS?.[R.rasgos(ap).peinado];H.lados=!!(e&&(e.lados||e.rapa)&&!e.tren)};H.raya=(P,w,...z)=>ra.call(H,P,w*ESC,...z);H.interior=q=>it.call(H,q&&q.pincel?{...q,w:q.w*ESC}:q)
 try{H.con([ESC,0,0,ESC,0,0],()=>dibuja(H,ap,v))}finally{delete H.raya;delete H.interior;H.mini=m;H.fuera=f;for(let i=n;i<H.ops.length;i++)if(H.ops[i].s)H.ops[i].w*=ESC}}
})(FIG)
