'use strict'
// Los cuatro trofeos de las copas, ilustrados con volumen para Potrero Clásico. Un solo nombre global: Trofeos.
// Cada uno es el objeto que nombra Torneos.LISTA. Son trazos propios: la misma lista sale en SVG o en un lienzo, a cualquier tamaño.
// Caja de 240 por 304. Un trazo es {d,f,s,a,o} (camino, relleno, línea, ancho, opacidad), {c,t} (trazos recortados por un camino) o {x,...} (letra grabada).
const Trofeos=(()=>{
const OSC='#2b1710',W=240,H=304,n1=v=>+v.toFixed(1)
// Tonos de cada material, del brillo a la sombra honda. Cinco escalones de borde duro, sin degradados.
const ORO=['#fffbe0','#ffe372','#f7b824','#d07f10','#8d4809'],PLATA=['#ffffff','#e6f0f6','#bccddb','#8299b0','#4c6078'],AZUL=['#cfe6ff','#6f9fe8','#3763c0','#223f8c','#14265a'],MADERA=['#f3c68c','#c98a4c','#9a5d2b','#6d3b19','#47230d'],LADRILLO=['#ffbe95','#e88355','#c9592f','#99391c','#6b2410'],MARMOL=['#dff3fb','#7fb4d8','#3a78ac','#234f7e','#132f52']
const p=(d,f,s,a,o)=>({d,f,s,a,o}),c=(d,t)=>({c:d,t:t.flat(9)}),lin=(d,a=2.5,s=OSC,o)=>p(d,'',s,a,o)
const poli=L=>'M'+L.map(q=>n1(q[0])+' '+n1(q[1])).join('L')+'Z',abre=L=>'M'+L.map(q=>n1(q[0])+' '+n1(q[1])).join('L')
const elip=(x,y,a,b)=>'M'+n1(x-a)+' '+n1(y)+'A'+n1(a)+' '+n1(b)+' 0 1 1 '+n1(x+a)+' '+n1(y)+'A'+n1(a)+' '+n1(b)+' 0 1 1 '+n1(x-a)+' '+n1(y)+'Z'
// Cuerpo torneado: un perfil [alto, radio] que gira alrededor de un eje. punto(f,y) cae sobre la superficie; f va de -1 (borde izquierdo) a 1.
function torno(x,perfil,k=.16){
 const y0=perfil[0][0],y1=perfil.at(-1)[0],r=y=>{let i=1;while(i<perfil.length-1&&perfil[i][0]<y)i++;const A=perfil[Math.max(0,i-2)],B=perfil[i-1],C=perfil[i],D=perfil[Math.min(perfil.length-1,i+1)],t=Math.max(0,Math.min(1,(y-B[0])/((C[0]-B[0])||1)));if(B[2]||C[2]==='r')return B[1]+(C[1]-B[1])*t
   return .5*(2*B[1]+(C[1]-A[1])*t+(2*A[1]-5*B[1]+4*C[1]-D[1])*t*t+(3*B[1]-A[1]-3*C[1]+D[1])*t*t*t)}
 const punto=(f,y)=>{const R=r(y);return [x+f*R,y+Math.sqrt(Math.max(0,1-f*f))*R*k]},rango=(a,b,q)=>Array.from({length:q+1},(_,i)=>a+(b-a)*i/q),de=(g,y)=>typeof g==='function'?g(y):g
 const q=Math.max(8,Math.round((y1-y0)/1.6)),borde=y=>rango(-1,1,18).map(f=>punto(f,y))
 return {x,r,y0,y1,k,punto,
  silueta:poli([...rango(y0,y1,q).map(y=>[x-r(y),y]),...borde(y1),...rango(y1,y0,q).map(y=>[x+r(y),y]),...rango(1,-1,14).map(f=>[x+f*r(y0),y0-Math.sqrt(1-f*f)*r(y0)*k])]),
  // Franja de alto a bajo entre dos fracciones del ancho: así se ve la luz en un cuerpo redondo.
  franja:(a,b,ya=y0,yb=y1)=>poli([...rango(ya,yb,q).map(y=>punto(de(a,y),y)),...rango(yb,ya,q).map(y=>punto(de(b,y),y))]),
  aro:(ya,yb,a=-1,b=1)=>poli([...rango(a,b,20).map(f=>punto(f,ya)),...rango(b,a,20).map(f=>punto(f,yb))]),
  vuelta:(y,a=-1,b=1)=>abre(rango(a,b,20).map(f=>punto(f,y))),boca:(y=y0,m=0)=>elip(x,y,r(y)-m,(r(y)-m)*k)}
}
// Metal torneado: base, borde que dobla, luz a la izquierda, sombra a la derecha y el reflejo del piso en el canto.
const pulido=(T,M,mas=[])=>[c(T.silueta,[p(T.silueta,M[2]),p(T.franja(-1,-.86),M[3]),p(T.franja(-.72,-.3),M[1]),p(T.franja(.22,1),M[3]),p(T.franja(.56,.9),M[4]),...mas]),p(T.silueta,'',OSC,5)]
const brillo=(T,M,a,b,ya,yb)=>p(T.franja(a,b,ya,yb),M[0])
// Aro en relieve: luz arriba, sombra abajo.
const relieve=(T,M,y,h)=>[p(T.aro(y,y+h),M[2]),p(T.aro(y,y+h,-.78,-.25),M[0]),p(T.aro(y,y+h,.25,1),M[3]),p(T.aro(y+h,y+h+h*.5),M[4],'',0,.55),lin(T.vuelta(y),1.8),lin(T.vuelta(y+h),1.8)]
// Alambre o asa: el contorno, el metal, la sombra de un lado y la luz del otro.
const vara=(d,M,a=11,dx=-1.6,dy=-1.6)=>[lin(d,a+6),lin(d,a,M[3]),lin(d,a*.62,M[2]),{...lin(d,a*.24,M[0]),m:[dx,dy]}]
const letra=(x,X,Y,h,f,o)=>({x,X,Y,h,f,o}),grabado=(t,X,Y,h,osc,cl)=>[letra(t,X,Y+1.4,h,cl),letra(t,X,Y,h,osc)]
// Placa atornillada con el nombre grabado.
const placa=(t,x,y,w,h,M,lt=12)=>[p('M'+(x-w/2)+' '+(y+3)+'H'+(x+w/2)+'V'+(y+h+3)+'H'+(x-w/2)+'Z',OSC,'',0,.35),p('M'+(x-w/2)+' '+y+'H'+(x+w/2)+'V'+(y+h)+'H'+(x-w/2)+'Z',M[1],OSC,3),p('M'+(x-w/2+2)+' '+(y+2)+'H'+(x+w/2-2)+'L'+(x+w/2-12)+' '+(y+h-2)+'H'+(x-w/2+2)+'Z',M[0],'',0,.55),p('M'+(x-w/2+2)+' '+(y+h-4.5)+'H'+(x+w/2-2)+'V'+(y+h-1.5)+'H'+(x-w/2+2)+'Z',M[3]),...[-1,1].map(s=>p(elip(x+s*(w/2-6),y+h/2-.5,1.9,1.9),M[4])),grabado(t,x,y+h/2+lt*.35,lt,M[4],M[0])]
const estrella=(x,y,r,k=.45)=>poli(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;return [x+Math.cos(a)*q,y+Math.sin(a)*q]}))

