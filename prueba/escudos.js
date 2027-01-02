'use strict'
// Escudos · 4 de 5 · el dibujante. El emblema del club se guarda como receta y acá se vuelve dibujo, en cinco versiones:
// completa (grande, con nombre, año y adornos), simple (mediana, sin letra chica), mini (chica, plana y contrastada), bordada (para la tela) y mono (una sola tinta).
// svg() elige sola la versión según el tamaño: si no se le dice el alto, lo mide cuando ya está en pantalla y cambia el dibujo de adentro.
const Escudos=(()=>{
const {R,TAU,mezcla,luz,contraste,TINTA,CREMA,ORO,leer,mueve,corre,gira,par,dos,circ,poli,astro,filos,hoja,aplana,recorta,nube,casco,LET,anchoL}=EscudosTrazo
const SIMBOLOS=EscudosSimbolos
// ---- Siluetas. Caja de 100 de ancho. s: centro y tamaño del símbolo. j: dónde termina el jefe (la franja de arriba). h: alto. o: elipse por donde corre el nombre en la orla.
const FORMAS={
 clasico:{n:'Clásico',h:108,d:corre('M4 7L36 1L68 7V39Q66 64 36 77Q6 64 4 39Z',100/72,0,0),s:[50,50,56],j:33},
 frances:{n:'Recto',h:110,d:'M6 6H94V72Q94 88 78 92Q58 96 50 105Q42 96 22 92Q6 88 6 72Z',s:[50,48,62],j:31},
 ingles:{n:'Triangular',h:112,d:'M5 6H95V34C95 68 76 92 50 107C24 92 5 68 5 34Z',s:[50,46,58],j:30},
 espanol:{n:'Español',h:110,d:'M6 6H94V62C94 90 76 105 50 105C24 105 6 90 6 62Z',s:[50,53,64],j:31},
 criollo:{n:'Criollo',h:114,d:par('M50 5Q34 12 9 6Q9 16 5 24V56C6 84 26 98 50 109'),s:[50,51,60],j:33},
 suizo:{n:'Cuernos',h:114,d:par('M50 11Q32 12 20 4Q14 14 4 20Q9 34 8 52Q9 88 50 109'),s:[50,52,57],j:36},
 polaco:{n:'Labrado',h:114,d:par('M50 5Q40 13 30 6L8 8Q14 18 9 27Q3 32 4 42Q14 46 11 56Q6 64 8 74Q16 94 40 98Q47 101 50 109'),s:[50,50,58],j:32},
 italiano:{n:'Testera',h:114,d:par('M50 6Q41 14 28 6Q18 13 5 13Q15 29 7 47C0 72 16 88 36 96Q46 100 50 109'),s:[50,51,58],j:35},
 escotado:{n:'Escotado',h:112,d:'M21 6H79Q80 19 94 20V60C93 86 74 98 50 107C26 98 7 86 6 60V20Q20 19 21 6Z',s:[50,52,60],j:33},
 almenado:{n:'Almenado',h:112,d:'M6 17V6H20V14H31V6H43V14H57V6H69V14H80V6H94V62C93 88 74 99 50 107C26 99 7 88 6 62Z',s:[50,55,58],j:37},
 redondo:{n:'Redondo',h:100,d:circ(50,50,45),s:[50,50,62],j:32,o:[50,50,45,45]},
 ovalado:{n:'Ovalado',h:114,d:circ(50,57,41,52),s:[50,57,56],j:35,o:[50,57,41,52]},
 festoneado:{n:'Festón',h:100,d:nube(Array.from({length:12},(_,i)=>{const a=(i-.5)*TAU/12-TAU/4;return[50+Math.cos(a)*42,50+Math.sin(a)*42]}),.2),s:[50,50,60],j:33,o:[50,50,44,44]},
 octogono:{n:'Octógono',h:100,d:poli(Array.from({length:8},(_,i)=>{const a=(i-.5)*TAU/8-TAU/4;return[50+Math.cos(a)*48,50+Math.sin(a)*48]})),s:[50,50,60],j:31,o:[50,50,45,45]},
 rombo:{n:'Rombo',h:118,d:'M44 9Q50 3 56 9L92 53Q96 59 92 65L56 109Q50 115 44 109L8 65Q4 59 8 53Z',s:[50,59,48],j:36},
 hexagono:{n:'Hexágono',h:112,d:'M50 5L93 29V81L50 106L7 81V29Z',s:[50,55,60],j:36},
 arco:{n:'Portal',h:110,d:'M8 104V50C8 20 28 5 50 5C72 5 92 20 92 50V104Z',s:[50,58,62],j:37},
 banderin:{n:'Banderín',h:114,d:'M9 6H91V84L50 108L9 84Z',s:[50,49,62],j:31},
 estandarte:{n:'Estandarte',h:114,d:'M9 6H91V107L50 88L9 107Z',s:[50,47,60],j:31}
}
const BORDES={fino:{n:'Fino',w:7},doble:{n:'Doble',w:12},esmalte:{n:'Oro y esmalte',w:14},plata:{n:'Plata',w:12.5},oro:{n:'Oro',w:12.5},tachas:{n:'Tachas',w:13},perlas:{n:'Perlas',w:13},cuerda:{n:'Cuerda',w:12.5},puntada:{n:'Puntada',w:12.5}}
// ---- Divisiones: regiones convexas que van en el segundo color. (x,y) es el centro del símbolo.
const r4=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const DIVISIONES={
 liso:{n:'Liso',z:()=>[]},
 mitades:{n:'Mitades',z:()=>[r4(50,-9,60,140)]},
 cortado:{n:'Cortado',z:(x,y)=>[r4(-9,y+2,120,140)]},
 cuartos:{n:'Cuartos',z:(x,y)=>[r4(50,-9,60,y+9),r4(-9,y,59,140)]},
 bastones:{n:'Bastones',z:()=>[-1,1].flatMap(k=>[r4(50+k*21.4-7.1,-9,14.3,140),r4(50+k*50-7.1,-9,14.3,140)])},
 bastoncitos:{n:'Bastones finos',z:()=>[0,1,2,3,4,5,6].map(i=>r4(2.75+i*14.5,-9,7.5,140))},
 franjas:{n:'Franjas',z:(x,y,h)=>[0,1,2].map(i=>r4(-9,h*(.2+i*.267),120,h*.133))},
 banda:{n:'Banda diagonal',z:(x,y)=>[[[-20,y-76],[-20,y-46],[120,y+76],[120,y+46]]]},
 bandas:{n:'Bandas',z:(x,y)=>[-1,0,1].map(i=>[[-20,y-71+i*52],[-20,y-47+i*52],[120,y+71+i*52],[120,y+47+i*52]])},
 palo:{n:'Palo',z:()=>[r4(33,-9,34,140)]},
 cheuron:{n:'Cheurón',z:(x,y)=>[[[50,y-26],[50,y+4],[-10,y+56],[-10,y+26]],[[50,y-26],[110,y+26],[110,y+56],[50,y+4]]]},
 faja:{n:'Faja',z:(x,y)=>[r4(-9,y-17,120,34)]},
 cruz:{n:'Cruz fina',z:(x,y)=>[r4(43.5,-9,13,140),r4(-9,y-6.5,120,13)]},
 aspa:{n:'Aspa',z:(x,y)=>[[[-20,y-79],[-20,y-61],[120,y+79],[120,y+61]],[[120,y-79],[120,y-61],[-20,y+79],[-20,y+61]]]},
 rayos:{n:'Rayos',z:(x,y)=>Array.from({length:8},(_,i)=>{const a=i*TAU/8+TAU/32,b=a+TAU/16;return[[50,y],[50+Math.cos(a)*130,y+Math.sin(a)*130],[50+Math.cos(b)*130,y+Math.sin(b)*130]]})},
 naciente:{n:'Sol naciente',z:(x,y,h)=>Array.from({length:6},(_,i)=>{const a=-Math.PI+(i*2+.5)*Math.PI/12,b=a+Math.PI/12,Y=h*.74;return[[50,Y],[50+Math.cos(a)*150,Y+Math.sin(a)*150],[50+Math.cos(b)*150,Y+Math.sin(b)*150]]})},
 damero:{n:'Damero',z:()=>Array.from({length:24},(_,i)=>r4(5+(i%4*2+(i>>2)%2)*15-7.5,(i>>2)*19,15,19))},
 aro:{n:'Aro',z:null},
 punta:{n:'Punta',z:(x,y,h)=>[[[50,y-22],[112,h+22],[-12,h+22]]]}
}
// ---- Qué hay al pie del campo, detrás del símbolo. y: dónde empieza. Cada renglón: [color, trazo, ancho].
const onda=(y,a,l,f)=>{let d='M-12 '+R(y);for(let x=-12+f;x<116;x+=l)d+='Q'+R(x+l/4)+' '+R(y-a)+' '+R(x+l/2)+' '+R(y)+'T'+R(x+l)+' '+R(y);return d},bajo='V130H-12Z'
const SUELOS={
 nada:{n:'Sin paisaje'},
 pasto:{n:'Césped',c:'#3a9440',z:y=>[['#2d7a39',nube([[-8,y+2],[16,y-2],[44,y+1],[72,y-2],[108,y+2],[108,140],[-8,140]],.06)],['#4cb050','M-9 '+(y+9)+'Q50 '+(y+2)+' 109 '+(y+9)+bajo],['#2d7a39',[6,18,30,44,57,70,83,94].map((x,i)=>'M'+x+' '+(y+10+i%2*3)+'l'.replace('l','L')+(x+2)+' '+(y+4+i%2*3)+'L'+(x+4)+' '+(y+10+i%2*3)+'Z').join('')]]},
 agua:{n:'Agua',c:'#2f8fcb',z:y=>[['#1f6fae',onda(y,3.4,18,0)+bajo],['#3aa3dd',onda(y+9,3.4,18,-9)+bajo],['#6cc4ee',onda(y+18,3.4,18,0)+bajo],['#e9f8ff',onda(y,3.4,18,0),1.6],['#e9f8ff',onda(y+9,3.4,18,-9),1.3]]},
 sierras:{n:'Sierras',c:'#5b6f93',z:y=>[['#8fa3c4','M-9 '+(y+10)+'L14 '+(y-10)+'L30 '+(y+4)+'L50 '+(y-16)+'L72 '+(y+5)+'L88 '+(y-8)+'L112 '+(y+12)+bajo],['#5b6f93','M-9 '+(y+16)+'L8 '+(y+2)+'L34 '+(y+15)+'L62 '+(y)+'L84 '+(y+14)+'L112 '+(y+2)+bajo],['#ffffff','M50 '+(y-16)+'L57.500 '+(y-9)+'L52 '+(y-10)+'L48 '+(y-7)+'L43.500 '+(y-9.5)+'ZM14 '+(y-10)+'L19.500 '+(y-5)+'L14 '+(y-5.500)+'L9 '+(y-5.600)+'Z']]},
 ladrillos:{n:'Ladrillos',c:'#b5532f',z:y=>[['#b5532f','M-9 '+y+'H109'+bajo],['#7d3319',[0,1,2,3,4,5,6].map(i=>'M-9 '+(y+i*7)+'H109'+Array.from({length:9},(_,k)=>'M'+(k*14+(i%2)*7-3)+' '+(y+i*7)+'V'+(y+i*7+7)).join('')).join(''),1.5]]},
 vias:{n:'Vías',c:'#8d7a63',z:y=>[['#9a8567','M-9 '+y+'H109'+bajo],['#5a3b22',[0,1,2,3,4].map(i=>{const q=y+2+i*i*1.5+i*4,a=9+i*9;return poli([[50-a,q],[50+a,q],[50+a+2,q+2.4+i*.8],[50-a-2,q+2.4+i*.8]])}).join('')],['#d5dde3',poli([[45,y],[47,y],[33,y+46],[25,y+46]])+poli([[53,y],[55,y],[75,y+46],[67,y+46]])]]},
 avenida:{n:'Avenida',c:'#48505c',z:y=>[['#3a8f43','M-9 '+y+'H109'+bajo],['#48505c',poli([[43,y],[57,y],[100,y+48],[0,y+48]])],['#f4f1e6',poli([[43,y],[44.200,y],[6,y+48],[0,y+48]])+poli([[55.800,y],[57,y],[100,y+48],[94,y+48]])+poli([[49.400,y+3],[50.600,y+3],[51,y+9],[49,y+9]])+poli([[48.800,y+13],[51.200,y+13],[52,y+23],[48,y+23]])+poli([[47.500,y+28],[52.500,y+28],[53.500,y+42],[46.500,y+42]])]]},
 surcos:{n:'Campo sembrado',c:'#a9792f',z:y=>[['#c8963c','M-9 '+(y+2)+'Q50 '+(y-5)+' 109 '+(y+2)+bajo],['#7c5220',[-5,-3,-1,1,3,5].map(i=>poli([[50+i*5,y-1],[50+i*6.500,y-1],[50+i*22+7,y+48],[50+i*22-7,y+48]])).join('')]]},
 salar:{n:'Salar',c:'#eef4f6',z:y=>[['#f4f8fa','M-9 '+y+'H109'+bajo],['#b9cbd3','M-9 '+y+'H109M-4 '+(y+5)+'L10 '+(y+3)+'L20 '+(y+6)+'L34 '+(y+3)+'L48 '+(y+6)+'L62 '+(y+3)+'L76 '+(y+6)+'L90 '+(y+3)+'L104 '+(y+6)+'M20 '+(y+6)+'L16 '+(y+15)+'L34 '+(y+21)+'L52 '+(y+15)+'L48 '+(y+6)+'M52 '+(y+15)+'L72 '+(y+21)+'L86 '+(y+14)+'L76 '+(y+6)+'M16 '+(y+15)+'L-4 '+(y+20)+'M86 '+(y+14)+'L104 '+(y+20)+'M34 '+(y+21)+'L32 '+(y+40)+'M72 '+(y+21)+'L74 '+(y+40),1.400]]},
 noche:{n:'Noche estrellada',c:'#16224f',z:(y,s)=>[['#fff3c4',[[16,24,2.6],[28,38,1.7],[82,22,2.2],[72,36,1.6],[86,48,2],[14,54,1.8],[40,20,1.5],[62,18,1.800]].map(([x,q,r])=>astro(4,r*1.5,r*.5,x,q)).join('')]]}
}
// ---- El jefe: la franja de arriba. pinta(j) dibuja de 0 a j.
const CABEZAS={nada:{n:'Sin franja'},lisa:{n:'Lisa'},estrellas:{n:'Estrellas'},toldo:{n:'Toldo'},damero:{n:'Cuadros'},almenas:{n:'Almenas'},soles:{n:'Rayada'}}
const ORLAS={nada:{n:'Sin orla'},lisa:{n:'Lisa'},nombre:{n:'Con el nombre'},puntos:{n:'Con puntos'},estrellas:{n:'Con estrellas'},hojas:{n:'Con hojas'}}
// ---- Letras: cada tipografía da [ancho, trazo] con 100 de alto.
const FUENTES={bloque:{n:'Maciza',t:13},tabla:{n:'De tablón',t:5},romana:{n:'Romana',t:4},gotica:{n:'Gótica',t:6},cursiva:{n:'Fileteada',t:4},alta:{n:'Alta',t:9}}
const BLO={},GL={bloque:{},...EscudosLetras};for(const c in LET){const p=LET[c];GL.bloque[c]=[anchoL(c)*100/14,p.map(q=>poli(q.map(([x,y])=>[x*100/14,y*100/14]))).join('')]}
for(const[c,v]of[['Á','A'],['É','E'],['Í','I'],['Ó','O'],['Ú','U']])GL.bloque[c]=[GL.bloque[v][0],mueve(GL.bloque[v][1],(x,y)=>[x,22+y*.78])+poli([[GL.bloque[v][0]*.45,14],[GL.bloque[v][0]*.62,-6],[GL.bloque[v][0]*.9,-6],[GL.bloque[v][0]*.68,14]])];GL.bloque['.']=[28,'M0 76H24V100H0Z'];GL.bloque['-']=[50,'M4 44H46V62H4Z']
const letra=(f,c)=>GL[f][c]||GL.alta[c]||GL.bloque[c]
const caso=(f,t)=>f==='cursiva'?t.toLowerCase().replace(/(^|[ .-])(\S+)/g,(m,a,b,i)=>a+(i&&/^(de|del|la|las|el|los|y)$/.test(b)?b:b[0].toUpperCase()+b.slice(1))):t
const largo=(f,t)=>{let n=-FUENTES[f].t;for(const c of t)n+=(c===' '?30:letra(f,c)?.[0]||0)+FUENTES[f].t;return n}
// El nombre largo se aprieta un poco y, si igual queda chico, pasa a la letra alta.
function cabe(f,t,alto,max,piso=5.400){t=caso(f,t);let n=largo(f,t)/100,k=Math.min(alto,max/n),e=1;if(k<alto){e=Math.max(.76,k/alto);k=Math.min(alto,max/n/e)}if(k<piso&&f!=='alta')return cabe('alta',t.toUpperCase(),alto,max);return{f,t,k,e,n:n*k*e}}
// Escribe centrado en (x,y). arco(u) corre cada letra hacia abajo según dónde cae.
function escribe(f,t,x,y,alto,max,arco=()=>0){if(f==='cursiva'&&/[GJPQYgjpqy]/.test(t)&&t.length>4){alto*=.9;y-=alto*.06}const q=cabe(f,t,alto,max),a=q.k/100,b=a*q.e;let u=-q.n/2,d='';for(const c of q.t){if(c===' '){u+=(30+FUENTES[q.f].t)*b;continue}const g=letra(q.f,c);if(!g)continue;d+=mueve(g[1],(X,Y)=>[x+u+X*b,y+(Y-50)*a+arco(u+X*b)]);u+=(g[0]+FUENTES[q.f].t)*b}return{d,k:q.k}}
// Escribe sobre la elipse, arriba (lado 1) o abajo (lado -1), con las letras siempre derechas.
function enElipse(f,t,cx,cy,rx,ry,alto,max,lado){const q=cabe(f,t,alto,max*.985,4.600),a=q.k/100,b=a*q.e,RX=rx-lado*q.k/2,RY=ry-lado*q.k/2,P=[[0,0]];let n=0;const N=240,en=i=>{const w=i/N*Math.PI;return[Math.sin(w)*RX,-lado*Math.cos(w)*RY]};for(let i=1;i<=N;i++){const p=en(i-1),r=en(i);n+=Math.hypot(r[0]-p[0],r[1]-p[1]);P.push([n,i])}
 const pos=u=>{const s=Math.sign(u)||1,v=Math.min(Math.abs(u),n-.01);let i=1;while(P[i][0]<v)i++;const w=(i-1+(v-P[i-1][0])/(P[i][0]-P[i-1][0]))/N*Math.PI*s;return[cx+Math.sin(w)*RX,cy-lado*Math.cos(w)*RY,Math.atan2(lado*Math.sin(w)*RY,Math.cos(w)*RX)]}
 let u=-q.n/2,d='';for(const c of q.t){if(c===' '){u+=(30+FUENTES[q.f].t)*b;continue}const g=letra(q.f,c);if(!g)continue;const w=g[0]*b,[x,y,h]=pos(u+w/2),C=Math.cos(h),S=Math.sin(h);d+=mueve(g[1],(X,Y)=>{const i=X*b-w/2,j=(Y-100)*a;return[x+i*C-j*S,y+i*S+j*C]});u+=w+FUENTES[q.f].t*b}return{d,w:q.n/n/2*TAU}}
// ---- Adornos: lugar que ocupan arriba, abajo y a los lados.
const ADORNOS={nada:{n:'Sin adorno'},laureles:{n:'Laureles',lado:12,bajo:4},corona:{n:'Corona',alto:23},mural:{n:'Corona mural',alto:18,mural:1},cinta:{n:'Cinta',bajo:8,cinta:1},coronaCinta:{n:'Corona y cinta',alto:23,bajo:8,cinta:1},muralCinta:{n:'Mural y cinta',alto:18,mural:1,bajo:8,cinta:1},laurelesCinta:{n:'Laureles y cinta',lado:12,bajo:8,cinta:1}}
const TONOS={c3:{n:'Color 3'},c1:{n:'Color 1'},c2:{n:'Color 2'},claro:{n:'Marfil',c:CREMA},oscuro:{n:'Noche',c:'#231a2b'},oro:{n:'Dorado',c:ORO},natural:{n:'A color'}}
const LUGARES={jefe:{n:'Franja arriba'},centro:{n:'En el centro'},monograma:{n:'Entrelazadas'},cinta:{n:'En la cinta'}}
// ---- Saneo: entra cualquier cosa, sale una receta completa. Lo que una receta vieja no trae queda como se dibujaba antes.
const tiene=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)
const color=v=>{if(typeof v!=='string')return'';const s=v.trim().toLowerCase();return/^#[0-9a-f]{6}$/.test(s)?s:/^#[0-9a-f]{3}$/.test(s)?'#'+[...s.slice(1)].map(c=>c+c).join(''):''}
const siglas=v=>typeof v==='string'?v.slice(0,40).toUpperCase().replace(/Ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'Ñ').replace(/[^A-ZÑ0-9]/g,'').slice(0,4):''
const rotulo=v=>typeof v==='string'?v.slice(0,40).toUpperCase().normalize('NFC').replace(/[ÀÄÂ]/g,'A').replace(/Ü/g,'U').replace(/[^A-ZÑÁÉÍÓÚ0-9 .-]/g,'').replace(/ +/g,' ').trim().slice(0,20).trim():''
const anno=v=>/^(1[89]|20)\d\d$/.test(typeof v==='number'||typeof v==='string'?String(v):'')?String(v):''
const BASE={forma:'clasico',borde:'plata',division:'mitades',c1:'#1f63c6',c2:'#f4f1e6',c3:'#ffc62e',simbolo:'estrella',tono:'c3',iniciales:'',lugar:'jefe',estrellas:0,adorno:'nada',cabeza:'nada',suelo:'nada',orla:'nada',fuente:'bloque',texto:'',anio:''}
function limpio(spec,colores){let q={};const c=Array.isArray(colores)?colores:[];try{if(spec&&typeof spec==='object')for(const k in BASE)q[k]=spec[k]}catch{q={}}
 const op=(k,o)=>tiene(o,q[k])?q[k]:BASE[k],n=typeof q.estrellas==='number'||typeof q.estrellas==='string'?Math.round(Number(q.estrellas)):0
 return{forma:op('forma',FORMAS),borde:op('borde',BORDES),division:op('division',DIVISIONES),c1:color(q.c1)||color(c[0])||BASE.c1,c2:color(q.c2)||color(c[1])||BASE.c2,c3:color(q.c3)||color(c[2])||BASE.c3,simbolo:op('simbolo',SIMBOLOS),tono:op('tono',TONOS),iniciales:siglas(q.iniciales),lugar:op('lugar',LUGARES),estrellas:n>0?Math.min(5,n):0,adorno:op('adorno',ADORNOS),cabeza:op('cabeza',CABEZAS),suelo:op('suelo',SUELOS),orla:op('orla',ORLAS),fuente:op('fuente',FUENTES),texto:rotulo(q.texto),anio:anno(q.anio)}}
// Los tres escudos de siempre (club.js, badge): misma silueta, mismos colores, mismo signo.
const deViejo=(crest,kit)=>{const k=Array.isArray(kit)?kit:[];return limpio({forma:'clasico',borde:'fino',division:'liso',simbolo:['rayo','estrella','uve'][crest]||'rayo',tono:'c2',c1:k[0],c2:k[1],c3:'#ffd266'},['#008988','#fff4d7'])}
// ---- Contraste: qué fondos toca el símbolo y qué contorno lo despega de todos.
const fondos=s=>s.division==='liso'?[s.c1]:s.division==='aro'?[s.c2]:[s.c1,s.c2]
const conSim=s=>!(s.iniciales&&(s.lugar==='centro'||s.lugar==='monograma')),natural=s=>s.tono==='natural'&&conSim(s)&&SIMBOLOS[s.simbolo].nat
const tinta=s=>{const n=natural(s);return n?n.t:s.tono==='natural'?s.c3:TONOS[s.tono].c||s[s.tono]}
const contorno=(t,F)=>{const v=c=>Math.min(contraste(c,t)*1.4,...F.map(f=>Math.max(contraste(c,f),contraste(t,f))));return contraste(TINTA,t)>=4||v(TINTA)>=v(CREMA)?TINTA:CREMA}
// Si entre los dos fondos no alcanza un contorno, lleva un segundo por fuera (halo).
const legible=s=>{const F=fondos(s),t=tinta(s),k=natural(s)?TINTA:contorno(t,F),uno=Math.min(...F.map(f=>Math.max(natural(s)?0:contraste(t,f),contraste(k,f)))),h=uno<3?k===TINTA?CREMA:TINTA:'';return{tinta:t,contorno:k,halo:h,fondos:F,propio:Math.min(...F.map(f=>contraste(t,f))),borde:contraste(t,k),peor:h?Math.min(...F.map(f=>Math.max(contraste(t,f),contraste(k,f),contraste(h,f)))):uno}}
const sobre=(f,L)=>L.find(c=>contraste(c,f)>=4)||[...L,TINTA,CREMA].sort((a,b)=>contraste(b,f)-contraste(a,f))[0]
// Los materiales del símbolo: color pleno, sombra y luz. A una sola tinta, los de apoyo salen de ella.
function materiales(s,L){const n=natural(s),T=L.tinta,cl=luz(T)>.35,os=luz(T)<.03,G=n?{w:CREMA,...n}:{t:T,a:os?mezcla(T,'#ffffff',.3):mezcla(T,'#20123a',cl?.3:.34),b:os?mezcla(T,'#ffffff',.18):mezcla(T,'#20123a',cl?.46:.5),c:os?mezcla(T,'#ffffff',.24):mezcla(T,'#20123a',cl?.38:.42),d:mezcla(T,cl?'#20123a':'#ffffff',.2),e:T,w:mezcla(T,'#ffffff',cl?.62:os?.8:.72)},o={k:{b:L.contorno===CREMA&&!n?CREMA:TINTA}};if(!n&&L.contorno===CREMA)o.k.b=mezcla(CREMA,T,.08)
 for(const k in G){const c=G[k],l=luz(c);o[k]={b:c,s:l<.03?mezcla(c,'#000008',.42):mezcla(c,l>.6?'#3a3f78':'#1a0f38',l>.6?.24:.34),l:mezcla(c,'#ffffff',l<.03?.26:l>.6?.75:.42)}}return o}
// ---- Calce: el símbolo crece hasta donde la silueta lo deja respirar. Se prueba con su contorno de afuera y se guarda.
const CAL=new Map()
function calce(id,pts,F,cx,cy,t,aire,y0,y1){let v=CAL.get(id);if(v)return v
 const H=casco(pts),pol=F.p||=aplana(F.d),mx=(Math.min(...H.map(p=>p[0]))+Math.max(...H.map(p=>p[0])))/2,my=(Math.min(...H.map(p=>p[1]))+Math.max(...H.map(p=>p[1])))/2
 const entra=(x,y)=>{if(y<y0||y>y1)return false;let c=false,m=1e9;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const a=pol[i],b=pol[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;const dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,u=n?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/n)):0;m=Math.min(m,(x-a[0]-u*dx)**2+(y-a[1]-u*dy)**2)}return c&&m>=aire*aire}
 busca:for(let e=t*1.14;e>12;e*=.96)for(const d of[0,-2.500,2.500,-5,5,-8,8,-11,11])if(H.every(p=>entra(cx+(p[0]-mx)*e/100,cy+d+(p[1]-my)*e/100))){v=[cx-mx*e/100,cy+d-my*e/100,e/100];break busca}
 v||=[cx-mx*.2,cy-my*.2,.2];if(CAL.size>3000)CAL.clear();CAL.set(id,v);return v}
