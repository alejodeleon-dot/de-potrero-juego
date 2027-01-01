// Futbolistas ilustrados · 3 de 4 · cabeza: cráneo, orejas, nariz, ojos, boca, barba y pelo, cada cosa por separado.
// Origen: la articulación del cuello. Mentón cerca de y=+10, ojos en y=-62, coronilla en y=-132. Mirando a la derecha.
;(F=>{
const {mez,entre,mat,tinte}=F,T=(p,x,y)=>p.map(q=>q[2]===0?[q[0]+x,q[1]+y,0]:[q[0]+x,q[1]+y])
// lar: largo de la cara · jx, jy: esquina de la mandíbula · men: ancho del mentón · pom: pómulo · fre: frente · hun: mejilla hundida
F.CARAS={
 alargado:{n:'Alargado',lar:8,jx:1,jy:3,men:0,pom:0,fre:-1,hun:.6},
 cuadrado:{n:'Cuadrado',lar:0,jx:-7,jy:8,men:7,pom:1,fre:1,hun:.2},
 triangular:{n:'Triangular',lar:2,jx:6,jy:-7,men:-5,pom:3,fre:2,hun:.5},
 ovalado:{n:'Ovalado',lar:1,jx:2,jy:0,men:1,pom:0,fre:0,hun:0},
 robusta:{n:'Mandíbula robusta',lar:6,jx:-9,jy:9,men:10,pom:0,fre:-1,hun:.3},
 fino:{n:'Mentón fino',lar:5,jx:5,jy:-3,men:-8,pom:1,fre:0,hun:.4},
 pomulos:{n:'Pómulos marcados',lar:3,jx:2,jy:0,men:-1,pom:5,fre:-1,hun:1}}
// lar: largo · sal: cuánto sale la punta · an: ancho de aletas · cab: caballete · pun: punta (+ cae, - respingada)
F.NARICES={recta:{n:'Recta',lar:0,sal:0,an:0,cab:0,pun:0},aguilena:{n:'Aguileña',lar:4,sal:3,an:0,cab:4,pun:3},ancha:{n:'Ancha',lar:-1,sal:1,an:5,cab:0,pun:0},corta:{n:'Corta',lar:-7,sal:0,an:1,cab:-1,pun:-3},larga:{n:'Larga',lar:7,sal:4,an:1,cab:1,pun:1},quebrada:{n:'Quebrada',lar:2,sal:1,an:3,cab:2.5,pun:0,q:1}}
F.BOCAS={fina:{n:'Fina',lab:.3,an:0},media:{n:'Media',lab:.7,an:0},carnosa:{n:'Carnosa',lab:1.25,an:1},ancha:{n:'Ancha',lab:.6,an:4}}
F.OJOS={normal:{n:'Normal',al:1,an:1,inc:0},rasgado:{n:'Rasgado',al:.78,an:1.06,inc:2},grande:{n:'Grande',al:1.16,an:1.03,inc:0},caido:{n:'Caído',al:.9,an:1.02,inc:-2.4},hundido:{n:'Hundido',al:.84,an:.96,inc:.6}}
F.CEJAS={gruesa:{n:'Gruesa',g:1.25,arc:0},recta:{n:'Recta',g:1,arc:-1.5},arqueada:{n:'Arqueada',g:.95,arc:3},fina:{n:'Fina',g:.68,arc:1}}
// ci, ce: la ceja sube o baja por dentro y por fuera · ab: abertura · in: párpado de abajo · m: mirada · boca: [comisura, abre arriba, abre abajo, ancho, dientes]
F.GESTOS={
 neutral:{n:'Neutral',ci:0,ce:0,ab:1,in:0,m:[1,0],b:[0,0,0,0,0]},
 concentrado:{n:'Concentrado',ci:3.4,ce:-.5,ab:.8,in:1.6,m:[2,.3],b:[.6,0,0,-2,0],pr:1},
 competitivo:{n:'Competitivo',ci:4.6,ce:-3,ab:.84,in:1.2,m:[2,0],b:[-1.6,0,0,1,0],me:1},
 seguro:{n:'Seguro',ci:.6,ce:-3.4,ab:.86,in:1,m:[2,0],b:[-4,0,0,2,0],me:1},
 alegre:{n:'Alegre',ci:-2,ce:-2,ab:.92,in:2.6,m:[1,0],b:[-4.6,2,9,4,1],ch:1},
 sonrisa:{n:'Sonrisa',ci:-1,ce:-1,ab:.95,in:1.8,m:[1,0],b:[-4.4,0,0,3,0],ch:1},
 enojo:{n:'Enojo',ci:6.6,ce:-3.4,ab:.86,in:2,m:[2,.4],b:[3,1.5,5,1,2],en:1},
 frustracion:{n:'Frustración',ci:-3.4,ce:3.4,ab:.6,in:1.6,m:[0,2.2],b:[4,0,0,-1,0],en:.4},
 sorpresa:{n:'Sorpresa',ci:-6.5,ce:-6.5,ab:1.26,in:-1,m:[1,0],b:[1,4,11,-7,0]},
 celebracion:{n:'Celebración',ci:-2.6,ce:-3.4,ab:.5,in:4.2,m:[1,-.5],b:[-5,5,19,4,1],ch:1}}
const linea=(H,p,w,f,a,b)=>H.raya(p,w,f,a,b)
function oreja(H,x,y,k,M,g=0){const s=(p)=>p.map(q=>{const c=Math.cos(g),n=Math.sin(g);return [x+(q[0]*c-q[1]*n)*k,y+(q[0]*n+q[1]*c)*k]})
 H.pieza({m:M,p:s([[7,-7],[4,-15],[-4,-17.5],[-11,-12],[-12,-2],[-8,8],[-4,15],[2,16],[6,9]]),dentro:[{p:s([[-3,-12],[3,-10],[4,-3],[0,3],[1,9],[-3,10],[-4,2],[-7,-5]]),f:M.s},{p:s([[-2,-7],[2,-5],[1,0],[-3,1],[-4,-4]]),f:M.p},{pincel:s([[-10,0],[-10,-10],[-4,-15]]),w:2.6*k,f:M.l}]},3.6)
 linea(H,s([[2,-12],[-4,-13.5],[-8,-8],[-7,0],[-3,5]]),2.2,M.t,.1,.05)}
function ojo(H,x,y,w,h,K,o){const {ab,inn,mx,my,iris,ink,M,lejos,inc}=o,a=h*ab,p=[[x-w,y+1.4-inc*.3],[x-w*.5,y-a*.86],[x+w*.14,y-a],[x+w*.74,y-a*.62],[x+w,y-.4-inc*.5],[x+w*.55,y+h*.52-inn*.6],[x-w*.2,y+h*.66-inn*.8]]
 const d=H.dibuja(p);H.ops.push({d,f:'#fdfcf7'});H.ops.push({c:d})
 const ix=x+mx*(lejos?.75:1)+(lejos?-.4:.8),iy=y-.8+my,r=lejos?[h*.66,h*.84]:[h*.8,h*.86],cir=(rx,ry,cx=ix,cy=iy)=>[[cx-rx,cy],[cx-rx*.71,cy-ry*.71],[cx,cy-ry],[cx+rx*.71,cy-ry*.71],[cx+rx,cy],[cx+rx*.71,cy+ry*.71],[cx,cy+ry],[cx-rx*.71,cy+ry*.71]]
 H.mancha(cir(r[0]+1,r[1]+1),tinte(iris,'#140a0a',.62));H.mancha(cir(r[0],r[1]),iris);H.mancha([[ix-r[0],iy+1],[ix,iy+r[1]*.2],[ix+r[0],iy+1],[ix+r[0]*.6,iy+r[1]*.8],[ix-r[0]*.6,iy+r[1]*.8]],tinte(iris,'#ffd9a0',.3));H.mancha(cir(r[0]*.5,r[1]*.52),'#1a1012')
 H.mancha(cir(1.7,1.9,ix+r[0]*.42,iy-r[1]*.42),'#ffffff')
 H.mancha([[x-w-2,y-a-6],[x+w+2,y-a-6],[x+w+2,y-a*.3],[x+w*.3,y-a*.52],[x-w*.4,y-a*.42],[x-w-2,y+1]],'#40304a',.26);H.ops.push({c:0})
 // Párpado de arriba grueso, de abajo fino
 linea(H,[[x-w-1.2,y+2.2-inc*.3],[x-w*.5,y-a*.9],[x+w*.14,y-a*1.04],[x+w*.74,y-a*.66],[x+w+1.4,y+.4-inc*.5]],lejos?3.5:4,ink,.35,.3);linea(H,[[x-w*.72,y+h*.42-inn*.7],[x-w*.1,y+h*.68-inn*.8],[x+w*.6,y+h*.5-inn*.6]],1.8,M.t,.1,.1)
 linea(H,[[x-w*.84,y-a*.86-2.4],[x-w*.1,y-a*1.05-4],[x+w*.72,y-a*.8-2.4]],1.9,M.p,.1,.05)}
function ceja(H,pts,g,f){const A=[],B=[];for(const [x,y,w] of pts){A.push([x,y-w*g]);B.push([x,y+w*g*.72])}A[0][2]=0;B[0][2]=0;const L=A.length-1;A[L][2]=0;H.mancha([...A,...B.reverse()],f)}
function boca(H,x0,x1,y,e,k,M,o){const [co,ar,ba,an,di]=e.b,a=x0-an*.6-k.an*.5,b=x1+an*.4+k.an*.4,m=mez(a,b,.54),lab=k.lab,rojo=tinte(M.b,'#a8323a',.34)
 if(ba<2){const c=[[a,y+co*.9],[mez(a,b,.28),y+.9-co*.1],[m,y-.3-co*.14],[mez(a,b,.78),y+.7-co*.1],[b,y+co*.75]]
  if(lab>.25){H.mancha([[a+3,y+co*.5],[mez(a,b,.34),y-1.6*lab-1],[m,y-1.1*lab-.6],[mez(a,b,.74),y-1.6*lab-1],[b-2,y+co*.4],[m,y+.6]],rojo,.75);H.mancha([[a+4,y+co*.4+.6],[m,y-.4],[b-3,y+co*.4+.5],[mez(a,b,.74),y+3.4*lab+1],[m,y+4.4*lab+1],[mez(a,b,.32),y+3.4*lab+1]],rojo,.62)}
  linea(H,c,e.pr?4:3.3,M.t,.35,.3);linea(H,[[mez(a,b,.3),y+6.4+lab*2],[m,y+7.6+lab*2],[mez(a,b,.74),y+6.2+lab*2]],2.6,M.s,.1,.1)
  linea(H,[[a-1.4,y+co*.9-3.4],[a-.6,y+co*.9+1],[a-1,y+co*.9+3.6]],2,M.p,.2,.1)
  if(e.me)linea(H,[[b+1.4,y+co*.75-3],[b+2,y+co*.75+.6]],1.9,M.p,.3,.1);return}
 const p=[[a,y+co*.8,0],[mez(a,b,.3),y-ar*.7-1],[m,y-ar*.55-.4],[mez(a,b,.76),y-ar*.7-1],[b,y+co*.7,0],[mez(a,b,.82),y+ba*.66],[m,y+ba],[mez(a,b,.22),y+ba*.7]]
 H.pieza({m:{...M,b:'#4c1519',t:M.t},p,dentro:[di===2?{p:[[a-3,y-ar-4],[b+3,y-ar-4],[b+3,y+ba+3],[a-3,y+ba+3]],f:'#fbf7ec'}:{p:[[mez(a,b,.18),y+ba*1.2],[m,y+ba*.55],[mez(a,b,.84),y+ba*1.2]],f:'#c6505a'},di===1?{p:[[a-2,y-ar-5,0],[b+2,y-ar-5,0],[b,y+ba*.14,0],[m,y+ba*.24+1.4],[a,y+ba*.14,0]],f:'#fbf7ec'}:null,di===2?{pincel:[[a,y+1],[m,y+ba*.3],[b,y]],w:2,f:'#8b5f58'}:null,...(di===2?[.28,.46,.64,.8].map(t=>({pincel:[[mez(a,b,t),y-ar-1],[mez(a,b,t),y+ba]],w:1.3,f:'#a89088'})):[])]},3.2)
 linea(H,[[mez(a,b,.28),y+ba+4],[m,y+ba+5.6],[mez(a,b,.76),y+ba+3.8]],2.6,M.s,.1,.1);linea(H,[[a-3,y+co-5],[a-3.4,y+co+1],[a-1,y+co+6]],2.2,M.p,.1,.1)}
// ---- Tres cuartos
function tres(H,A){const M=A.M.piel,c=F.CARAS[A.cara]||F.CARAS.ovalado,n=F.NARICES[A.nariz]||F.NARICES.recta,e=A.gesto,ba=e.b[2],L=c.lar+ba*.32,pel=A.M.pelo,ink='#20151a'
 const y=v=>v>-46?v+L*(v+46)/56:v,cj=p=>p.map(q=>q[2]===0?[q[0],y(q[1]),0]:[q[0],y(q[1])])
 const borde=cj([[35+c.fre,-114],[48+c.fre,-88],[46,-70],[48.5+c.pom,-52],[45+c.pom*.4-c.hun*2,-27],[41+c.men*.35,-3],[33+c.men*.5,8,],[19-c.men*.6,10.5],[1,4+c.jy*.3],[-19+c.jx,-14+c.jy],[-31+c.jx*.4,-40],[-46,-58],[-53,-86],[-43,-115],[-14,-131],[14,-129]])
 if(A.atras)H.capa('pelo-atras',A.atras)
 H.capa('rostro',()=>{H.pieza({m:M,p:borde,dentro:[
  // Plano lateral: sien, pómulo y mandíbula
  {p:cj([[-90,-140],[-30,-128],[-18,-104],[-13,-84],[-17,-66],[-8,-52],[2-c.pom*.8,-44],[-1,-28],[2,-12],[10,2],[12,20],[-90,20]]),f:M.s},
  {p:cj([[-90,-60],[-34,-52],[-27,-32],[-15,-12],[4,4],[24,12],[24,24],[-90,24]]),f:M.p,o:.55},
  // Cuenca de los ojos, costado de la nariz y bigote
  {p:[[-7,-76],[6,-79],[21,-74],[25,-66],[22,-58],[12,-70],[-2,-70]],f:M.s},{p:[[32,-76],[46,-78],[52,-70],[44,-71],[33,-70]],f:M.s},
  {p:cj([[10,-22],[24,-24],[38,-22],[33,-18],[22,-17]]),f:M.s,o:.8},
  {p:cj([[13,-2],[25,-3],[36,-3],[30,1],[20,1.5]]),f:M.s},{p:cj([[30,14],[42,4],[46,-10],[50,14],[30,24]]),f:M.s,o:.8},
  // Luz en frente y pómulo
  {p:[[8,-116],[28,-116],[41,-98],[43,-86],[30,-92],[14,-98]],f:M.l,o:.55},{p:cj([[38,-50],[46,-54],[46+c.pom,-46],[43,-36],[38,-40]]),f:M.l,o:.75},{p:cj([[22,-46],[16,-50],[4,-46],[8,-38],[16,-36]]),f:M.l,o:.5}]})
  if(c.hun>.3)H.mancha(cj([[4,-34],[10,-30],[9,-16],[4,-10],[1,-20]]),M.s,.5*c.hun)})
 if(A.sombra)H.capa('barba-sombra',()=>{H.ops.push({c:H.dibuja(borde)});H.mancha(cj([[-36,-46],[-25,-44],[-17,-28],[-5,-17],[4,-20],[12,-24],[24,-25.5],[38,-25],[43,-21],[56,-24],[56,20],[-30,20]]),tinte(M.b,pel.b,.5),.36);H.ops.push({c:0})})
 if(A.barba)H.capa('barba',()=>A.barba(H,cj,borde,c,ba))
 H.capa('boca',()=>boca(H,7,37,y(-14),e,F.BOCAS[A.boca]||F.BOCAS.media,M,A))
 if(A.bigote)H.capa('bigote',()=>A.bigote(H,cj))
 H.capa('ojos',()=>{const O=F.OJOS[A.ojos]||F.OJOS.normal,k={ab:e.ab*O.al*(A.parpado??1),inn:e.in,mx:e.m[0],my:e.m[1],iris:A.iris,ink,M,inc:O.inc}
  if((A.parpado??1)<.2){for(const [a,b] of [[-3,18],[32,45]]){linea(H,[[a,-61],[(a+b)/2,-57],[b,-61]],4,ink,.3,.3)}}
  else{ojo(H,8,-62,12*O.an,8.3,0,k);ojo(H,39.6,-62.4,7.6*O.an,7.9,0,{...k,lejos:1})}
  if(A.edad>29)linea(H,[[1,-50],[8,-47.6],[15,-49]],1.9,M.p,.1,.1)})
 H.capa('cejas',()=>{const Z=F.CEJAS[A.ceja]||F.CEJAS.recta,g=Z.g,f=tinte(pel.b,'#160d10',.45),a=Z.arc,ci=e.ci,ce=e.ce
  ceja(H,[[-9,-76+ce*.9+1],[0,-80-a*.6+ce*.7],[10,-79.5-a*.3+mez(ce,ci,.5)],[20.5,-75+ci]].map((p,i)=>[...p,[1.6,3.5,4.1,3.3][i]]),g,f);ceja(H,[[32.5,-75.4+ci],[40,-79-a*.4+mez(ci,ce,.5)],[48.5,-77+ce*.8]].map((p,i)=>[...p,[3.2,3.5,1.7][i]]),g,f)
  if(e.ci>3)linea(H,[[24.5,-84],[25.5,-78],[24.6,-73]],2.2,M.p,.1,.1);if(e.en||e.ci<-3)linea(H,[[4,-96],[18,-98],[34,-95]],2.2,M.s,.1,.1);if(A.edad>31)linea(H,[[2,-101],[17,-103],[32,-100]],2,M.s,.1,.1)})
 H.capa('nariz',()=>{const d=n.lar,s=n.sal,w=n.an,k=n.cab,u=n.pun,Y=v=>y(v)
  // Plano en sombra del costado, dorso con luz y punta
  const p=[[23,-74],[25.5,-62],[27-k*.2,-50],[31,-38+d*.6],[38+s*.6,-31+d+u*.6],[30,-26+d],[21-w*.5,-25+d],[15.5-w,-29+d],[18-w*.6,-37+d*.8],[21,-50]].map(q=>[q[0],Y(q[1])])
  H.mancha(p,M.s);H.mancha([[17-w*.8,-29+d],[23-w*.4,-31+d],[30,-28+d],[35+s*.4,-27+d+u*.5],[28,-23.6+d],[20-w*.5,-24+d]].map(q=>[q[0],Y(q[1])]),M.p,.75)
  H.mancha([[27.4,-72],[30+k*.9,-60],[32.6+k*.7,-48],[40+s,-37+d*.8+u*.4],[39+s,-31+d+u*.5],[34+s*.5,-33+d],[30,-44],[27.5,-58]].map(q=>[q[0],Y(q[1])]),M.l,.8)
  const t=(P,w,a,b)=>linea(H,P.map(q=>[q[0],Y(q[1])]),w,M.t,a,b)
  // Dorso: una sola línea que baja, dobla en la punta y vuelve a la base
  t([[31.4,-69],[32.6+k,-59],[35+k*.8+(n.q?2:0),-50],[37.5+k*.3,-43+d*.5],[42.4+s,-35+d*.9+u*.6],[41+s,-29.4+d+u],[35+s*.5,-26.6+d+u*.3],[29,-25+d]],3.3,.1,.15)
  t([[19-w*.7,-35+d],[14.6-w,-30.4+d],[16.4-w*.9,-25+d],[21.5-w*.5,-24.4+d]],2.9,.15,.1);H.mancha([[22-w*.4,-25.4+d],[26,-27.6+d],[30,-25.6+d],[26,-23.8+d]].map(q=>[q[0],Y(q[1])]),M.t)
  if(n.q)linea(H,[[27,-56],[30,-53],[34,-54]],2.2,M.p,.2,.1)
  H.mancha([[36+s,-38.5+d+u*.4],[39.4+s,-37+d+u*.4],[39+s,-34+d+u*.4],[36+s,-35+d+u*.4]].map(q=>[q[0],Y(q[1])]),M.h)
  if(e.ch||A.edad>30)linea(H,[[12-w*.6,-30],[6,-23],[2.4,-15]].map(q=>[q[0],Y(q[1])]),2.4,M.p,.2,.1)})
 H.borde=borde;H.capa('pelo',()=>A.pelo?.(H,'tres',A,borde))
 if(!A.tapaOreja)H.capa('oreja',()=>oreja(H,-35,-55,A.oreja||1,M,-.08))
 if(A.vincha)H.capa('vincha',()=>A.vincha(H,'tres'))}
// ---- Perfil
function perfil(H,A){const M=A.M.piel,c=F.CARAS[A.cara]||F.CARAS.ovalado,n=F.NARICES[A.nariz]||F.NARICES.recta,e=A.gesto,ba=e.b[2],L=c.lar+ba*.3,pel=A.M.pelo,ink='#20151a',k=F.BOCAS[A.boca]||F.BOCAS.media,l=k.lab,y=v=>v>-46?v+L*(v+46)/56:v,cj=p=>p.map(q=>q[2]===0?[q[0],y(q[1]),0]:[q[0],y(q[1])]),d=n.lar,s=n.sal,u=n.pun,b=n.cab
 const borde=cj([[32,-116],[43+c.fre*.6,-98],[47,-82],[43,-71],[47+b*.8,-60],[52+b*.9,-50],[61+s,-38+d*.8+u*.5],[61.5+s,-33+d+u],[55+s*.3,-29.5+d*.9],[46,-26.5+d*.6],[48+l,-19],[49+l*1.6,-15.5],[44,-13-Math.min(3,ba*.3),0],[46+l*1.3-ba*.15,-9.5+ba*.2],[46+l,-5+ba*.1],[41,0],[45+c.men*.25,6],[42+c.men*.3,12],[32,14.5],[16,11],[-4+c.jx*.5,1+c.jy*.7],[-15+c.jx*.6,-16+c.jy*.6],[-20,-38],[-44,-52],[-57,-78],[-52,-108],[-24,-130],[8,-131]])
 if(A.atras)H.capa('pelo-atras',A.atras)
 H.capa('rostro',()=>H.pieza({m:M,p:borde,dentro:[{p:cj([[-90,-140],[-34,-130],[-10,-108],[6,-94],[8,-76],[2,-60],[10,-46],[6,-26],[10,-8],[20,4],[20,24],[-90,24]]),f:M.s},{p:cj([[-90,-52],[-18,-46],[-10,-24],[2,-4],[18,8],[34,13],[30,26],[-90,26]]),f:M.p,o:.55},{p:[[22,-77],[36,-79],[45,-74],[42,-68],[30,-71]],f:M.s},{p:cj([[40,-30+d*.5],[50,-31+d],[60,-29+d],[48,-20],[40,-24]]),f:M.s},{p:cj([[34,-1],[42,1],[46,-2],[40,-5]]),f:M.s},{p:cj([[16,-47],[28,-48],[34,-40],[24,-34],[15,-38]]),f:M.l,o:.6},{p:[[14,-112],[32,-108],[42,-90],[30,-90],[18,-98]],f:M.l,o:.55},{p:cj([[46+b*.5,-62],[52+b*.5,-50],[58+s,-38+d*.8],[52,-40],[46,-52]]),f:M.l,o:.7}]}))
 if(A.sombra)H.capa('barba-sombra',()=>{H.ops.push({c:H.dibuja(borde)});H.mancha(cj([[-24,-44],[-10,-42],[4,-26],[24,-24],[40,-27],[60,-24],[60,22],[-30,22]]),tinte(M.b,pel.b,.5),.4);H.ops.push({c:0})})
 if(A.barbaP)H.capa('barba',()=>A.barbaP(H,cj,borde,c))
 H.capa('boca',()=>{const co=e.b[0];if(ba>2){H.pieza({m:{...M,b:'#4c1519'},p:cj([[48,-16,0],[40,-15],[30,-12+co*.6],[36,-7+ba*.2],[46,-7+ba*.25,0]]),dentro:e.b[4]?[{p:cj([[50,-18],[34,-17],[36,-12],[50,-12]]),f:'#fbf7ec'}]:[]},3)}else linea(H,cj([[46,-13],[39,-12.6],[30-e.b[3]*.5,-13+co]]),3.1,M.t,.5,.2);linea(H,cj([[28-e.b[3]*.5,-17+co],[27-e.b[3]*.5,-12+co]]),2,M.p)})
 if(A.bigoteP)H.capa('bigote',()=>A.bigoteP(H,cj))
 H.capa('ojos',()=>{const O=F.OJOS[A.ojos]||F.OJOS.normal,a=7*e.ab*O.al*(A.parpado??1);if((A.parpado??1)<.2){linea(H,[[22,-61],[30,-57],[37,-60]],3.8,ink,.3,.3);return}
  const p=[[21,-60.5],[27,-62-a*.5],[35,-62-a*.9],[38.4,-62-a*.3],[38.6,-58.6],[34,-56.8+0],[27,-57.4-e.in*.3]],q=H.dibuja(p);H.ops.push({d:q,f:'#fdfcf7'});H.ops.push({c:q});const ix=34.6+e.m[0]*.3,iy=-61.6+e.m[1];const r=(x,z,f)=>H.mancha([[ix-x,iy],[ix,iy-z],[ix+x,iy],[ix,iy+z]],f);r(3.9,6.6,tinte(A.iris,'#140a0a',.55));r(3.1,5.7,A.iris);r(1.7,3.2,'#1a1012');H.mancha([[ix+.4,iy-3.6],[ix+2,iy-3],[ix+1.6,iy-1.4],[ix+.2,iy-1.8]],'#fff');H.ops.push({c:0})
  linea(H,[[20,-60],[27,-62-a*.6],[35,-62-a],[40.4,-62-a*.35]],3.9,ink,.3,.4);linea(H,[[26,-56.6],[33,-55.4],[38.4,-57.6]],1.9,M.t,.1,.1);linea(H,[[22,-66-a*.2],[29,-66.4-a*.6],[37,-66-a*.9]],1.9,M.p,.1,.1)})
 H.capa('cejas',()=>{const Z=F.CEJAS[A.ceja]||F.CEJAS.recta;ceja(H,[[16,-76+e.ce],[26,-81-Z.arc*.6+mez(e.ce,e.ci,.4)],[37,-80+e.ci*.8],[45,-76+e.ci]].map((p,i)=>[...p,[1.6,3.4,3.8,2.6][i]]),Z.g,tinte(pel.b,'#160d10',.45))})
 H.capa('nariz',()=>{const w=n.an;linea(H,cj([[43-w*.3,-37+d],[39-w*.5,-31+d],[41.4-w*.3,-26+d*.8],[46,-26.5+d*.7]]),2.8,M.t,.15,.2);H.mancha(cj([[46,-28.4+d*.9],[50,-31+d*.9],[54,-29.6+d*.9],[50,-27.6+d*.9]]),M.t);H.mancha(cj([[55+s,-39+d*.8+u*.4],[58.6+s,-37+d*.8+u*.4],[57+s,-34.5+d+u*.4]]),M.h);if(e.ch||A.edad>30)linea(H,cj([[38,-29],[32,-22],[29,-14]]),2.3,M.p,.2,.1)})
 H.borde=borde;H.capa('pelo',()=>A.pelo?.(H,'perfil',A,borde))
 if(!A.tapaOreja)H.capa('oreja',()=>oreja(H,-12,-54,(A.oreja||1)*1.06,M,-.1))
 if(A.vincha)H.capa('vincha',()=>A.vincha(H,'perfil'))}
// ---- Espalda
function espalda(H,A){const M=A.M.piel,c=F.CARAS[A.cara]||F.CARAS.ovalado
 H.capa('orejas',()=>{H.con([1,0,0,1,0,0],()=>oreja(H,-45,-54,(A.oreja||1)*.96,M,-.06));H.con([-1,0,0,1,0,0],()=>oreja(H,-45,-54,(A.oreja||1)*.96,M,-.06))})
 const j=36-c.jx*.7,borde=[[-45,-58],[-47,-90],[-34,-119],[0,-131],[34,-119],[47,-90],[45,-58],[40,-34],[j-6,-12+c.jy*.5],[20,0],[-20,0],[-j+6,-12+c.jy*.5],[-40,-34]]
 H.capa('rostro',()=>{H.pieza({m:M,p:borde,dentro:[{p:[[-70,-140],[-30,-110],[-24,-60],[-28,-20],[-20,10],[-70,10]],f:M.s},{p:[[-50,-16],[0,-8],[50,-16],[50,12],[-50,12]],f:M.s}]});H.raya([[-20,-14],[0,-10],[20,-14]],2.2,M.p,.1,.1)
  // Cuello por delante de la mandíbula
  const g=A.c.cu;H.pieza({m:M,p:[[-21*g,-30],[21*g,-30],[20*g,2],[22*g,22],[-22*g,22],[-20*g,2]],dentro:[{p:[[-40,-40],[-7,-34],[-9,30],[-40,30]],f:M.s}],w:.01});for(const s of [-1,1])H.raya([[s*20*g,-22],[s*19.6*g,0],[s*21.6*g,22]],4,M.t,.1,1);H.raya([[-5,-14],[-4,2],[-5,16]],2,M.p);H.raya([[6,-14],[5,2],[6,16]],2,M.p)})
 if(A.atras)H.capa('pelo-atras',A.atras)
 H.borde=borde;H.capa('pelo',()=>A.pelo?.(H,'espalda',A,borde));if(A.vincha)H.capa('vincha',()=>A.vincha(H,'espalda'))}
F.cabeza=(H,vista,A)=>vista==='perfil'?perfil(H,A):vista==='espalda'?espalda(H,A):tres(H,A)
F.linea=linea;F.correr=T
})(FIG)