// ---- La Lata de Oro: una lata bañada en oro con asas de alambre, la pelota remendada arriba y dos hileras de ladrillo abajo.
function lata(){
 const T=torno(120,[[104,55,'r'],[220,55,'r']],.17),b=[120,58,42],B=elip(...b,42),costura=(d,q=5)=>[lin(d,4,'#4a2611'),lin(d,1.5,'#f6dfae')],punt=(x0,y0,x1,y1,m)=>Array.from({length:m},(_,i)=>{const t=(i+.5)/m,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,L=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/L*4.6,ny=(x1-x0)/L*4.6;return lin('M'+n1(x-nx)+' '+n1(y-ny)+'L'+n1(x+nx)+' '+n1(y+ny),2.2,'#fff1cc')})
 const lado=(x,y,w,h,M)=>[p('M'+x+' '+y+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z',M[2]),p('M'+x+' '+y+'H'+(x+w)+'V'+(y+4)+'H'+x+'Z',M[1]),p('M'+x+' '+(y+h-5)+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z',M[3]),p(elip(x+w*.3,y+h*.5,3,1.7),M[3]),p(elip(x+w*.66,y+h*.62,2.3,1.4),M[1])]
 const pisoT='M38 246L54 230H186L202 246Z',frente='M38 246H202V296H38Z'
 return [
  // ladrillos
  p(pisoT,LADRILLO[1],OSC,5),p('M46 242L57 232H110L102 242Z',LADRILLO[0]),lin('M112 231L106 246M150 231L154 246',2.5,LADRILLO[4]),
  c(frente,[p(frente,'#e9d3b0'),lado(38,246,50,22,LADRILLO),lado(92,246,62,22,LADRILLO),lado(158,246,46,22,LADRILLO),lado(34,272,82,26,LADRILLO),lado(120,272,84,26,LADRILLO),p('M176 246H202V296H176Z',LADRILLO[4],'',0,.38)]),p(frente,'',OSC,5),
  p(elip(120,236,60,8),'#4a1a0a','',0,.55),
  // asas de alambre retorcido
  ...vara('M68 128C34 104 14 128 22 158C28 184 50 192 70 184',PLATA,8),...vara('M172 128C206 104 226 128 218 158C212 184 190 192 170 184',PLATA,8,1.2,-1.4),
  ...[[36,121],[24,136],[22,152],[28,169],[42,182]].map(([x,y],i)=>lin('M'+(x-4)+' '+(y-3+i%2)+'L'+(x+4)+' '+(y+3),1.8,PLATA[4])),...[[204,121],[216,136],[218,152],[212,169],[198,182]].map(([x,y],i)=>lin('M'+(x+4)+' '+(y-3+i%2)+'L'+(x-4)+' '+(y+3),1.8,PLATA[4])),
  // la lata, con sus nervaduras y un golpe
  ...pulido(T,ORO,[brillo(T,ORO,-.64,-.46,106,218),[114,122,130,196,204,212].map(y=>[p(T.aro(y,y+3.6,-1,1),ORO[3],'',0,.8),p(T.aro(y+3.6,y+6,-.8,.2),ORO[0],'',0,.85),p(T.aro(y+3.6,y+6,.2,1),ORO[2],'',0,.7)]),p('M150 196Q166 190 172 204Q160 214 148 208Z',ORO[4],'',0,.75),p('M149 209Q160 216 172 207',"",ORO[1],2.4),
   // etiqueta de papel pintada a mano
   p(T.aro(139,193),'#fff6dc'),p(T.aro(139,193,.42,1),'#e0c79a'),p(T.aro(139,193,-1,-.84),'#dfc69a'),p(T.aro(139,143.5),'#d5452b'),p(T.aro(188.5,193),'#d5452b'),p(T.aro(139,143.5,.42,1),'#9e2b18'),p(T.aro(188.5,193,.42,1),'#9e2b18'),lin(T.vuelta(139),2),lin(T.vuelta(193),2)]),
  p(estrella(118,176,20),'#8f2513'),p(estrella(117,174,20),'#e2502f',OSC,2.5),p(poli([[117,154],[117,174],[98,168],[111.5,166.500]]),'#ff8a62'),p('M163 148L175 143V160Q168 158 163 148Z','#fffdf2',OSC,2),
  // borde cortado a abrelatas
  p(T.boca(),'#6b3a0a',OSC,5),p(elip(120,104,49,7),'#3a1d08'),p('M71 101A50 7.500 0 0 1 168 100L160 97L150 98L142 93L128 95L116 92L102 95L92 93L84 97Z',ORO[1],OSC,1.6),
  // remaches
  ...[[72,132],[72,183],[168,132],[168,183]].map(([x,y])=>[p(elip(x,y,5,5),PLATA[2],OSC,2.5),p(elip(x-1.3,y-1.4,1.6,1.6),PLATA[0])]),
  // la pelota remendada
  c(B,[p(B,'#c9803e'),p(elip(106,44,36,34),'#e3a258'),p('M78 20H166V104H130Q160 84 156 48Q152 28 132 16Z','#9a5626'),p('M146 24Q168 58 138 98H170V20Z','#6f3915'),p(elip(97,31,13,7.5),'#ffdca0'),p(elip(94,29,6,3),'#fff6de'),
   // gajos de cuero viejo: uno oscuro al medio y los de los bordes, con la costura a la vista
   [[[106,38],[126,34],[136,50],[123,64],[105,57]],[[80,20],[98,14],[95,24],[80,36]],[[136,12],[154,26],[150,32],[138,24]],[[74,62],[85,68],[86,84],[78,86],[70,72]],[[108,86],[126,90],[130,104],[100,104]]].map((L,i)=>[p(poli(L),i===2?'#3f1d0e':'#5b2a16','#3a1a0c',2.5),p(poli([L[0],L[1],[L[1][0]-2,L[1][1]+5],[L[0][0]+3,L[0][1]+5]]),'#8a4a28')]),
   costura('M126 34L137 24M136 50L154 50L163 62M123 64L122 89M105 57L85 69M106 38L95 24M154 50L152 32'),
   // parche celeste cosido
   p('M128 65L154 59L159 83L135 91Z','#2c6f96'),p('M128 64L152 58L156 80L134 88Z','#69b9de'),p('M128 64L152 58L153 64L130 70Z','#b5e4f7'),punt(128,64,152,58,4),punt(152,58,156,80,3),punt(156,80,134,88,4),punt(134,88,128,64,3)]),p(B,'',OSC,5),
  // el borde de adelante de la lata tapa el pie de la pelota
  c('M60 104H180V124H60Z',[p('M65 104A55 9.350 0 0 0 175 104L170 103A50 6.500 0 0 1 70 103Z',ORO[1],OSC,2),p('M130 112.500A55 9.350 0 0 0 175 104L170 103A50 6.500 0 0 1 130 108.800Z',ORO[3])]),
  placa('POTRERO',120,262,96,24,ORO,14)]}