const medida=d=>{const p=aplana(d),x=p.map(q=>q[0]),y=p.map(q=>q[1]);return[Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)]}
const ptsDe=(S,k,L)=>S['h'+k]||=L.filter(q=>/^[^k]$/.test(q[0])).flatMap(q=>q[1].split(/(?=M)/).flatMap(aplana))
// ---- Plano: qué va y dónde, para cualquiera de las versiones. Todo en la caja de la silueta; k, X, Y la llevan a la caja de 100 por 120.
const MONO2=[[-18,-12],[18,12]],MONO3=[[-27,-13],[27,-13],[0,17]]
function plano(spec,ver){const s=limpio(spec),F=FORMAS[s.forma],fino=ver==='completa'||ver==='mono',chico=ver==='mini'||ver==='bordada',A=chico?ADORNOS.nada:ADORNOS[s.adorno],B=BORDES[s.borde],gr=chico?Math.max(B.w*.8,8):s.orla==='nombre'&&F.o?B.w*.72:B.w
 const estrellas=chico?0:s.estrellas,sub=estrellas?(A.alto?13:15):0,arriba=sub+(A.alto||0),abajo=A.bajo||0,lado=A.lado||0,V=F.v||=medida(F.d),an=V[1]-V[0]+gr,al=V[3]-V[2]+gr,k=Math.min((100-lado*2)/an,(120-arriba-abajo)/al),X=50-(V[0]+V[1])/2*k,Y=arriba+(120-arriba-abajo-al*k)/2+(gr/2-V[2])*k
 const pol=F.p||=aplana(F.d),conCentro=!conSim(s),hayS=!conCentro&&s.simbolo!=='nada'
 const conJefe=s.iniciales&&s.lugar==='jefe'&&!(chico&&hayS),cabeza=chico?'nada':s.cabeza,jefe=conJefe||cabeza!=='nada'
 const orla=chico||s.orla==='nada'?'':s.orla==='nombre'&&!F.o?'puntos':s.orla,bo=orla?orla==='nombre'?fino?11.5:8.5:fino?7:5.5:0,j=F.j+(orla?bo*.55:0)
 const anio=fino&&s.anio,anioOrla=anio&&orla==='nombre',ancho=(y,m=0)=>{const p=recorta(pol,r4(-20,y,140,.5)).map(v=>v[0]);return p.length?(Math.min(50-Math.min(...p),Math.max(...p)-50)-m)*2:0}
 const[sx,sy,st]=F.s,jy=jefe?j+1.5:-99,pisoC=A.cinta?(94-Y)/k:999;let pie=0,piso=pisoC
 if(anio&&!anioOrla){const fin=Math.min(V[3]-gr/2-bo-3,pisoC-1);for(let y=fin;y>fin-40;y-=1)if(ancho(y+2.5,(gr/2+bo)*1.12)>Math.min(29,largo(s.fuente,s.anio)*.094)+4){pie=y;break}if(pie)piso=Math.min(piso,pie-11.5)}
 const L=legible(s),aire=gr/2+bo+(chico?2.6:bo?1.9:3.2)+(L.halo?1.7:0),techo0=jy>0?jy+2:-99
 const cy=jefe?(jy+Math.min(piso,sy+st*.56+(s.suelo!=='nada'?2:0)))/2:piso<900?Math.min(sy-3.5,(V[2]+gr/2+bo+piso)/2):sy,llave=[s.forma,s.borde,jefe,A.cinta,lado,arriba,ver==='mono'?'completa':ver,L.halo,orla,!!pie].join()
 const fijo=s.forma==='clasico'&&!jefe&&!A.cinta&&!orla&&!pie&&['rayo','estrella','uve'].includes(s.simbolo)
 let sim=null,let2=null
 if(hayS){const S=SIMBOLOS[s.simbolo],P=chico&&S.m||S.p,t=st*(S.e||1)*(chico?1.1:1);sim={P,v:fijo?[sx-.5*56,50-.5*56,.56]:calce(s.simbolo+llave,ptsDe(S,P===S.p?'p':'m',P),F,sx,cy,t,aire,techo0,piso)}}
 else if(conCentro){const t=s.iniciales,mono=s.lugar==='monograma'&&t.length>1&&t.length<4&&!chico,f=s.fuente;let pz;if(mono){const Q=t.length===2?MONO2:MONO3,a=t.length===2?80:64;pz=[...caso(f,t).toUpperCase()].map((c,i)=>escribe(f,c,50+Q[i][0],50+Q[i][1],i===2?a*1.1:a,999).d)}else pz=[escribe(f,caso(f,t),50,50,60,400).d]
  const d=pz.join(''),v=calce('L'+t+f+mono+llave,aplana(d.replace(/Z/g,'').replace(/(?!^)M/g,'L')),F,sx,cy,st*(mono?1.1:.94),aire-1,jy,piso);let2={pz,v,mono}}
 const techo=x=>recorta(pol,r4(x-.5,-20,1,160)).reduce((m,p)=>Math.min(m,p[1]),200)
 return{s,F,A,B,gr,k,X,Y,pol,estrellas,conJefe,cabeza,jefe,orla,bo,j,anio,anioOrla,pie,L,sim,let2,ancho,techo,fino,chico,sx,sy,V}}