// ---- El Mate de Plata: mate cincelado con asas de filigrana, virola y bombilla de oro, parado en una base de madera torneada.
function mate(){
 const T=torno(120,[[104,44],[116,49],[132,63],[154,73],[176,70],[196,54],[210,34],[218,23]],.16),P=torno(120,[[214,21],[220,15],[227,18],[234,31],[241,40]],.16),V=torno(120,[[92,49],[96,51],[104,47],[110,45]],.17),B=torno(120,[[244,60],[251,64],[258,60],[266,62],[278,72],[290,74]],.13)
 const asa='M52 140C24 112 2 138 14 164C22 182 42 180 42 166C42 156 30 154 27 163M24 176C34 196 54 198 66 190',esp=d=>d.replace(/([-\d.]+) ([-\d.]+)/g,(_,x,y)=>n1(240-x)+' '+y)
 const hoja=(x,y,g,r)=>{const a=g*Math.PI/180,X=(u,v)=>n1(x+(u*Math.cos(a)-v*Math.sin(a))*r)+' '+n1(y+(u*Math.sin(a)+v*Math.cos(a))*r);return [p('M'+X(0,0)+'Q'+X(.5,-.55)+' '+X(1.3,0)+'Q'+X(.5,.55)+' '+X(0,0)+'Z',PLATA[1],PLATA[4],1.8),p('M'+X(.1,0)+'Q'+X(.55,.4)+' '+X(1.2,0)+'Z',PLATA[3])]}
 return [
  ...pulido(B,MADERA,[brillo(B,MADERA,-.66,-.52,248,262),p(B.aro(258,262),MADERA[4],'',0,.7),p(B.aro(262,265,-.9,.2),MADERA[0],'',0,.8)]),p(B.boca(244),MADERA[1],OSC,4),p(elip(106,242,34,3.5),MADERA[0]),p(elip(120,246,44,6),'#3a1c0a','',0,.6),
  ...pulido(P,PLATA,[brillo(P,PLATA,-.6,-.4,226,241)]),
  ...vara(asa,PLATA,9),...vara(esp(asa),PLATA,9,1.2,-1.4),
  ...pulido(T,PLATA,[
   // reflejo del horizonte: cielo arriba, vereda abajo
   p(T.aro(168,186,-.82,.2),PLATA[3],'',0,.55),p(T.aro(186,218,-.82,.3),PLATA[2]),p(T.franja(-.72,-.52,120,166),PLATA[0]),p(T.franja(-.44,-.38,126,160),PLATA[0]),p(T.franja(.93,1,130,196),PLATA[1]),
   relieve(T,PLATA,113,5),relieve(T,PLATA,196,5),
   Array.from({length:12},(_,i)=>{const a=Math.sin((i-6)*.262),b=Math.sin((i-5)*.262),A=T.punto(a,121),D=T.punto(b,121),m=T.punto((a+b)/2,131);return [lin('M'+A.map(n1)+'Q'+m.map(n1)+' '+D.map(n1),2.4,PLATA[4]),lin('M'+A.map(v=>n1(v+1.2))+'Q'+m.map(v=>n1(v+1.5))+' '+D.map(v=>n1(v+1.2)),1,PLATA[0])]}),
   Array.from({length:13},(_,i)=>{const q=T.punto(Math.sin((i-6)*.235),204);return p(elip(q[0],q[1],3.4,3.4),i>7?PLATA[3]:PLATA[0],PLATA[4],1.6)})]),
  // medallón con el sol de la tarde sobre la cancha del barrio
  p(elip(120,160,35,31),PLATA[4]),p(elip(120,158,35,31),ORO[2],OSC,3),c(elip(120,158,35,31),[p(elip(114,151,35,31),ORO[1]),p(elip(120,158,28,24.500),PLATA[4])]),c(elip(120,158,27,23.500),[p(elip(120,158,27,23.500),'#8fd0ec'),p(elip(120,163,13,13),ORO[1]),p('M90 164H150V190H90Z','#58a83c'),p('M90 174H150V190H90Z','#3f8a2e'),p('M98 164V152L106 146L114 152V164ZM128 164V149H142V164Z','#d8633a',OSC,1.6),p('M95 153L106 144L117 153','',OSC,2.6),lin('M120 164V182M108 182A12 8 0 0 1 132 182',1.8,'#eaf7d6')]),
  ...[[-1,158],[1,158]].flatMap(([s,y])=>[[s*40,-8,s<0?215:-35],[s*41,5,s<0?180:0],[s*39,18,s<0?145:35]].flatMap(([dx,dy,g])=>hoja(120+dx,y+dy,g,13))),
  // bombilla por detrás de la virola
  ...pulido(V,ORO,[brillo(V,ORO,-.66,-.44,92,110)]),p(V.boca(92),ORO[3],OSC,4),p(elip(120,91,42,6.500),'#2f4a1c'),
  p('M80 90Q88 76 104 79Q116 68 132 76Q150 74 160 90Q142 99 120 98Q96 98 80 90Z','#5f8f2f',OSC,3),p('M88 88Q96 79 108 82Q118 72 130 79Q120 84 110 85Q98 90 88 88Z','#9cc94e'),...[[98,90],[112,92],[128,88],[142,91],[120,82],[150,88]].map(([x,y])=>p(elip(x,y,2.6,1.6),'#3c611c')),
  ...vara('M134 88L164 24',ORO,7,-1.4,-.6),...vara('M164 24Q169 13 182 15L190 17',ORO,7,-.4,-1.6),p('M184 9L202 14L199 25L182 21Z',ORO[1],OSC,3.500),p('M186 17L199 20L198 23L184 20Z',ORO[3]),
  p(elip(149,56,9.500,9.500),ORO[2],OSC,3.500),c(elip(149,56,9.500,9.500),[p(elip(146,53,8,8),ORO[1]),p(elip(145,52,3,3),ORO[0]),p('M150 66Q160 60 158 48L164 66Z',ORO[3])]),p('M137 69L150 75L147 82L134 76Z',ORO[2],OSC,3),p('M138 71L143 73L141 78L136 76Z',ORO[0]),p('M157 30L170 36L167 43L154 37Z',ORO[2],OSC,3),p('M158 32L163 34L161 39L156 37Z',ORO[0]),
  placa('BARRIO',120,268,82,21,PLATA,13)]}

// ---- El Farol: el farol de la esquina, prendido, con su chapa de calle y el empedrado.
function farol(){
 const C=torno(120,[[172,9],[184,8],[196,11],[204,8],[236,9],[246,13],[254,22]],.2),B=torno(120,[[256,30],[262,34],[268,32]],.18),Z=torno(120,[[272,50,'r'],[276,54,'r'],[297,56,'r']],.14)
 const vid=[['M58 74L90 78L98 156L80 150Z','#ffdf6e'],['M90 78H150L142 156H98Z','#fff2a6'],['M150 78L182 74L160 150L142 156Z','#f0a52e']],techo='M44 74Q64 60 76 40Q84 26 104 22H136Q156 26 164 40Q176 60 196 74Q158 86 120 86Q82 86 44 74Z'
 const voluta='M112 178C84 182 62 176 60 194C59 208 78 210 79 198C80 190 70 190 70 197',esp=d=>d.replace(/([-\d.]+) ([-\d.]+)/g,(_,x,y)=>n1(240-x)+' '+y)
 const pied=(x,y,a,b,m=2)=>[p(elip(x,y,a,b),['#c9d3dc','#a9b6c2','#8795a5'][m],OSC,2.5),p(elip(x-a*.25,y-b*.3,a*.45,b*.35),'#eef4f8','',0,.75)]
 return [
  p(elip(120,112,112,106),'#ffe38a','',0,.16),p(elip(120,112,88,84),'#ffe38a','',0,.26),
  p('M36 290Q38 276 58 276H182Q202 276 204 290Q204 300 190 300H50Q36 300 36 290Z','#5d6b7c',OSC,5),...pied(54,289,13,8,1),...pied(186,289,13,8,2),...pied(78,294,11,6,0),...pied(162,294,11,6,2),
  ...pulido(Z,AZUL,[brillo(Z,AZUL,-.62,-.5,276,294)]),p(Z.boca(272),AZUL[1],OSC,4),...pulido(B,ORO,[brillo(B,ORO,-.6,-.35,257,268)]),
  ...vara(voluta,AZUL,7),...vara(esp(voluta),AZUL,7,1.2,-1.2),
  ...pulido(C,AZUL,[brillo(C,AZUL,-.55,-.25,174,252),relieve(C,ORO,192,7),relieve(C,ORO,240,5)]),
  // chapa de la calle
  p('M70 212H170V236H70Z',OSC,'',0,.35),p('M70 208H170V232H70Z','#1f4fa8',OSC,4),p('M73 211H167V218H73Z','#4f86dd'),lin('M75 213H165V227H75Z',1.800,'#eaf4ff'),letra('CIUDAD',120,225.500,13.500,'#fff'),...[78.5,161.5].map(x=>p(elip(x,220,1.800,1.800),'#eaf4ff')),
  // vidrios encendidos
  ...vid.map(([d,f])=>p(d,f,OSC,4)),
  c(vid[1][0],[p(elip(120,122,31,38),'#fffbe2'),p('M92 80L108 80L102 156H96Z','#ffffff','',0,.8),p('M136 78H152L143 158H132Z','#ffd25a')]),c(vid[0][0],[p('M58 74L72 76L88 153L80 150Z','#fff3b8')]),c(vid[2][0],[p('M168 74L184 74L162 152L152 153Z','#c9741a')]),
  // la llama
  p('M120 92Q141 114 136 130Q132 145 120 145Q108 145 104 130Q100 114 120 92Z','#ff8a1f',OSC,3),p('M120 104Q133 120 130 130Q127 140 120 140Q113 140 110 130Q108 120 120 104Z','#ffd23f'),p('M119 118Q126 127 124 132Q122 137 119 137Q114 136 114 131Q114 126 119 118Z','#fffdf0'),p('M111 146H129L126 156H114Z',AZUL[3],OSC,2.500),
  // armazón
  lin('M90 79L98 157M150 79L142 157',8),lin('M90 79L98 157M150 79L142 157',3.600,ORO[2]),lin('M59 75L80 152M181 75L160 152',8),lin('M59 75L80 152',3.600,ORO[1]),lin('M181 75L160 152',3.600,ORO[3]),
  p('M76 148Q120 166 164 148L160 166Q120 182 80 166Z',ORO[2],OSC,4.500),c('M76 148Q120 166 164 148L160 166Q120 182 80 166Z',[p('M76 148L96 154L97 176H76Z',ORO[1]),p('M84 152L91 154L92 176H86Z',ORO[0]),p('M136 150H170V180H130Z',ORO[3]),p('M150 148H170V180H150Z',ORO[4])]),
  // techo de chapa batida
  p(techo,AZUL[2],OSC,5),c(techo,[p('M104 20Q86 46 82 88H40V60L80 20Z',AZUL[1]),p('M76 42Q66 62 54 76L64 80Q78 60 84 36Z',AZUL[0]),p('M136 20Q154 46 158 88H200V20Z',AZUL[3]),p('M164 40Q176 62 196 74L180 84Q166 66 158 44Z',AZUL[4]),lin('M104 21Q88 46 85 86M136 21Q152 46 155 86',2.800),p('M44 70Q82 82 120 82Q158 82 196 70V90H44Z',ORO[2]),p('M44 70Q82 82 96 81V90H44Z',ORO[1]),p('M150 80Q180 76 196 70V90H150Z',ORO[3]),lin('M44 70Q82 82 120 82Q158 82 196 70',2.500)]),p(techo,'',OSC,5),
  p('M106 22Q108 12 120 12Q132 12 134 22Z',ORO[2],OSC,4),p('M109 20Q111 14.500 118 14.500L117 20Z',ORO[0]),p(elip(120,8,6,6),ORO[1],OSC,3.500),p(elip(118,6,2,2),ORO[0]),
  placa('EL FAROL',120,277,84,17,ORO,10.5)]}