const campo2=(q)=>{const{s,F,pol,sx,sy,jefe}=q;if(s.division==='aro'){const e=q.chico?.86:.68;return mueve(F.d,(x,y)=>[50+(x-50)*e,F.s[1]+(y-F.s[1])*e])};return DIVISIONES[s.division].z(sx,jefe?sy+6:sy,F.h).map(z=>{const p=recorta(pol,z);return p.length>2?poli(p):''}).join('')}
const colJefe=s=>contraste(s.c3,s.c1)<1.25&&contraste(s.c3,s.c2)<1.25?TINTA:s.c3
function letrasJefe(q){const{s,ancho,techo,j,gr,bo}=q,pie=j-3.2;let a=Math.min(14,pie-techo(50)-gr/2-bo-2),e;for(;a>5;a-=.5){e=escribe(s.fuente,caso(s.fuente,s.iniciales),50,pie-a/2,a,99);if(largo(s.fuente,caso(s.fuente,s.iniciales))*a/100<=ancho(pie-a,gr*.62+bo))break}return e.d}
// Puntadas o vueltas de soga a lo largo del borde.
function aLoLargo(pol,paso,f){let d='',t=0;for(let i=0;i<pol.length;i++){const a=pol[i],b=pol[(i+1)%pol.length],n=Math.hypot(b[0]-a[0],b[1]-a[1]);if(n<.01)continue;const ux=(b[0]-a[0])/n,uy=(b[1]-a[1])/n;for(;t<n;t+=paso)d+=f(a[0]+ux*t,a[1]+uy*t,ux,uy);t-=n}return d}
const SOGA=(an,l=3.4)=>(x,y,ux,uy)=>'M'+R(x-uy*an-ux*l)+' '+R(y+ux*an-uy*l)+'L'+R(x+uy*an+ux*l)+' '+R(y-ux*an+uy*l),PUNTO=l=>(x,y,ux,uy)=>'M'+R(x-ux*l)+' '+R(y-uy*l)+'L'+R(x+ux*l)+' '+R(y+uy*l),BOLA=r=>(x,y)=>circ(x,y,r)
// ---- Versiones planas: mini y bordada. Trazos sueltos que sirven igual en SVG, en Canvas y doblados sobre la camiseta.
function capas(spec,ver='mini'){const q=plano(spec,ver),{s,F,k,X,Y,gr,B,pol,L,jefe,conJefe,j}=q,o=[],pon=(d,f,l,a)=>{if(d)o.push({d,...(f?{f}:{}),...(l?{s:l,a:R(a)}:{})})},P=d=>corre(d,k,X,Y),sil=P(F.d),w=v=>v*k,bord=ver==='bordada'
 pon(sil,s.c1);pon(P(campo2(q)),s.c2)
 if(s.suelo!=='nada'&&SUELOS[s.suelo].c&&s.suelo!=='noche'&&!conJefe){const p=recorta(pol,r4(-9,F.h*.8,120,80));if(p.length>2)pon(P(poli(p)),SUELOS[s.suelo].c)}
 if(conJefe){const c=colJefe(s),p=recorta(pol,r4(-9,-9,120,j+9));if(p.length>2)pon(P(poli(p)),c);pon(P(letrasJefe(q)),sobre(c,[s.c1,s.c2]))}
 const oro=['oro','esmalte'].includes(s.borde),met=oro?'#f0b62c':['plata','tachas'].includes(s.borde)?'#d9e1e8':s.borde==='cuerda'?'#e2bf78':s.borde==='puntada'?s.c2:s.borde==='perlas'?CREMA:s.c3
 pon(sil,'',TINTA,w(gr));pon(sil,'',met,w(gr-3));if(s.borde==='doble'||s.borde==='esmalte')pon(sil,'',s.borde==='doble'?contraste(s.c3,TINTA)<3?CREMA:TINTA:s.c1,w(gr*.26))
 if(bord||s.borde==='cuerda')pon(P(aLoLargo(pol,bord?6:11,SOGA((gr-4)/2,1.6))),'',mezcla(met,TINTA,.32),w(1.3))
 const g=L.contorno,cx=(d,a)=>{if(L.halo)pon(d,'',L.halo,a+3.4);pon(d,'',g,a)}
 if(q.let2){const[vx,vy,vz]=q.let2.v,d=P(corre(q.let2.pz.join(''),vz,vx,vy));cx(d,Math.max(4.6*k,3));pon(d,L.tinta)}
 else if(q.sim){const[vx,vy,vz]=q.sim.v,z=vz*k,Q=d=>corre(d,z,vx*k+X,vy*k+Y),M=materiales(s,L),gg=8.6*Math.min(z,.62),J=q.sim.P,lle=J.filter(p=>/^[^k]$/.test(p[0])&&!p[2]).map(p=>Q(p[1])).join(''),lin=J.filter(p=>/^[^k]$/.test(p[0])&&p[2])
  for(const[c,m]of L.halo?[[L.halo,3.4],[g,0]]:[[g,0]]){if(lle)pon(lle,'',c,gg+m);for(const p of lin)pon(Q(p[1]),'',c,gg+m+p[2]*z)}
  // Lo del mismo color que va seguido se junta en un solo trazo.
  const pieza=ver==='mini'||q.sim.P!==SIMBOLOS[s.simbolo].p;for(const[r,d,a]of J){if(!pieza&&(r[1]||r==='k'&&a<2.4))continue;const c=M[r[0]]?.[r[1]==='s'?'s':r[1]==='l'?'l':'b'],u=o.at(-1);if(a)pon(Q(d),'',c,a*z);else if(u.f===c&&!u.s)u.d+=Q(d);else pon(Q(d),c)}}
 return{o,s}}