// ---- El Sol Mayor: la gran copa, con el sol asomando entre las asas, esmalte celeste y blanco y base de mármol.
function sol(){
 const T=torno(120,[[122,76],[136,73],[158,64],[178,50],[194,33],[204,20]],.13),V=torno(120,[[112,80],[117,82],[124,77]],.13),S=torno(120,[[202,20],[210,11],[216,17],[222,11],[232,20],[240,34]],.17),B1=torno(120,[[240,44,'r'],[252,48,'r']],.13),B2=torno(120,[[254,60,'r'],[259,64,'r'],[292,66,'r']],.12)
 const cx=120,cy=70,rayo=i=>{const a=-Math.PI/2+i*Math.PI/12,l=i%2?50:66,w=i%2?.085:.125,P=(r,t)=>[cx+Math.cos(a+t)*r,cy+Math.sin(a+t)*r],[A,D,E]=[P(28,-w*1.7),P(28,w*1.7),P(l,0)]
  if(i%2){const u=[P(38,-.13),P(44,.02)],v=[P(38,.05),P(46,.12)];return [p('M'+A.map(n1).join(' ')+'Q'+u[0].map(n1).join(' ')+' '+P(43,-.06).map(n1).join(' ')+'T'+E.map(n1).join(' ')+'Q'+v[1].map(n1).join(' ')+' '+P(41,.09).map(n1).join(' ')+'T'+D.map(n1).join(' ')+'Z','#ff9f1f',OSC,3)]}
  return [p(poli([A,E,D]),ORO[2],OSC,3.200),p(poli([A,E,P(28,0)]),Math.cos(a)>.3?ORO[2]:ORO[1]),p(poli([P(28,0),E,D]),Math.cos(a)>.3?ORO[3]:ORO[2]),p(poli([A,E,D]),'',OSC,3.200)]}
 const asa='M46 132C6 112 2 158 24 176C40 190 62 186 74 178M22 150C34 146 40 158 31 164',esp=d=>d.replace(/([-\d.]+) ([-\d.]+)/g,(_,x,y)=>n1(240-x)+' '+y)
 const laurel=s=>Array.from({length:5},(_,i)=>{const t=i/4,f=s*(.16+t*.62),q=T.punto(f,186-t*14-t*t*7),a=(s>0?-50:-130)+s*t*26,g=a*Math.PI/180,L=11.5;return [[-.75,1],[.75,1]].map(([w,k])=>{const h=g+w,X=(u,v)=>n1(q[0]+u*Math.cos(h)-v*Math.sin(h))+' '+n1(q[1]+u*Math.sin(h)+v*Math.cos(h));return p('M'+X(0,0)+'Q'+X(L*.5,-4.6)+' '+X(L,0)+'Q'+X(L*.5,4.6)+' '+X(0,0)+'Z',s<0?ORO[0]:ORO[1],ORO[4],1.500)})})
 return [
  ...Array.from({length:24},(_,i)=>i).sort((a,b)=>b%2-a%2).flatMap(rayo),
  p(elip(cx,cy,35,35),ORO[1],OSC,4.500),c(elip(cx,cy,35,35),[p(elip(cx+8,cy+8,38,38),ORO[2]),p(elip(cx-4,cy-4,34,34),ORO[1]),p(elip(cx-15,cy-19,9,6),ORO[0]),
   // una cara tranquila, apenas cincelada
   lin('M101 64Q107 59 113 64M127 64Q133 59 139 64',3.400,ORO[4]),p(elip(107.500,70,3.600,4),OSC),p(elip(132.500,70,3.600,4),OSC),p(elip(106.500,68.800,1.200,1.300),'#fff'),p(elip(131.500,68.800,1.200,1.300),'#fff'),lin('M120 68Q116 77 121 79',2.600,ORO[3]),lin('M107 84Q120 94 133 84',3.600,ORO[4]),p(elip(100,80,5,3.500),'#ff9a4a','',0,.75),p(elip(140,80,5,3.500),'#f08a35','',0,.75)]),p(elip(cx,cy,35,35),'',OSC,4.500),
  ...vara(asa,ORO,11),...vara(esp(asa),ORO,11,1.600,-1.800),
  ...pulido(B2,MARMOL,[brillo(B2,MARMOL,-.66,-.56,260,290),lin('M70 270Q84 276 80 292M150 262Q160 276 176 276',1.800,MARMOL[1],.7)]),p(B2.boca(254),MARMOL[1],OSC,4),...pulido(B1,ORO,[brillo(B1,ORO,-.64,-.42,241,252)]),p(B1.boca(240),ORO[1],OSC,3.500),
  ...pulido(S,ORO,[brillo(S,ORO,-.6,-.3,204,240),relieve(S,ORO,213,6)]),
  ...pulido(T,ORO,[p(T.aro(176,190,-.84,.2),ORO[3],'',0,.5),
   // banda de esmalte celeste, blanca al medio
   p(T.aro(134,166),'#4aa6dc'),p(T.aro(134,166,-.74,-.24),'#8fd2f3'),p(T.aro(134,166,.28,1),'#2a78b0'),p(T.aro(134,166,.62,.9),'#1b5788'),p(T.aro(144.500,155.500),'#f4fbff'),p(T.aro(144.500,155.500,.28,1),'#b9cfde'),p(T.aro(144.500,155.500,.62,.9),'#8ba7bb'),relieve(T,ORO,129,5),relieve(T,ORO,165,4.500),
   brillo(T,ORO,-.66,-.5,122,188),p(T.franja(-.43,-.38,126,178),ORO[0]),p(T.franja(.94,1,126,190),ORO[1])]),
  laurel(-1),laurel(1),
  p(estrella(120,160,22,.5),ORO[4]),p(estrella(120,157,22,.5),ORO[1],OSC,3),p(poli([[120,135],[120,157],[99,150.200],[113.600,148.100]]),ORO[0]),p(poli([[120,157],[141,150.200],[130.500,160.400],[133,174.800]]),ORO[3]),
  ...pulido(V,ORO,[brillo(V,ORO,-.7,-.42,112,124),p(V.aro(119,124),ORO[4],'',0,.5),lin(V.vuelta(118.500),1.800)]),p(V.boca(112),ORO[3],OSC,4),p(elip(120,113,74,8),'#6b3a0a'),p('M46 113A74 8 0 0 1 120 105L150 106A74 8 0 0 0 60 117Z',ORO[3]),
  placa('NACIONAL',120,266,98,21,ORO,13)]}