const figura=(spec,{simple=false}={})=>({w:100,h:120,t:capas(spec,simple?'bordada':'mini').o})
// ---- SVG con relieve: completa, simple y mono. § es la marca que se cambia por un nombre único al ponerlo en la página.
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const C=(d,f,x='')=>d?'<path d="'+d+'" fill="'+f+'"'+x+'/>':'',Lin=(d,c,a,x='')=>d?'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+R(a)+'"'+x+'/>':''
const grad=(n,c,x='0 0 1 1',us)=>{const[a,b,d,e]=x.split(' ');return'<linearGradient id="§'+n+'" x1="'+a+'" y1="'+b+'" x2="'+d+'" y2="'+e+'"'+(us?' gradientUnits="userSpaceOnUse"':'')+'>'+c.map(([t,k,p=1])=>'<stop offset="'+t+'" stop-color="'+k+'"'+(p<1?' stop-opacity="'+p+'"':'')+'/>').join('')+'</linearGradient>'}
const U=(n,x='')=>'<use href="#§'+n+'"'+x+'/>',url=n=>'url(#§'+n+')'
// Una lista de piezas con luz arriba a la izquierda, sombra abajo a la derecha y tinta: así se talla todo lo ilustrado.
function tallado(J,M,o,{ink=1.7,afuera=5,halo='',fino=true,z=1}={}){let defs='',h='',cont='',ha='';const K=M.k.b
 J.forEach(([r,d,a],i)=>{const m=M[r[0]],mod=r[1],base=r[0]!=='k'&&!mod,n=o+i;if(!m)return
  if(!fino&&(r==='k'&&a&&a<1.9))return
  if(base){if(a){cont+=Lin(d,K,a+afuera);if(halo)ha+=Lin(d,halo,a+afuera+2.9/z*.6)}else{defs+='<path id="§'+n+'" d="'+d+'"/>';cont+=U(n,' stroke="'+K+'" stroke-width="'+R(afuera)+'" fill="'+K+'"');if(halo)ha+=U(n,' stroke="'+halo+'" stroke-width="'+R(afuera+2.9/z*.6)+'" fill="'+halo+'"')}}
  if(a){if(base){h+=Lin(d,K,a+ink*2)+Lin(d,m.b,a)+Lin(d,m.l,a*.34,' stroke-opacity=".7" transform="translate('+R(-a*.16)+' '+R(-a*.16)+')"')}else h+=Lin(d,r[0]==='k'?K:mod==='s'?m.s:mod==='l'?m.l:m.b,a);return}
  if(!base){h+=C(d,r[0]==='k'?K:mod==='s'?m.s:mod==='l'?m.l:m.b);return}
  const b=medida(d),t=Math.min(b[1]-b[0],b[3]-b[2]),s=Math.max(.8,Math.min(3.8,t*.1)),l=Math.max(.5,Math.min(1.7,t*.05))
  defs+='<clipPath id="§'+n+'c"><use href="#§'+n+'"/></clipPath>'
  h+='<g clip-path="'+url(n+'c')+'">'+U(n,' fill="'+m.l+'"')+U(n,' fill="'+m.b+'" transform="translate('+R(l)+' '+R(l*1.15)+')"')+'<path d="M-90-90H190V190H-90Z'+d+'" fill="'+m.s+'" fill-rule="evenodd" transform="translate('+R(-s)+' '+R(-s*.8)+')"/></g>'+U(n,' fill="none" stroke="'+K+'" stroke-width="'+ink+'"')})
 return{defs,cuerpo:h,cont:ha+cont}}
const matDe=c=>{const l=luz(c);return{b:c,s:l<.03?mezcla(c,'#000008',.42):mezcla(c,l>.6?'#3a3f78':'#1a0f38',l>.6?.24:.34),l:mezcla(c,'#ffffff',l<.03?.26:l>.6?.75:.42)}},TIN={b:TINTA}
function relieve(spec,ver){const q=plano(spec,ver),{s,F,A,k,X,Y,gr,pol,L,jefe,conJefe,cabeza,j,orla,bo,fino,V}=q;let D='',h='';const T=' transform="translate('+R(X)+' '+R(Y)+') scale('+(Math.round(k*1e4)/1e4)+')"',us=1
 const oro=['oro','esmalte'].includes(s.borde),plata=['plata','tachas'].includes(s.borde),met=oro||plata
 D+='<path id="§sil" d="'+F.d+'"/><clipPath id="§c"><use href="#§sil"/></clipPath>'
  +grad('m',oro?[[0,'#fff3b8'],[.28,'#f5bf35'],[.6,'#c98312'],[1,'#8a4c07']]:[[0,'#ffffff'],[.3,'#d3dbe3'],[.62,'#8f9eac'],[1,'#566472']],'8 4 92 108',us)
  +grad('n',oro?[[0,'#c27a10'],[.45,'#ffd95a'],[1,'#fff6c4']]:[[0,'#9fadb9'],[.45,'#eef3f7'],[1,'#ffffff']],'8 4 92 108',us)
  +grad('b',[[0,'#ffffff',.34],[.4,'#ffffff',.04],[.55,'#000018',0],[1,'#000018',.36]],'50 0 50 '+F.h,us)
  +grad('e',[[0,'#ffffff',.16],[.5,'#ffffff',0],[.5,'#000018',.11],[1,'#000018',.02]],'0 0 1 0')
  +grad('o',[[0,'#fff2a6'],[.45,'#ffc62e'],[1,'#e08a12']],'0 0 0 1')+grad('i',[[0,'#ffffff',.42],[.5,'#ffffff',0],[1,'#14001e',.24]],'0 0 0 1')
 // laureles, detrás de todo
 if(A.lado){const H=[],cy=63,ry=49;for(let i=0;i<9;i++){const t=(102+i*13.5)*Math.PI/180,x=50+Math.cos(t)*38.6,y=cy+Math.sin(t)*ry,a=Math.atan2(-Math.cos(t)*ry,Math.sin(t)*40)+Math.PI;H.push(hoja(x,y,a-.5,15.5,6.2));H.push(hoja(x,y,a+.62,13.5,6.2))}
  const ma=oro?{a:matDe('#e9ae2b'),b:matDe('#a86c12'),k:TIN}:{a:matDe('#4bab4e'),b:matDe('#2c7f3c'),k:TIN},tallo='M50 112Q13 106 8.600 64Q8.200 53 11.500 43',v=mueve(tallo,(x,y)=>[100-x,y]),t=tallado([['b',tallo+v,1.8],...H.flatMap(d=>[['a',d],['a',mueve(d,(x,y)=>[100-x,y])]])],ma,'h',{ink:.8,afuera:3.6,fino});D+=t.defs;h+=t.cont+t.cuerpo}
 h+='<g'+T+'>'+U('sil',' fill="#12001c" fill-opacity=".001"')+'<g clip-path="'+url('c')+'">'+U('sil',' fill="'+s.c1+'"')
 const c2=campo2(q);h+=C(c2,s.c2)+(fino&&c2?Lin(c2,'#14082a',.9,' stroke-opacity=".38"'):'')
 if(s.suelo!=='nada'){const y=Math.round(q.pie?Math.min(F.h*.68,q.pie-20):F.h*(A.cinta?.6:.7));for(const[c,d,a]of SUELOS[s.suelo].z(y))h+=a?Lin(d,c,a):C(d,c);if(s.suelo!=='noche'&&s.suelo!=='agua')h+=Lin(SUELOS[s.suelo].z(y)[0][1],TINTA,1.1,' stroke-opacity=".7"')}
 // orla: una guarda del ancho del borde para adentro, con filete de metal
 const oc=s.c1,ot=sobre(oc,[s.c3,s.c2]),fil=met?oro?'#f3bd35':'#dfe6ec':s.c3
 if(orla){const a=gr+bo*2;h+=U('sil',' fill="none" stroke="'+TINTA+'" stroke-width="'+R(a+4.4)+'"')+U('sil',' fill="none" stroke="'+fil+'" stroke-width="'+R(a+2.6)+'"')+U('sil',' fill="none" stroke="'+TINTA+'" stroke-width="'+R(a+.8)+'" stroke-opacity=".55"')+U('sil',' fill="none" stroke="'+oc+'" stroke-width="'+R(a)+'"')}
 // jefe
 const jd=()=>{const p=recorta(pol,r4(-9,-9,120,j+9));return p.length>2?poli(p):''}
 if(jefe){const c=cabeza==='almenas'?s.c3:colJefe(s),y=R(j),o2=contraste(c,s.c1)>1.4?s.c1:s.c2,am=R((gr+bo*2)/2);let d='<clipPath id="§j"><path d="'+jd()+'"/></clipPath>'
  if(cabeza==='almenas'){h+=C('M-9-9H109V'+y+Array.from({length:7},(_,i)=>'H'+(101-i*16)+'V'+R(j+6)+'H'+(93-i*16)+'V'+y).join('')+'H-9Z',c)+Lin('M109 '+y+Array.from({length:7},(_,i)=>'H'+(101-i*16)+'V'+R(j+6)+'H'+(93-i*16)+'V'+y).join('')+'H-9',TINTA,1.8)}
  else{D+=d;let in2='';if(cabeza==='toldo')in2=Array.from({length:6},(_,i)=>C('M'+(-2+i*18)+'-9H'+(7+i*18)+'V'+R(j)+'H'+(-2+i*18)+'Z',o2)).join('');if(cabeza==='damero')in2=C(Array.from({length:24},(_,i)=>poli(r4(2+(i%8*2+(i>>3)%2)*8,j-8*((i>>3)+1),8,8))).join(''),o2);if(cabeza==='soles')in2=C([-5,-3,-1,1,3,5].map(i=>poli([[50+i*2,y],[50+i*3.4,y],[50+i*26+13,-40],[50+i*26-13,-40]])).join(''),o2)
   h+='<g clip-path="'+url('j')+'">'+C('M-9-9H109V'+y+'H-9Z',c)+in2+'</g>'
   if(cabeza==='toldo')h+=Array.from({length:12},(_,i)=>{const x=-2+i*9;return C('M'+x+' '+R(j-.5)+'H'+(x+9)+'Q'+(x+9)+' '+R(j+6)+' '+(x+4.5)+' '+R(j+6)+'Q'+x+' '+R(j+6)+' '+x+' '+R(j-.5)+'Z',i%2?c:o2,' stroke="'+TINTA+'" stroke-width="1.1"')}).join('');else h+=Lin('M-9 '+R(j+.8)+'H109',TINTA,3.8)+Lin('M-9 '+R(j+.8)+'H109',fil,1.5)}
  if(cabeza==='estrellas'&&!conJefe){const y2=(q.techo(50)+gr/2+bo+j)/2+.6,w=q.ancho(y2,gr/2+bo+4),n=w>54?5:3,t=Math.min(6,(j-q.techo(50)-gr/2-bo)/2.6);h+=Array.from({length:n},(_,i)=>C(astro(5,t,t*.45,50+(i-(n-1)/2)*w/n,y2),sobre(c,[s.c1,s.c2]))).join('')}}
 h+='</g>'
 // luz del campo: pliegue al medio, brillo arriba y sombra que tira el borde hacia adentro
 h+='<g clip-path="'+url('c')+'">'+U('sil',' fill="'+url('b')+'"')+U('sil',' fill="'+url('e')+'"')+(orla?'':U('sil',' fill="none" stroke="#12001c" stroke-opacity=".2" stroke-width="'+R(gr+5)+'"')+U('sil',' transform="translate(1.1 1.8)" fill="none" stroke="#12001c" stroke-opacity=".26" stroke-width="'+R(gr+1.5)+'"'))+'</g>'
 // orla: lo que lleva encima
 if(orla){const mid=gr/2+bo/2;if(orla==='nombre'){const[cx,cy,rx,ry]=F.o,RX=rx-mid,RY=ry-mid,t=s.texto||s.iniciales,per=Math.PI*(RX+RY),ab=q.anioOrla;if(fino){const m=per*(t.length>13?.72:ab?.56:.6);const e=enElipse(s.fuente,t||'CLUB',cx,cy,RX,RY,bo*.72,m,1),w=e.w;h+=C(e.d,ot);if(ab)h+=C(enElipse(s.fuente,s.anio,cx,cy,RX,RY,bo*.66,per*.2,-1).d,ot);const sep=ab?(w/2+Math.PI*.83)/2:w/2+.17;for(const g of[sep])for(const z of[-1,1])h+=C(astro(5,bo*.2,bo*.09,cx+Math.sin(g)*RX*z,cy-Math.cos(g)*RY),ot);if(!ab)h+=C(astro(5,bo*.3,bo*.135,cx,cy+RY),ot)}else h+=C(Array.from({length:20},(_,i)=>circ(cx+Math.sin(i*TAU/20)*RX,cy-Math.cos(i*TAU/20)*RY,1.7)).join(''),ot)}
  else if(orla!=='lisa'){const adent=adentro(F,mid),f=orla==='puntos'?BOLA(1.7):orla==='estrellas'?(x,y)=>astro(5,2.9,1.3,x,y):(x,y,ux,uy)=>{const a=Math.atan2(uy,ux);return hoja(x,y,a-.5,7.6,3)+hoja(x,y,a+.5,7.6,3)};h+=C(aLoLargo(adent,orla==='puntos'?6.2:orla==='estrellas'?11:7.4,f),ot)}}
 if(conJefe){const c=cabeza==='toldo'||cabeza==='damero'||cabeza==='soles'?s.c3:colJefe(s),d=letrasJefe(q),t=sobre(colJefe(s),[s.c1,s.c2]);h+=(cabeza!=='nada'&&cabeza!=='lisa'&&cabeza!=='almenas'?Lin(d,colJefe(s),4.4):'')+C(d,t)}
 // símbolo o letras grandes
 const M=materiales(s,L)
 if(q.sim){const[vx,vy,vz]=q.sim.v,t=tallado(q.sim.P,M,'s',{ink:R(Math.min(2.1,.95/vz)),afuera:R(4.3/vz),halo:L.halo,fino,z:vz}),G='<g transform="translate('+R(vx)+' '+R(vy)+') scale('+(Math.round(vz*1e4)/1e4)+')">';D+=t.defs;h+=G+'<g transform="translate(1.6 3.4)" opacity=".3">'+t.cont.replace(/#[0-9a-f]{6}/g,'#12001c')+'</g>'+t.cont+t.cuerpo+'</g>'}
 else if(q.let2){const{pz,v,mono}=q.let2,a=R(4.4/v[2]),G='<g transform="translate('+R(v[0])+' '+R(v[1])+') scale('+(Math.round(v[2]*1e4)/1e4)+')">',ta=L.tinta,mm=matDe(ta);D+=grad('t',[[0,mm.l],[.45,ta],[1,mezcla(ta,mm.s,.75)]],'0 0 0 1')
  const una=d=>(L.halo?Lin(d,L.halo,a*1.7):'')+Lin(d,L.contorno,a),c9=mono&&[s.c3,s.c2,s.c1,ORO].find(c=>contraste(c,ta)>1.45&&Math.min(...L.fondos.map(f=>contraste(c,f)))>1.45)||ta,otra=(d,c=ta)=>C(d,c)+(c===ta?C(d,url('t')):'')+(s.fuente==='romana'?'':Lin(d,mm.l,R(.5/v[2]),' stroke-opacity=".55"'));h+=G+'<g transform="translate(1.6 3.4)" opacity=".3">'+Lin(pz.join(''),'#12001c',a)+'</g>'
  if(!mono)h+=una(pz[0])+otra(pz[0]);else{h+=una(pz.join(''));pz.forEach((d,i)=>h+=Lin(d,L.contorno,a*.8)+otra(d,i===pz.length-1?c9:ta));D+='<clipPath id="§x"><path d="M-60 50H160V190H-60Z"/></clipPath>';h+='<g clip-path="'+url('x')+'">'+Lin(pz[0],L.contorno,a*.8)+otra(pz[0])+'</g>';if(pz[2])D+='<clipPath id="§y"><path d="M50-60H160V50H50Z"/></clipPath>',h+='<g clip-path="'+url('y')+'">'+Lin(pz[1],L.contorno,a*.8)+otra(pz[1])+'</g>'}h+='</g>'}
 if(q.pie){const c=s.suelo!=='nada'&&SUELOS[s.suelo].c?SUELOS[s.suelo].c:null,f=q.L.fondos,t=c?sobre(c,[s.c3,CREMA]):sobre(f[0],[s.c3,s.c2,CREMA]),d=escribe(s.fuente,s.anio,50,q.pie-4.4,9.4,Math.min(29,q.ancho(q.pie,gr/2+bo+1.5))).d;h+=Lin(d,contraste(t,TINTA)>3?TINTA:CREMA,2)+C(d,t)}
 // borde
 const sl=(c,a,x='')=>U('sil',' fill="none" stroke="'+c+'" stroke-width="'+R(a)+'"'+x);h+=sl(TINTA,gr)
 if(s.borde==='fino')h+=sl(s.c3,gr-2.6)+sl(url('b'),gr-2.6)
 else if(s.borde==='doble')h+=sl(s.c3,gr-2.6)+sl(contraste(s.c3,TINTA)<3?CREMA:TINTA,gr*.3)+sl(url('b'),gr-2.6)
 else if(s.borde==='esmalte')h+=sl(url('m'),gr-2.6)+sl(TINTA,gr*.46,' stroke-opacity=".75"')+sl(contraste(s.c1,ORO)>2?s.c1:s.c2,gr*.34)+sl('#ffffff',1,' stroke-opacity=".35" transform="translate(-.6 -.8)"')
 else if(met){h+=sl(url('m'),gr-2.8)+sl(url('n'),gr*.34);if(s.borde==='tachas'&&fino)h+=C(aLoLargo(pol,11.5,BOLA(2.1)),'#4a5763')+C(aLoLargo(pol,11.5,(x,y)=>circ(x-.4,y-.5,1.3)),'#f6fafc')}
 else if(s.borde==='perlas')h+=sl(mezcla(s.c1,TINTA,.35),gr-2.6)+C(aLoLargo(pol,7.1,BOLA(2.9)),'#cbbf9f')+C(aLoLargo(pol,7.1,(x,y)=>circ(x-.5,y-.6,2.1)),'#fffaf0')
 else{const so=s.borde==='cuerda',cu=so?'#e6c682':s.c2;h+=sl(cu,gr-2.8)+Lin(aLoLargo(pol,so?6.6:8.5,so?SOGA((gr-4.2)/2,2.8):PUNTO(2.5)),so?'#8a5a2b':sobre(s.c2,[s.c1,s.c3]),so?1.7:2.3)+sl(url('b'),gr-2.8)}
 h+='</g>'
 // corona, corona mural y cinta
 if(A.alto){const top=q.techo(50)*k+Y-gr*k/2,pz=A.mural?[['b','M14 56H86V68H14Z'],['a','M10 30H24V36H28V30H36V60H28L10 60Z'],['a','M64 60V30H72V36H76V30H90V60Z'],['a','M33 22H41V28H46V22H54V28H59V22H67V64H33Z'],['a','M8 62Q50 52 92 62V74Q50 64 8 74Z'],['k','M44 62V48Q50 40 56 48V62ZM17 42H21V51H17ZM79 42H83V51H79Z'],['k','M36 34H44M56 34H64M58 42H64M26 40H32M68 40H74M14 66L20 65M34 62.500H42M62 62.500H70',1.5]]:SIMBOLOS.corona.p,M2=A.mural?{a:matDe(oro?'#eab23a':'#d8c9a6'),b:matDe('#9a8a6a'),k:TIN}:{t:matDe(ORO),a:matDe('#d9342b'),k:TIN},z=A.mural?.42:.33,t=tallado(pz,M2,'k',{ink:2,afuera:8,fino});D+=t.defs;h+='<g transform="translate('+R(50-50*z)+' '+R(top+(A.mural?5.5:5)-(A.mural?73:94)*z)+') scale('+z+')">'+t.cont+t.cuerpo+'</g>'}
 if(A.cinta){const arco=x=>5.5-((x/40)**2)*5.5,f=s.c3,t=sobre(f,[s.c1,s.c2]),ma=matDe(f),b='M9 95.500Q50 107 91 95.500V111Q50 122 9 111Z',c='M17 101L2.600 98L8.500 106L4 115L17 117.300Z',v=mueve(c,(x,y)=>[100-x,y]),pl='M9 111L17 117.300V109Z',pm=mueve(pl,(x,y)=>[100-x,y])
  D+='<path id="§ci" d="'+b+'"/><clipPath id="§cc"><use href="#§ci"/></clipPath>';h+=Lin(c+v+b,TINTA,3.6)+C(c+v,mezcla(f,ma.s,.75))+Lin(c+v,TINTA,.9)+C(pl+pm,mezcla(f,TINTA,.65))+U('ci',' fill="'+f+'"')+'<g clip-path="'+url('cc')+'">'+Lin('M9 97.400Q50 108.900 91 97.400',ma.l,1.3)+Lin('M9 109.500Q50 120.500 91 109.500',ma.s,2.2)+C('M9 90H17V120H9ZM83 90H91V120H83Z',ma.s,' fill-opacity=".45"')+'</g>'+U('ci',' fill="none" stroke="'+TINTA+'" stroke-width="1"')
  const tx=fino?s.texto||(s.lugar==='cinta'&&s.iniciales):s.lugar==='cinta'&&s.iniciales;if(tx)h+=C(escribe(s.fuente,tx,50,103.6,9,72,arco).d,t);else h+=C(astro(5,4.6,2,50,108.9)+astro(5,3.4,1.5,33,107.700)+astro(5,3.4,1.5,67,107.700),t)}
 // estrellas de campeón
 if(q.estrellas){const n=q.estrellas,paso=Math.min(17,80/n),yb=7.6,d=(r,z)=>Array.from({length:n},(_,i)=>{const u=i-(n-1)/2;return[50+u*paso,yb+u*u*(n>3?.55:.9)]}).map(([x,y])=>z?filos(5,r,r*.45,x,y):astro(5,r,r*.45,x,y)).join('');h+=Lin(d(6.4),TINTA,2.8)+C(d(6.4),url('o'))+C(d(6.4,1),'#d98714',' fill-opacity=".75"')}
 return'<defs>'+D+'</defs>'+h}
// La silueta corrida hacia adentro, para apoyar los dibujitos de la orla.
function adentro(F,m){const k='i'+m;return F[k]||=(()=>{const P=[];for(const p of aplana(F.d)){const u=P.at(-1);if(!u||Math.hypot(u[0]-p[0],u[1]-p[1])>.4)P.push(p)}if(Math.hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])<.4)P.pop();let ar=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];ar+=a[0]*b[1]-b[0]*a[1]});const s=ar>0?1:-1,N=P.length,o=P.map((p,i)=>{const a=P[(i+N-1)%N],b=P[(i+1)%N],n=(u,v)=>{const x=v[0]-u[0],y=v[1]-u[1],l=Math.hypot(x,y)||1;return[-y/l*s,x/l*s]},e=n(a,p),f=n(p,b),x=e[0]+f[0],y=e[1]+f[1],l=Math.max(.5,(x*x+y*y)/2);return[p[0]+x/l*m,p[1]+y/l*m]})
  return o.filter(p=>P.every((a,i)=>{const b=P[(i+1)%N],dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,u=n?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/n)):0;return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy)>m-.35}))})()}