const ARMA={potrero:lata,barrio:mate,ciudad:farol,nacional:sol},hechos={},lista=id=>ARMA[id]?hechos[id]||=ARMA[id]().flat(9):[]
const FICHA={potrero:{nombre:'Copa del Potrero',material:'Lata bañada en oro, asas de alambre y ladrillo del potrero',grabado:'POTRERO'},barrio:{nombre:'Copa del Barrio',material:'Plata cincelada, bombilla de oro y madera torneada',grabado:'BARRIO'},ciudad:{nombre:'Copa de la Ciudad',material:'Hierro esmaltado, bronce y vidrio encendido',grabado:'EL FAROL'},nacional:{nombre:'Copa Nacional',material:'Oro, esmalte celeste y blanco y mármol azul',grabado:'NACIONAL'}}

let serie=0
const TIPO="'Cla Alfa Slab One',Georgia,serif",esc=s=>String(s).replace(/[&<>"']/g,'')
function trazoSvg(q){
 if(q.c){const id='trf'+ ++serie;return '<clipPath id="'+id+'"><path d="'+q.c+'"/></clipPath><g clip-path="url(#'+id+')">'+q.t.map(trazoSvg).join('')+'</g>'}
 if(q.x)return '<text x="'+q.X+'" y="'+n1(q.Y)+'" font-size="'+q.h+'" textLength="'+n1(anchoLetra(q))+'" text-anchor="middle" fill="'+q.f+'" stroke="none">'+esc(q.x)+'</text>'
 return '<path d="'+q.d+'" fill="'+(q.f||'none')+'"'+(q.s?' stroke="'+q.s+'" stroke-width="'+q.a+'"':'')+(q.o?' opacity="'+q.o+'"':'')+(q.m?' transform="translate('+q.m+')"':'')+'/>'
}
// Las letras ocupan siempre lo mismo, aunque la tipografía no haya llegado.
const anchoLetra=q=>q.x.length*q.h*.76
// o: {alto en puntos, clase, sombra en el piso, titulo}. Sin alto, el tamaño lo pone la hoja de estilo.
function svg(id,o={}){
 const f=FICHA[id];if(!f)return ''
 return '<svg class="'+esc(o.clase??'trofeo')+'" viewBox="0 0 '+W+' '+H+'"'+(o.alto?' width="'+Math.round(o.alto*W/H)+'" height="'+o.alto+'"':'')+' fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="'+TIPO.replace(/"/g,'')+'" role="img" aria-label="'+f.nombre+'" overflow="visible">'+(o.sombra?'<ellipse cx="120" cy="298" rx="104" ry="12" fill="#1a0d08" opacity=".32"/>':'')+lista(id).map(trazoSvg).join('')+'</svg>'
}
function trazoLienzo(g,q){
 g.save()
 if(q.c){g.clip(new Path2D(q.c));for(const t of q.t)trazoLienzo(g,t)}
 else if(q.x){g.fillStyle=q.f;g.font=q.h+'px '+TIPO;g.textAlign='center';g.textBaseline='alphabetic';const k=anchoLetra(q)/(g.measureText(q.x).width||1);g.translate(q.X,q.Y);g.scale(k,1);g.fillText(q.x,0,0)}
 else{if(q.o)g.globalAlpha*=q.o;if(q.m)g.translate(...q.m);const d=new Path2D(q.d);if(q.f){g.fillStyle=q.f;g.fill(d)}if(q.s){g.strokeStyle=q.s;g.lineWidth=q.a;g.stroke(d)}}
 g.restore()
}
// En un lienzo: x, y es la esquina de arriba a la izquierda y alto, lo que mide.
function pinta(g,id,x,y,alto){g.save();g.translate(x,y);g.scale(alto/H,alto/H);g.lineCap=g.lineJoin='round';for(const q of lista(id))trazoLienzo(g,q);g.restore()}
return {svg,pinta,FICHA,ANCHO:W,ALTO:H}
})()