// Bordada en grande: los mismos trazos de la camiseta con el hilo a la vista.
function bordada(spec){const{o}=capas(spec,'bordada');let D='',h='';const hilo=(n,a,p)=>'<pattern id="§'+n+'" width="'+p+'" height="'+p+'" patternUnits="userSpaceOnUse" patternTransform="rotate('+a+')"><path d="M0 0H'+p+'" stroke="#000" stroke-opacity=".34" stroke-width=".55"/><path d="M0 '+p/2+'H'+p+'" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/></pattern>'
 D=hilo('h0',32,1.5)+hilo('h1',-38,1.5)+hilo('h2',8,1.5);o.forEach((c,i)=>{if(c.f)h+=C(c.d,c.f)+C(c.d,url('h'+i%3));else h+=Lin(c.d,c.s,c.a)+(c.a>4?Lin(c.d,url('h'+i%3),c.a):'')});return'<defs>'+D+'</defs>'+h}
// Una sola tinta: lo claro se cala, el segundo color del campo va rayado. tinta: el color con que se imprime.
function mono(spec,t){const q=plano(spec,'mono'),{s,F,k,X,Y,gr,A,conJefe,jefe,j,pol}=q,G='transform="translate('+R(X)+' '+R(Y)+') scale('+(Math.round(k*1e4)/1e4)+')"';let n='',D='<path id="§sil" d="'+F.d+'"/><clipPath id="§c"><use href="#§sil"/></clipPath><pattern id="§r" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 2H4" stroke="#fff" stroke-width="1.3"/></pattern>'
 const sl=(c,a)=>U('sil',' fill="none" stroke="'+c+'" stroke-width="'+R(a)+'"')
 n+='<g '+G+'>'+U('sil',' fill="#000"')+'<g clip-path="'+url('c')+'">'+C(campo2(q),url('r'))+'</g>'+sl('#fff',gr)+sl('#000',gr*.34)
 if(jefe){const p=recorta(pol,r4(-9,-9,120,j+9));n+='<g clip-path="'+url('c')+'">'+C(poli(p),'#fff')+'</g>'+sl('#fff',gr)+sl('#000',gr*.34)+(conJefe?C(letrasJefe(q),'#000'):'')}
 const pieza=(J,z)=>{let o='',i='';for(const[r,d,a]of J){if(/^[^k]$/.test(r)){o+=Lin(d,'#000',(a||0)+5/z);i+=a?Lin(d,'#000',a+3.6)+Lin(d,'#fff',a):C(d,'#fff')+Lin(d,'#000',2.2)}else if(r[0]==='k')i+=a?Lin(d,'#000',a):C(d,'#000')}return o+i}
 if(q.sim){const v=q.sim.v;n+='<g transform="translate('+R(v[0])+' '+R(v[1])+') scale('+R(v[2]*100)/100+')">'+pieza(q.sim.P,v[2])+'</g>'}else if(q.let2){const v=q.let2.v;n+='<g transform="translate('+R(v[0])+' '+R(v[1])+') scale('+R(v[2]*100)/100+')">'+q.let2.pz.map(d=>Lin(d,'#000',5/v[2])+C(d,'#fff')).join('')+'</g>'}
 n+='</g>';if(A.cinta){const b='M9 95.500Q50 107 91 95.500V111Q50 122 9 111Z',tx=s.texto||s.iniciales;n+=Lin(b,'#000',4)+C(b,'#fff')+(tx?C(escribe(s.fuente,tx,50,103.6,9,72,x=>5.5-((x/40)**2)*5.5).d,'#000'):'')}
 if(q.estrellas)n+=C(Array.from({length:q.estrellas},(_,i)=>astro(5,6.4,2.9,50+(i-(q.estrellas-1)/2)*Math.min(17,80/q.estrellas),8)).join(''),'#fff')
 return'<defs>'+D+'<mask id="§m" maskUnits="userSpaceOnUse" x="-2" y="-2" width="104" height="124">'+n+'</mask></defs><path d="M-2-2H102V122H-2Z" fill="'+t+'" mask="'+url('m')+'"/>'}
// ---- Elección de la versión y memoria de lo ya dibujado.
const porAlto=h=>h<40?'mini':h<88?'simple':'completa',VERSIONES={completa:'Completa',simple:'Simple',mini:'Chica',bordada:'Bordada',mono:'Una tinta'}
const HECHO=new Map();let serie=0
function adentroDe(spec,ver,t){const s=limpio(spec),c=ver+(ver==='mono'?t:'')+JSON.stringify(s);let v=HECHO.get(c);if(v===undefined){v=ver==='mini'?capas(s).o.map(c=>c.f?C(c.d,c.f):Lin(c.d,c.s,c.a)).join(''):ver==='bordada'?bordada(s):ver==='mono'?mono(s,t):relieve(s,ver);if(HECHO.size>260)HECHO.delete(HECHO.keys().next().value);HECHO.set(c,v)}return v.includes('§')?v.replaceAll('§','esc'+(++serie)+'-'):v}
const RECETAS=new Map(),NUMERO=new Map();let ojo=null,mut=null
// El que mira: cuando un escudo entra a la página o cambia de tamaño, le pone adentro la versión que corresponde.
const acomoda=e=>{const h=e.target?.getBoundingClientRect?.().height||0;if(h<6)return;const v=porAlto(h);if(e.target.dataset.v===v)return;const s=RECETAS.get(+e.target.dataset.esc);if(!s)return;e.target.dataset.v=v;e.target.innerHTML=adentroDe(s,v)}
function vigila(){if(mut||typeof document==='undefined'||typeof MutationObserver==='undefined'||typeof ResizeObserver==='undefined')return;ojo=new ResizeObserver(L=>{for(const e of L)acomoda(e)});const busca=n=>{if(n.nodeType!==1)return;if(n.dataset?.esc)ojo.observe(n);for(const e of n.querySelectorAll('svg[data-esc]'))ojo.observe(e)};mut=new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)busca(n)});mut.observe(document.documentElement,{childList:true,subtree:true});busca(document.documentElement)}
function svg(spec,{alto=0,titulo='Escudo',clase='',version='',tinta='#263f51'}={}){const libre=!alto&&!version,v=VERSIONES[version]?version:libre?'mini':porAlto(alto);let dat='';if(libre){const s=limpio(spec),c=JSON.stringify(s);let n=NUMERO.get(c);if(!n){n=NUMERO.size+1;NUMERO.set(c,n);RECETAS.set(n,s)}dat=' data-esc="'+n+'" data-v="'+v+'"';vigila()}
 return'<svg class="escudo-club '+esc(clase)+'" viewBox="0 0 100 120" overflow="visible"'+(alto?' width="'+R(alto*100/120)+'" height="'+R(alto)+'"':'')+dat+(titulo?' role="img" aria-label="'+esc(titulo)+'"':' aria-hidden="true"')+' stroke-linejoin="round" stroke-linecap="round">'+adentroDe(spec,v,tinta)+'</svg>'}
// ---- Canvas: lo plano, para carteles, banderas y miniaturas.
const P2=new Map(),camino=d=>{let p=P2.get(d);if(!p){if(P2.size>900)P2.clear();P2.set(d,p=new Path2D(d))}return p}
function pinta(g,spec,x,y,alto){const f=figura(spec),k=alto/120;g.save();g.translate(x,y);g.scale(k,k);g.lineJoin=g.lineCap='round';for(const t of f.t){const p=camino(t.d);if(t.f){g.fillStyle=t.f;g.fill(p)}if(t.s){g.strokeStyle=t.s;g.lineWidth=t.a;g.stroke(p)}}g.restore()}
// ---- Paleta y azar con criterio: solo salen ternas y tonos que se leen.
// Los mismos 28 tonos de la ventana de Administración, con nombre.
const PALETA=[['#ffffff','Blanco'],['#fff4d7','Marfil'],['#c9ced6','Plata'],['#6b7280','Plomo'],['#2b2f3a','Grafito'],['#14141c','Negro'],['#6b1422','Bordó'],['#a91b26','Rojo oscuro'],['#e5322d','Rojo'],['#f05a1c','Naranja fuego'],['#ff8f1f','Naranja'],['#ffc21f','Oro'],['#ffe14a','Amarillo'],['#a9e04a','Lima'],['#3fae3a','Verde césped'],['#17814c','Verde potrero'],['#0d4a2e','Verde monte'],['#008988','Verde mar'],['#19b5b0','Turquesa'],['#6ec3f5','Celeste'],['#bfe4ff','Celeste claro'],['#2a8be8','Azul cielo'],['#1a4fc4','Azul'],['#13276b','Azul noche'],['#4b2a8c','Violeta oscuro'],['#8a3fc0','Violeta'],['#e0368c','Fucsia'],['#ff8fb8','Rosa']]
const al=(r,L)=>L[Math.min(L.length-1,Math.floor(r()*L.length))]
function ternas(r){const C=PALETA.map(p=>p[0]);for(let i=0;i<300;i++){const a=al(r,C),b=al(r,C),c=al(r,C);if(contraste(a,b)>=2.400&&contraste(a,c)>=2.200&&contraste(b,c)>=1.700)return[a,b,c]}return['#13276b','#ffffff','#ffc21f']}
function azar(r=Math.random,o={}){const col=o.colores||ternas(r),s={...BASE,c1:col[0],c2:col[1],c3:col[2]},mar=L=>al(r,L);s.forma=mar(Object.keys(FORMAS));s.borde=mar(['plata','plata','oro','oro','doble','esmalte','fino','cuerda','puntada','tachas','perlas']);s.division=mar(Object.keys(DIVISIONES));s.simbolo=mar(Object.keys(SIMBOLOS).slice(1))
 if(s.forma!=='redondo'&&s.division==='aro')s.division='mitades'
 s.fuente=mar(Object.keys(FUENTES).slice(1));const nom=rotulo(o.texto),v=r();s.adorno=v<.5?'nada':mar(Object.keys(ADORNOS).slice(1));const ci=ADORNOS[s.adorno].cinta;s.iniciales=siglas(o.sigla);s.lugar=ci&&!nom?'cinta':'jefe'
 if(nom&&ci)s.texto=nom;else if(nom&&FORMAS[s.forma].o&&r()<.6){s.orla='nombre';s.texto=nom}
 if(s.texto||!ci&&r()<.6)s.iniciales='';if(s.iniciales&&s.lugar==='jefe')s.cabeza='lisa';if(r()<.3)s.suelo=mar(Object.keys(SUELOS));if(s.orla==='nada'&&r()<.15)s.orla=mar(['lisa','puntos','hojas'])
 s.estrellas=r()<.5?0:Math.min(5,Math.max(0,Math.floor(o.estrellas??0)))
 // El tono que más se despega de los fondos que toca; si ninguno alcanza, fondo liso. A color, lo despegan el contorno y el halo.
 const mejor=()=>Object.keys(TONOS).filter(t=>t!=='natural'&&(t!=='oscuro'||r()<.3)).map(t=>[legible({...s,tono:t}).propio*(t==='c3'?1.500:1),t]).sort((a,b)=>b[0]-a[0])[0][1]
 if(SIMBOLOS[s.simbolo].nat&&r()<.65)s.tono='natural';else{s.tono=mejor();if(legible(s).propio<2){s.division='liso';s.tono=mejor()}}return limpio(s)}
return{FORMAS,BORDES,DIVISIONES,SIMBOLOS,ADORNOS,TONOS,LUGARES,CABEZAS,SUELOS,ORLAS,FUENTES,VERSIONES,PALETA,limpio,deViejo,figura,svg,pinta,azar,legible,contraste,siglas,rotulo,anno,porAlto}
})()
