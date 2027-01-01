'use strict'
// Escudos · el emblema del club se guarda como receta (forma, borde, colores, división, símbolo, letras, estrellas y adorno) y se dibuja acá.
// figura() devuelve trazos planos que sirven igual en SVG, en Canvas y doblados sobre la camiseta; svg() les suma relieve, luz y sombra.
const Escudos=(()=>{
const R=n=>Math.round(n*10)/10,TAU=Math.PI*2
// ---- Color
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')
const mezcla=(a,b,t)=>{const p=rgb(a),q=rgb(b);return hex(p.map((v,i)=>v+(q[i]-v)*t))}
const luz=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
const contraste=(a,b)=>{const p=luz(a),q=luz(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)}
const TINTA='#1d1420',CREMA='#fff6e0',ORO='#f6bd2c'
// ---- Trazos: se leen a puntos para mover, espejar y recortar sin pedirle nada al navegador.
function leer(d){const o=[];let x=0,y=0,sx=0,sy=0;for(const m of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)){const v=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);let c=m[1]
 if(c==='Z'){o.push(['Z']);x=sx;y=sy;continue}
 if(c==='H'||c==='V'){for(const n of v){c==='H'?x=n:y=n;o.push(['L',x,y])}continue}
 const k={M:2,L:2,Q:4,C:6}[c];for(let i=0;i+k<=v.length;i+=k){const s=v.slice(i,i+k);o.push([c==='M'&&i?'L':c,...s]);x=s[k-2];y=s[k-1];if(c==='M'&&!i){sx=x;sy=y}}}return o}
const mueve=(d,f)=>leer(d).map(s=>{let r=s[0];for(let i=1;i<s.length;i+=2){const p=f(s[i],s[i+1]);r+=(i>1?' ':'')+R(p[0])+' '+R(p[1])}return r}).join('')
const corre=(d,k,dx,dy)=>mueve(d,(x,y)=>[x*k+dx,y*k+dy])
const gira=(d,a,cx=50,cy=50)=>{const c=Math.cos(a),s=Math.sin(a);return mueve(d,(x,y)=>[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c])}
// Da vuelta el sentido de un trazo cerrado: así un agujero queda agujero.
function alReves(d){const s=leer(d).filter(q=>q[0]!=='Z'),P=s.map(q=>q.slice(-2));let r='M'+P.at(-1).map(R).join(' ');for(let i=s.length-1;i>0;i--){const q=s[i],c=q.slice(1,-2),m=[];for(let j=c.length-2;j>=0;j-=2)m.push(c[j],c[j+1]);r+=q[0]+[...m,...P[i-1]].map(R).join(' ')}return r}
// Mitad izquierda abierta, de arriba a abajo por el eje x=50: devuelve la figura entera y simétrica.
const par=d=>d+alReves(mueve(d,(x,y)=>[100-x,y])).replace(/^M/,'L')+'Z',otro=d=>alReves(mueve(d,(x,y)=>[100-x,y]))+'Z',dos=d=>d+otro(d)
const circ=(x,y,r,q=r)=>{const a=r*.5523,b=q*.5523;return'M'+[x,y-q].map(R).join(' ')+'C'+[x+a,y-q,x+r,y-b,x+r,y,x+r,y+b,x+a,y+q,x,y+q,x-a,y+q,x-r,y+b,x-r,y,x-r,y-b,x-a,y-q,x,y-q].map(R).join(' ')+'Z'}
const poli=p=>p.length>2?'M'+p.map(q=>R(q[0])+' '+R(q[1])).join('L')+'Z':''
const caja=(x,y,w,h)=>poli([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
const astro=(n,r,q,x=50,y=50,a=-Math.PI/2)=>poli(Array.from({length:n*2},(_,i)=>{const t=a+i*Math.PI/n,s=i%2?q:r;return[x+Math.cos(t)*s,y+Math.sin(t)*s]}))
// La mitad en sombra de cada punta: da el corte de piedra tallada.
const filos=(n,r,q,x=50,y=50,a=-Math.PI/2)=>Array.from({length:n},(_,i)=>{const t=a+i*TAU/n,u=t+Math.PI/n;return poli([[x,y],[x+Math.cos(t)*r,y+Math.sin(t)*r],[x+Math.cos(u)*q,y+Math.sin(u)*q]])}).join('')
// Hoja o pluma que nace en (x,y) hacia el ángulo a. lado: 0 entera, 1 o -1 solo media.
const hoja=(x,y,a,l,w,lado=0,romo=.5)=>{const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>R(x+u*c-v*s)+' '+R(y+u*s+v*c),A=p(0,0),B=p(l,0),m=l*romo;return'M'+A+(lado>=0?'Q'+p(m,w)+' '+B:'L'+B)+(lado<=0?'Q'+p(m,-w)+' '+A:'')+'Z'}
function aplana(d){const p=[];let x=0,y=0;for(const q of leer(d)){if(q[0]==='Z')continue;const n=q[0]==='Q'?10:q[0]==='C'?14:1;for(let i=1;i<=n;i++){const t=i/n,u=1-t;p.push(n===1?[q[1],q[2]]:q[0]==='Q'?[u*u*x+2*u*t*q[1]+t*t*q[3],u*u*y+2*u*t*q[2]+t*t*q[4]]:[u*u*u*x+3*u*u*t*q[1]+3*u*t*t*q[3]+t*t*t*q[5],u*u*u*y+3*u*u*t*q[2]+3*u*t*t*q[4]+t*t*t*q[6]])}x=q.at(-2);y=q.at(-1)}return p}
// Recorta un polígono con una región convexa.
function recorta(P,K){let ar=0;K.forEach((a,i)=>{const b=K[(i+1)%K.length];ar+=a[0]*b[1]-b[0]*a[1]});if(ar<0)K=[...K].reverse()
 for(let i=0;i<K.length&&P.length;i++){const a=K[i],b=K[(i+1)%K.length],f=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),o=[];for(let j=0;j<P.length;j++){const p=P[j],q=P[(j+1)%P.length],u=f(p),v=f(q);if(u>=0)o.push(p);if(u>=0!==v>=0){const t=u/(u-v);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}P=o}return P}
// ---- Siluetas. Caja de 100 de ancho. s: centro y tamaño del símbolo. j: dónde termina el jefe (la franja de arriba). h: alto.
const FORMAS={
 clasico:{n:'Clásico',h:108,d:corre('M4 7L36 1L68 7V39Q66 64 36 77Q6 64 4 39Z',100/72,0,0),s:[50,50,56],j:33},
 frances:{n:'Recto',h:110,d:'M6 6H94V72Q94 88 78 92Q58 96 50 105Q42 96 22 92Q6 88 6 72Z',s:[50,48,62],j:31},
 ingles:{n:'Triangular',h:112,d:'M5 6H95V34C95 68 76 92 50 107C24 92 5 68 5 34Z',s:[50,46,58],j:30},
 suizo:{n:'Cuernos',h:114,d:par('M50 11Q32 12 20 4Q14 14 4 20Q9 34 8 52Q9 88 50 109'),s:[50,52,57],j:36},
 polaco:{n:'Labrado',h:114,d:par('M50 5Q40 13 30 6L8 8Q14 18 9 27Q3 32 4 42Q14 46 11 56Q6 64 8 74Q16 94 40 98Q47 101 50 109'),s:[50,50,58],j:32},
 redondo:{n:'Redondo',h:100,d:circ(50,50,45),s:[50,50,62],j:32},
 ovalado:{n:'Ovalado',h:114,d:circ(50,57,41,52),s:[50,57,56],j:35},
 rombo:{n:'Rombo',h:118,d:'M44 9Q50 3 56 9L92 53Q96 59 92 65L56 109Q50 115 44 109L8 65Q4 59 8 53Z',s:[50,59,48],j:36},
 hexagono:{n:'Hexágono',h:112,d:'M50 5L93 29V81L50 106L7 81V29Z',s:[50,55,60],j:36},
 arco:{n:'Portal',h:110,d:'M8 104V50C8 20 28 5 50 5C72 5 92 20 92 50V104Z',s:[50,58,62],j:37},
 banderin:{n:'Banderín',h:114,d:'M9 6H91V84L50 108L9 84Z',s:[50,49,62],j:31},
 estandarte:{n:'Estandarte',h:114,d:'M9 6H91V107L50 88L9 107Z',s:[50,47,60],j:31}
}
const BORDES={fino:{n:'Fino',w:7},doble:{n:'Doble',w:12},plata:{n:'Plata',w:12.5},oro:{n:'Oro',w:12.5},cuerda:{n:'Cuerda',w:12.5},puntada:{n:'Puntada',w:12.5}}
// ---- Divisiones: regiones convexas que van en el segundo color. (x,y) es el centro del símbolo.
const r4=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const DIVISIONES={
 liso:{n:'Liso',z:()=>[]},
 mitades:{n:'Mitades',z:()=>[r4(50,-9,60,140)]},
 cuartos:{n:'Cuartos',z:(x,y)=>[r4(50,-9,60,y+9),r4(-9,y,59,140)]},
 bastones:{n:'Bastones',z:()=>[-1,1].flatMap(k=>[r4(50+k*21.4-7.1,-9,14.3,140),r4(50+k*50-7.1,-9,14.3,140)])},
 franjas:{n:'Franjas',z:(x,y,h)=>[0,1,2].map(i=>r4(-9,h*(.2+i*.267),120,h*.133))},
 banda:{n:'Banda diagonal',z:(x,y)=>[[[-20,y-76],[-20,y-46],[120,y+76],[120,y+46]]]},
 cheuron:{n:'Cheurón',z:(x,y)=>[[[50,y-26],[50,y+4],[-10,y+56],[-10,y+26]],[[50,y-26],[110,y+26],[110,y+56],[50,y+4]]]},
 faja:{n:'Faja',z:(x,y)=>[r4(-9,y-17,120,34)]},
 cruz:{n:'Cruz fina',z:(x,y)=>[r4(43.5,-9,13,140),r4(-9,y-6.5,120,13)]},
 rayos:{n:'Rayos',z:(x,y)=>Array.from({length:8},(_,i)=>{const a=i*TAU/8+TAU/32,b=a+TAU/16;return[[50,y],[50+Math.cos(a)*130,y+Math.sin(a)*130],[50+Math.cos(b)*130,y+Math.sin(b)*130]]})},
 aro:{n:'Aro',z:null},
 punta:{n:'Punta',z:(x,y,h)=>[[[50,y-22],[112,h+22],[-12,h+22]]]}
}
// ---- Símbolos, en una caja de 100 por 100. Cada pieza: [papel, trazo, ancho de línea]. t color, s sombra, l luz, k contorno, a acento.
const viejo=d=>corre(d,1.3889/.56,50-50/.56,50-50/.56)
const SIMBOLOS={nada:{n:'Sin símbolo',p:[]}}
const simbolo=(id,n,f)=>{let p;SIMBOLOS[id]={n,e:['rayo','estrella','uve'].includes(id)?.9:1.06,get p(){return p||(p=f())}}}
simbolo('rayo','Rayo',()=>[['t',viejo('M34 14H52L39 32H53L25 61L32 41H19Z')],['s',viejo('M39 32H53L25 61L31.500 42.500L42 35.500H36.500Z')],['l',viejo('M34 14H41L26 37.500L21 37.500Z')]])
simbolo('estrella','Estrella',()=>{const P=[[36,12],[43,28],[60,30],[47,42],[51,59],[36,50],[21,59],[25,42],[12,30],[29,28]];return[['t',viejo(poli(P))],['s',viejo([0,2,4,6,8].map(i=>poli([P[i],P[i+1],[36,37]])).join(''))]]})
simbolo('uve','Uve',()=>[['t',viejo('M12 21L36 38L60 21V35L36 54L12 35Z')],['s',viejo('M36 38L60 21V35L36 54Z')],['l',viejo('M12 21L36 38V42L12 25Z')]])
simbolo('pelota','Pelota',()=>{const q=(r,g)=>{const a=(g-90)*Math.PI/180;return[50+Math.cos(a)*r,50+Math.sin(a)*r]},L=p=>'M'+p.map(v=>v.map(R).join(' ')).join('L'),o=[0,72,144,216,288]
 return[['t',circ(50,50,46)],['s','M88 24Q100 50 84 82Q62 102 34 93Q72 90 84 62Q92 42 88 24Z'],['k',poli(o.map(g=>q(17,g)))+o.map(g=>poli([q(31,g),q(39,g+20),q(46,g+15),q(47.5,g),q(46,g-15),q(39,g-20)])).join('')],['k',o.map(g=>L([q(16,g),q(32,g)])+L([q(39,g+20),q(38,g+52)])).join(''),3.4]]})
simbolo('tiento','Pelota de tiento',()=>[['t',circ(50,50,46)],['s','M88 24Q100 50 84 82Q62 102 34 93Q72 90 84 62Q92 42 88 24Z'],['k','M8 34Q50 20 92 34M8 66Q50 80 92 66M36 29Q32 50 36 71M64 29Q68 50 64 71M50 4V25M50 75V96M22 15Q26 22 25 30M78 15Q74 22 75 30M22 85Q26 78 25 70M78 85Q74 78 75 70',3.4],['k','M50 36V64M44 40H56M44 46.700H56M44 53.300H56M44 60H56',3.2]])
simbolo('corona','Corona',()=>[['t',par('M50 20L39 50L25 27L21 53L5 36L15 74H50')+circ(50,15,7)+circ(24,23,6)+circ(76,23,6)+circ(5.5,34,5.5)+circ(94.5,34,5.5)],['s',par('M50 46L42 62L26 58L16 60L18 72H50')],['t',par('M50 74H15Q11 74 12 80L13 88Q14 92 18 92H50')],['l',par('M50 76H16V80H50')],['k',astro(4,7,4,50,84)+astro(4,5.5,3,30,84)+astro(4,5.5,3,70,84)],['l',circ(48,13,2.4)]])
simbolo('escudete','Escudo partido',()=>{const d='M50 4L90 13V48C90 74 72 88 50 97C28 88 10 74 10 48V13Z',P=aplana(corre(d,.72,14,13.5));return[['t',d],['s','M50 4L90 13V48C90 74 72 88 50 97Z'],['k',corre(d,.8,10,9.800)],['t',[poli(recorta(P,r4(0,0,48.5,46))),poli(recorta(P,r4(51.5,49,50,60)))].join('')],['l',poli(recorta(P,r4(51.5,0,50,46)))+poli(recorta(P,r4(0,49,48.5,60)))]]})
simbolo('hornero','Hornero',()=>[['t','M20 88Q12 64 34 55Q52 48 68 56Q88 66 80 88Z'],['s','M68 56Q88 66 80 88H66Q76 70 58 53Z'],['k','M38 88Q32 66 49 63Q66 66 60 88H50Q54 76 47 72Q43 78 46 88Z'],['t','M10 86H90Q95 86 95 90.500Q95 95 90 95H10Q5 95 5 90.500Q5 86 10 86Z'],['k','M44 48V56M54 48V56',3.400],['t','M10 24L27 15Q32 5 43 6Q55 8 58 20L76 32L97 31L95 41L76 47Q58 55 42 47Q31 40 31 27Z'],['l','M33 28Q40 28 43 36Q48 46 62 49Q50 51 42 47Q33 41 33 28Z'],['s','M48 23Q62 22 80 37Q70 46 58 43Q48 38 48 23ZM80 33L97 31L95 41L82 44Z'],['k',circ(39.500,15.500,3.300)],['k','M12 24L29 22.500',2],['k','M48 23Q48 38 58 43Q68 46 79 38',2.600]])
simbolo('condor','Cóndor',()=>{const F=[[224,52],[211,57],[198,57],[184,52],[169,44],[152,36]].map(([g,l])=>[g*Math.PI/180,l]),al=(w,l)=>F.map(([a,n])=>hoja(44,56,a,n,w,l,.78)).join(''),T=[-32,-16,0,16,32].map(g=>[Math.PI/2+g*Math.PI/180,32-Math.abs(g)*.2])
 return[['t',dos(al(9,0))+T.map(([a,l])=>hoja(50,69,a,l,8,0,.8)).join('')],['s',al(9,-1)+mueve(al(9,-1),(x,y)=>[100-x,y])+T.map(([a,l])=>hoja(50,69,a,l,8,a>1.6?1:-1,.8)).join('')],['t',dos('M46 46Q34 46 26 38Q17 30 11 18Q5 34 14 48Q27 63 47 70')],['l',dos('M42 49Q31 48 23 40Q16 34 12 26Q11 36 18 45Q28 55 41 60Q32 51 42 49')],['k',par('M50 38Q36 42 35 56Q37 72 50 82')+'M40 46Q44 36 42 27Q38 26 36 23Q31 24 31 33Q23 27 26 18Q29 13 33 13Q32 5 40 3Q46 0 53 3Q66 9 63 27Q61 38 62 46Z',6],['t',par('M50 38Q36 42 35 56Q37 72 50 82')],['s','M50 52Q58 54 64 47Q66 68 50 82Z'],['t','M40 46Q44 36 42 27Q38 26 36 23Q31 24 31 33Q23 27 26 18Q29 13 33 13Q32 5 40 3Q46 0 53 3Q66 9 63 27Q61 38 62 46Z'],['s','M52 46Q58 26 50 3L53 3Q66 9 63 27Q61 38 62 46Z'],['l',par('M50 41Q40 36 33 41L35 49L39.500 46L43 53L46.500 48.500L50 55')],['l','M41 13L33 13Q29 13 26 18Q23 27 31 33Q31 24 36 23L41 23Z'],['k','M42 12Q39 18 42 27M31 20L41 20',2.400],['k','M45 11L56 14Q53 19 48 18Q45 16 45 11Z']]})
simbolo('lechuza','Lechuza',()=>[['t',par('M50 5Q24 4 19 28Q13 48 19 66Q24 82 37 89H50')],['s',dos('M19 42Q12 64 28 84L37 89Q42 66 30 52Q22 47 19 42')],['l',par('M50 21Q41 10 31 15Q21 24 27 39Q34 53 50 60')],['k',dos(circ(38.500,33,7.500).replace(/Z$/,''))+dos('M25 20L47 28L46 34L28 27')],['l',circ(41,32,2.200)+circ(64,32,2.200)],['k','M50 36L55 45L50 55L45 45Z'],['s',[[43,67],[57,67],[50,72],[43,77],[57,77],[50,82]].map(([x,y])=>'M'+(x-4)+' '+y+'Q'+x+' '+(y+7)+' '+(x+4)+' '+y+'Q'+x+' '+(y+3)+' '+(x-4)+' '+y+'Z').join('')],['t','M12 87H88Q93 87 93 91.500Q93 96 88 96H12Q7 96 7 91.500Q7 87 12 87Z'],['k','M37 84V93M43 84V93M57 84V93M63 84V93',3.4]])
simbolo('puma','Puma',()=>[['t','M33 19Q29 6 36 3Q47 3 52 14Q67 15 75 27L87 37Q93 40 92 47L90 57Q86 62 78 61L58 60L79 73Q82 80 76 85Q67 89 58 86L55 97L45 86L34 97L28 84L13 90L14 75L3 72Q9 62 8 52Q9 30 33 19Z'],['s','M58 60L79 73Q82 80 76 85Q67 89 58 86L55 97L45 86L34 97L28 84L13 90L14 75L3 72Q7 66 8 59Q22 72 36 66Q48 60 46 46Q50 56 58 60Z'],['l','M52 14Q67 15 75 27L87 37L79 39L64 31Q55 23 47 21Z'],['l','M70 48Q80 42 89 50L89 57Q84 61 77 60L64 58Q64 51 70 48Z'],['k','M52 57Q62 61 78 61Q86 62 90 57Q88 65 80 65L79 73L74 71L58 66Q52 63 52 57Z'],['l','M79 61L86 60.500L81.500 71ZM73 73L68 69.500L73.500 63Z'],['k','M57 32L73 39Q70 45 63 43Q58 39 57 32ZM85 36L93 41L92 48L87 46ZM37 8Q43 9 46 15L38 18Q35 12 37 8Z'],['k','M28 36Q36 46 30 60M72 52H73M77 54H78M74 56.500H75',2.800]])
simbolo('yaguarete','Yaguareté',()=>[['t',par('M50 15Q42 13 36 17Q32 5 20 6Q9 9 13 23Q16 28 14 36Q7 48 12 60L9 66L18 68Q20 82 33 86Q40 95 50 95')],['s',par('M50 15L46 24L50 38L44 34L40 48Q30 58 30 68Q24 60 12 60L18 68Q20 82 33 86Q40 95 50 95V80H36V60L50 56')],['l',par('M50 55Q42 52 36 57Q27 62 31 72Q36 78 42 74L50 70')],['k',par('M50 72L42 76Q37 79 33 75Q35 90 50 91')],['l',dos('M37.500 77L41 86L44.500 75.500')],['s',par('M50 82Q43 82 42 89Q46 91 50 91')],['k',dos('M21 42L42 51Q40 57 32 56Q23 53 21 42')+par('M50 56H42Q40 58 42 61L50 68')+dos('M19 12Q16 15 18 21Q23 17 29 16Q25 11 19 12')],['l',dos(circ(33,50.500,2.300).replace(/Z$/,''))],['k',dos('M44 20L41 27L46 27')+dos('M35 23L30 30L37 31')+dos('M23 29L20 36L27 34')+par('M50 29L47 34L50 41')+dos('M15 48L14 55L20 54')+dos('M17 63L22 70L24 64')+dos('M41 35L36 38L43 42')]])
simbolo('laurel','Laureles',()=>{const H=[];for(let i=0;i<8;i++){const t=(100+i*21)*Math.PI/180,x=50+Math.cos(t)*38,y=51+Math.sin(t)*38;H.push([x,y,t+Math.PI/2-.55],[x,y,t+Math.PI/2+.6])}const l=s=>H.map(([x,y,a])=>hoja(x,y,a,20,7.500,s)).join('');return[['t',dos('M49 91Q15 88 11 52Q11 30 26 14Q15 34 16 52Q20 83 51 86')+l(0)+mueve(l(0),(x,y)=>[100-x,y])],['s',l(1)+mueve(l(1),(x,y)=>[100-x,y])],['t',astro(5,23,9.800,50,50)],['s',filos(5,23,9.800,50,50)]]})
simbolo('montana','Montañas',()=>[['t','M2 84L29 32L40 50L60 12L98 84Q98 90 92 90H8Q2 90 2 84Z'],['s','M60 12L98 84Q98 90 92 90H70L56 62L64 46ZM29 32L40 50L30 70L36 90H24L22 62Z'],['l','M60 12L75 40L68 36L63 45L57 37L48 43L45 40.500ZM29 32L37 45L32 49L27 45L20 50Z'],['k','M75 40L68 36L63 45L57 37L48 43L45 40.500M37 45L32 49L27 45L20 50',2.4],['k','M14 78Q24 70 34 78T34 78Q44 86 54 78Q64 70 74 78Q80 83 87 81'.replace('T34 78',''),3]])
simbolo('sol','Sol',()=>[['t',Array.from({length:12},(_,i)=>{const a=i*TAU/12-TAU/4,l=i%2?40:49,p=(r,g)=>[50+Math.cos(a+g)*r,50+Math.sin(a+g)*r];return poli([p(22,-.3),p(l,0),p(22,.3)])}).join('')+circ(50,50,25)],['s',Array.from({length:12},(_,i)=>{const a=i*TAU/12-TAU/4,l=i%2?40:49,p=(r,g)=>[50+Math.cos(a+g)*r,50+Math.sin(a+g)*r];return poli([p(22,0),p(l,0),p(22,.3)])}).join('')],['k',circ(50,50,25)],['t',circ(50,50,21)],['s','M68 39Q74 62 52 71Q38 72 32 61Q48 68 60 58Q68 50 68 39Z'],['l','M34 46Q38 34 50 33Q42 38 38 48Z'],])
simbolo('ancla','Ancla',()=>[['t',circ(50,14,8.500),6],['t',par('M50 22H45V30H27Q23 30 23 34Q23 39 27 39H45V81Q29 78 24 63L31 62L14 43L4 67L12 66Q18 92 50 98')],['s','M50 22H55V30H73Q77 30 77 34V35H55V81L50 86ZM50 98Q82 92 88 66L82 66Q74 86 50 90Z'],['l','M27 31.500H45V34H26ZM47 41H49V80H47Z']])
simbolo('arbol','Ombú',()=>{const c=[[18,42,15],[30,26,16],[50,18,16],[70,26,16],[82,42,15],[38,44,16],[62,44,16],[50,34,16]];return[['t','M43 92Q46 74 34 56L42 52L50 66L59 52L67 56Q55 74 58 92Q74 92 86 97H14Q28 92 43 92Z'],['s','M50 66L59 52L67 56Q55 74 58 92Q74 92 86 97H54Q52 80 50 66Z'],['t',c.map(q=>circ(...q)).join('')],['s','M4 46Q10 52 20 48Q28 56 40 50Q50 58 62 50Q74 56 82 48Q92 50 96 38Q98 54 84 57Q76 58 74 54Q66 62 56 57Q48 62 40 59Q30 62 25 55Q6 60 4 46Z'],['l','M8 38Q10 31 17 31Q12 36 13 42ZM19 23Q24 13 34 14Q25 18 25 26ZM42 10Q50 4 58 8Q49 9 46 15ZM66 15Q75 13 80 20Q73 18 70 23Z'],['k','M30 36Q36 42 43 36M56 30Q62 35 68 29M70 42Q75 46 81 41M44 24Q49 28 54 24M16 44Q20 47 25 43',2.600],['k','M50 92V80M36 95Q44 92 46 86M64 95Q56 92 54 86',2.200]]})
simbolo('tren','Locomotora',()=>[['t',par('M50 3H38L40 17H27Q16 20 16 32V66H8V78H18L6 96H50')],['s','M58 17H73Q84 20 84 32V66H92V78H82L94 96H62L58 78H76V34Q74 22 58 20ZM55 5H62L60 17H54Z'],['l',par('M50 5H40.500L41 9H50')],['k',circ(50,43,26)],['t',circ(50,43,22.500)],['s','M69 31Q78 52 60 64Q44 70 33 58Q50 64 60 54Q68 45 69 31Z'],['k',circ(50,43,11.500)],['l',circ(50,43,8.500)],['k',par('M50 66H8V69.500H50')+dos('M23 79L13 96H20L28 79')+dos('M35 79L29 96H36L39 79')+par('M50 79H46V96H50')],['l',dos(circ(17,73.500,3).replace(/Z$/,''))]])
simbolo('mate','Mate',()=>[['t','M54 34L71 10Q74 6 79 5.500L86 5',6.500],['t',par('M50 30H31Q24 31 27 39Q9 52 12 71Q17 90 34 93H50')],['s','M69 31Q76 32 73 39Q91 52 88 71Q83 90 66 93H34Q72 86 72 62Q72 50 60 39Z'],['k',par('M50 38H27V42.500H50')],['l',par('M50 31.500H33Q29 32 29.500 35.500H50')],['l','M24 50Q16 60 18 72Q22 62 30 50Z'],['k',astro(5,15,6.300,50,66)],['k','M26 88Q50 97 74 88',3]])
simbolo('farol','Farol',()=>[['t',par('M50 2Q44 5 46 11Q32 15 22 31H28L36 75H33V82H45V98H50')],['k',par('M50 35H33L39.500 73H50')],['l',par('M50 38H36.500L42 70H50')],['k','M50 34V74',2.6],['t',hoja(50,67,-Math.PI/2,26,15,0,.35)],['s',hoja(50,67,-Math.PI/2,26,15,1,.35)],['s','M54 11Q68 15 78 31H62Q60 20 52 11ZM50 75H67V82H55V98H50Z'],['l','M38 21Q42 15 47 13L42 27H33Z'],['t','M8 30L19 37M5 52H18M10 73L20 66M92 30L81 37M95 52H82M90 73L80 66',5]])
simbolo('vientos','Rosa de los vientos',()=>{const b=-Math.PI/4;return[['t',astro(4,35,11,50,50,b)],['s',filos(4,35,11,50,50,b)],['k',astro(4,49,13.500),4],['t',astro(4,49,12)],['s',filos(4,49,12)],['k',circ(50,50,6.500)],['l',circ(50,50,3.600)]]})
simbolo('torre','Torre',()=>[['t',par('M50 6H43V14H36V6H26V14H19V6H10V28L21 38V82H10V96H50')],['s','M72 38L90 28V6H81V14H78V26L64 38V82H79V96H90V82H79V38Z'],['l','M12 8H17V26L24 34H19L12 27Z'],['k','M14 29H86L81 34H19Z'],['k','M38 96V74Q38 60 50 60Q62 60 62 74V96ZM46.500 41H53.500V53H46.500ZM29 44H34V53H29ZM66 44H71V53H66Z'],['k','M22 60H32M68 66H78M22 74H30M70 78H79',2.4]])
simbolo('potro','Potro',()=>[['t','M43 20L42 3L54 13Q82 18 92 42Q99 64 92 97H34Q38 80 52 68Q42 72 34 70L24 77Q12 82 7 72Q5 64 12 56L27 32Q32 23 43 20Z'],['s','M54 13Q82 18 92 42Q99 64 92 97H80Q88 76 84 66L76 74Q80 60 76 52L66 60Q72 46 68 38L58 44Q64 30 54 26L47 28Z'],['l','M40 24Q32 28 28 36L15 58Q22 54 28 44Z'],['k','M36 37L46 38Q44 44 39 44Q36 42 36 37Z'+circ(14,66,2.500)+'M44 8L49 14L45 18Z'],['k','M10 75Q18 72 22 66M52 68Q62 60 62 50M34 70Q44 66 46 56',2.8],['k','M58 44Q62 34 56 27M66 60Q70 48 67 40M76 74Q78 62 75 54',2.4]])
simbolo('llama','Llama',()=>[['t','M52 2Q60 22 76 36Q92 54 84 74Q76 96 50 97Q22 96 15 72Q11 52 25 38Q28 50 36 52Q30 24 52 2Z'],['s','M52 2Q60 22 76 36Q92 54 84 74Q76 96 50 97Q76 84 72 60Q66 44 56 32Q50 18 52 2Z'],['k','M52 42Q56 54 65 62Q74 76 64 86Q50 96 36 86Q27 75 35 62Q40 68 44 67Q42 52 52 42Z'],['t','M52 58Q54 66 59 72Q64 82 56 87Q48 91 42 85Q37 78 42 72Q46 76 48 74Q47 66 52 58Z']])
simbolo('espiga','Espiga',()=>{const H=[0,1,2,3].flatMap(i=>{const y=72-i*15;return[[50,y,-Math.PI/2-.62],[50,y,-Math.PI/2+.62]]}),l=s=>H.map(([x,y,a])=>hoja(x+(a<-Math.PI/2?-2:2),y,a,27,10,s)).join('')+hoja(50,27,-Math.PI/2,26,9,s);return[['t','M50 97V28',5],['t',l(0)+'M50 92Q22 92 12 66Q40 66 50 92ZM50 92Q78 92 88 66Q60 66 50 92Z'],['s',l(1)+'M50 92Q22 92 12 66Q24 84 50 92ZM50 92Q78 92 88 66Q76 84 50 92Z']]})
// ---- Letras macizas de emblema: bloque con esquinas cortadas, en una grilla de 10 por 14. Lo que sigue a | son huecos.
const LETRAS={A:'3 0 7 0 10 3 10 14 6.6 14 6.6 10.6 3.400 10.600 3.400 14 0 14 0 3|3.400 7.600 6.600 7.600 6.600 4 5.800 3 4.200 3 3.400 4',B:'0 0 8 0 9.800 1.800 9.800 5.400 8.600 6.900 10 8.400 10 12.200 8.200 14 0 14|3.400 5.600 6 5.600 6.500 5.100 6.500 3.500 6 3 3.400 3|3.400 11 6.200 11 6.700 10.500 6.700 8.900 6.200 8.400 3.400 8.400',C:'2.500 0 7.500 0 10 2.500 10 5 6.600 5 6.600 3.800 5.800 3 4.200 3 3.400 3.800 3.400 10.200 4.200 11 5.800 11 6.600 10.200 6.600 9 10 9 10 11.500 7.500 14 2.500 14 0 11.500 0 2.500',D:'0 0 7.200 0 10 2.800 10 11.200 7.200 14 0 14|3.400 11 5.700 11 6.600 10.100 6.600 3.900 5.700 3 3.400 3',E:'0 0 9.600 0 9.600 3.200 3.400 3.200 3.400 5.500 8.200 5.500 8.200 8.500 3.400 8.500 3.400 10.800 9.600 10.800 9.600 14 0 14',F:'0 0 9.600 0 9.600 3.200 3.400 3.200 3.400 5.800 8.200 5.800 8.200 8.900 3.400 8.900 3.400 14 0 14',G:'2.500 0 7.500 0 10 2.500 10 4.600 6.600 4.600 6.600 3.800 5.800 3 4.200 3 3.400 3.800 3.400 10.200 4.200 11 6.700 11 6.700 9.200 5.200 9.200 5.200 6.500 10 6.500 10 14 2.500 14 0 11.500 0 2.500',H:'0 0 3.400 0 3.400 5.400 6.600 5.400 6.600 0 10 0 10 14 6.600 14 6.600 8.600 3.400 8.600 3.400 14 0 14',I:'1.500 0 8.500 0 8.500 2.900 6.800 2.900 6.800 11.100 8.500 11.100 8.500 14 1.500 14 1.500 11.100 3.200 11.100 3.200 2.900 1.500 2.900',J:'3.500 0 10 0 10 11.500 7.500 14 2.500 14 0 11.500 0 8.800 3.400 8.800 3.400 10.200 4.200 11 5.800 11 6.600 10.200 6.600 3 3.500 3',K:'0 0 3.400 0 3.400 5 6.200 0 10 0 6.500 6.500 10 14 6.200 14 3.400 8.400 3.400 14 0 14',L:'0 0 3.400 0 3.400 10.800 9.400 10.800 9.400 14 0 14',M:'0 0 3.400 0 6 4.600 8.600 0 12 0 12 14 8.700 14 8.700 6.200 6 10.600 3.300 6.200 3.300 14 0 14',N:'0 0 3.300 0 6.700 7 6.700 0 10 0 10 14 6.700 14 3.300 7 3.300 14 0 14',O:'2.500 0 7.500 0 10 2.500 10 11.500 7.500 14 2.500 14 0 11.500 0 2.500|3.400 3.800 3.400 10.200 4.200 11 5.800 11 6.600 10.200 6.600 3.800 5.800 3 4.200 3',P:'0 0 7.500 0 10 2.500 10 6.700 7.500 9.200 3.400 9.200 3.400 14 0 14|3.400 6.200 5.900 6.200 6.600 5.500 6.600 3.700 5.900 3 3.400 3',Q:'2.500 0 7.500 0 10 2.500 10 10.600 9 11.700 10.400 13.200 8.600 15 7.100 13.500 6.600 14 2.500 14 0 11.500 0 2.500|3.400 3.800 3.400 10.200 4.200 11 5 11 4.200 10 5.900 8.400 6.600 9.200 6.600 3.800 5.800 3 4.200 3',R:'0 0 7.500 0 10 2.500 10 6.200 8 8.200 10 14 6.500 14 4.800 8.800 3.400 8.800 3.400 14 0 14|3.400 5.900 5.900 5.900 6.600 5.200 6.600 3.700 5.900 3 3.400 3',S:'2.500 0 7.500 0 10 2.500 10 4.500 6.600 4.500 6.600 3.700 5.900 3 4.100 3 3.400 3.700 3.400 4.700 4.100 5.400 7.700 5.400 10 7.700 10 11.500 7.500 14 2.500 14 0 11.500 0 9.400 3.400 9.400 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 9.100 5.900 8.400 2.300 8.400 0 6.100 0 2.500',T:'0 0 10 0 10 3.200 6.700 3.200 6.700 14 3.300 14 3.300 3.200 0 3.200',U:'0 0 3.400 0 3.400 10.200 4.200 11 5.800 11 6.600 10.200 6.600 0 10 0 10 11.500 7.500 14 2.500 14 0 11.500',V:'0 0 3.500 0 5.200 8.500 6.900 0 10.400 0 7 14 3.400 14',W:'0 0 3.200 0 4 8 5.300 2.500 7.700 2.500 9 8 9.800 0 13 0 11.200 14 8 14 6.500 7.800 5 14 1.800 14',X:'0 0 3.700 0 5.200 4 6.700 0 10.400 0 7.200 7 10.400 14 6.700 14 5.200 10 3.700 14 0 14 3.200 7',Y:'0 0 3.600 0 5.200 4.800 6.800 0 10.400 0 6.900 8.700 6.900 14 3.500 14 3.500 8.700',Z:'0 0 10 0 10 3.600 4.300 10.800 10 10.800 10 14 0 14 0 10.400 5.700 3.200 0 3.200',1:'2 1.800 4.200 0 7 0 7 11.100 8.800 11.100 8.800 14 1.800 14 1.800 11.100 3.600 11.100 3.600 4 2 4.500',2:'2.500 0 7.500 0 10 2.500 10 5.800 4.600 10.800 10 10.800 10 14 0 14 0 10.400 6.600 4.600 6.600 3.700 5.900 3 4.100 3 3.400 3.700 3.400 4.800 0 4.800 0 2.500',3:'2.500 0 7.500 0 10 2.500 10 5.500 8.700 6.900 10 8.300 10 11.500 7.500 14 2.500 14 0 11.500 0 9.400 3.400 9.400 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 9.100 5.900 8.400 3.600 8.400 3.600 5.500 5.900 5.500 6.600 4.800 6.600 3.700 5.900 3 4.100 3 3.400 3.700 3.400 4.600 0 4.600 0 2.500',4:'5.400 0 8.600 0 8.600 7.600 10 7.600 10 10.600 8.600 10.600 8.600 14 5.300 14 5.300 10.600 0 10.600 0 7.700|3.400 7.600 5.300 7.600 5.300 4.300',5:'0 0 9.600 0 9.600 3.200 3.400 3.200 3.400 5.200 7.500 5.200 10 7.700 10 11.500 7.500 14 2.500 14 0 11.500 0 9.600 3.400 9.600 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 8.900 5.900 8.200 0 8.200',6:'2.500 0 7.500 0 10 2.500 10 4.300 6.600 4.300 6.600 3.700 5.900 3 4.100 3 3.400 3.700 3.400 5.400 7.500 5.400 10 7.900 10 11.500 7.500 14 2.500 14 0 11.500 0 2.500|3.400 8.300 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 9 5.900 8.300',7:'0 0 10 0 10 3.400 5.600 14 1.900 14 6.200 3.300 0 3.300',8:'2.500 0 7.500 0 10 2.500 10 5.400 8.700 6.900 10 8.400 10 11.500 7.500 14 2.500 14 0 11.500 0 8.400 1.300 6.900 0 5.400 0 2.500|3.400 3.700 3.400 4.800 4.100 5.500 5.900 5.500 6.600 4.800 6.600 3.700 5.900 3 4.100 3|3.400 9.100 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 9.100 5.900 8.400 4.100 8.400',9:'7.500 14 2.500 14 0 11.500 0 9.700 3.400 9.700 3.400 10.300 4.100 11 5.900 11 6.600 10.300 6.600 8.600 2.500 8.600 0 6.100 0 2.500 2.500 0 7.500 0 10 2.500 10 11.500|6.600 5.700 6.600 3.700 5.900 3 4.100 3 3.400 3.700 3.400 5 4.100 5.700'}
LETRAS[0]=LETRAS.O
const LET={};for(const k in LETRAS)LET[k]=LETRAS[k].split('|').map((s,i)=>{const n=s.split(' ').map(Number),p=[];for(let j=0;j<n.length;j+=2)p.push([n[j],n[j+1]]);const a=p.reduce((t,q,j)=>{const z=p[(j+1)%p.length];return t+q[0]*z[1]-z[0]*q[1]},0);return a>0===!i?p:p.reverse()});LET['Ñ']=[...LET.N.map(p=>p.map(([x,y])=>[x,y*.78+3.100])),[[1.500,.2],[4.500,-.8],[6.200,.2],[8.500,-.6],[8.500,1.300],[6,2.100],[4,1.100],[1.500,2.100]]]
const anchoL=c=>c==='M'?12:c==='W'?13:10
// Escribe centrado en (x,y). arco(u) corre cada letra hacia abajo según dónde cae.
function escribe(t,x,y,alto,max,arco=()=>0){const e=1.9,N=[...t].reduce((a,c)=>a+anchoL(c)+e,-e),k=Math.min(alto/14,max/N);let u=-N/2,d='';for(const c of t){const w=anchoL(c);for(const p of LET[c]||[])d+=poli(p.map(([a,b])=>{const X=(u+a)*k;return[x+X,y+(b-7)*k+arco(X)]}));u+=w+e}return{d,k}}
// ---- Adornos: lugar que ocupan arriba, abajo y a los lados.
const ADORNOS={nada:{n:'Sin adorno'},laureles:{n:'Laureles',lado:12,bajo:4},corona:{n:'Corona',alto:28},cinta:{n:'Cinta',bajo:7,cinta:1},coronaCinta:{n:'Corona y cinta',alto:28,bajo:7,cinta:1},laurelesCinta:{n:'Laureles y cinta',lado:12,bajo:7,cinta:1}}
const TONOS={c3:{n:'Color 3'},c1:{n:'Color 1'},c2:{n:'Color 2'},claro:{n:'Marfil',c:CREMA},oscuro:{n:'Noche',c:'#231a2b'},oro:{n:'Dorado',c:ORO}}
const LUGARES={jefe:{n:'Franja arriba'},centro:{n:'En el centro'},cinta:{n:'En la cinta'}}
// ---- Saneo: entra cualquier cosa, sale una receta completa.
const tiene=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)
const color=v=>{if(typeof v!=='string')return'';const s=v.trim().toLowerCase();return/^#[0-9a-f]{6}$/.test(s)?s:/^#[0-9a-f]{3}$/.test(s)?'#'+[...s.slice(1)].map(c=>c+c).join(''):''}
const siglas=v=>typeof v==='string'?v.slice(0,40).toUpperCase().replace(/Ñ/g,'\u0001').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\u0001/g,'Ñ').replace(/[^A-ZÑ0-9]/g,'').slice(0,4):''
const BASE={forma:'clasico',borde:'plata',division:'mitades',c1:'#1f63c6',c2:'#f4f1e6',c3:'#ffc62e',simbolo:'estrella',tono:'c3',iniciales:'',lugar:'jefe',estrellas:0,adorno:'nada'}
function limpio(spec,colores){let q={};const c=Array.isArray(colores)?colores:[];try{if(spec&&typeof spec==='object')for(const k in BASE)q[k]=spec[k]}catch{q={}}
 const op=(k,o)=>tiene(o,q[k])?q[k]:BASE[k],n=typeof q.estrellas==='number'||typeof q.estrellas==='string'?Math.round(Number(q.estrellas)):0
 return{forma:op('forma',FORMAS),borde:op('borde',BORDES),division:op('division',DIVISIONES),c1:color(q.c1)||color(c[0])||BASE.c1,c2:color(q.c2)||color(c[1])||BASE.c2,c3:color(q.c3)||color(c[2])||BASE.c3,simbolo:op('simbolo',SIMBOLOS),tono:op('tono',TONOS),iniciales:siglas(q.iniciales),lugar:op('lugar',LUGARES),estrellas:n>0?Math.min(5,n):0,adorno:op('adorno',ADORNOS)}}
// Los tres escudos de siempre (club.js, badge): misma silueta, mismos colores, mismo signo.
const deViejo=(crest,kit)=>{const k=Array.isArray(kit)?kit:[];return limpio({forma:'clasico',borde:'fino',division:'liso',simbolo:['rayo','estrella','uve'][crest]||'rayo',tono:'c2',c1:k[0],c2:k[1],c3:'#ffd266'},['#008988','#fff4d7'])}
// ---- Contraste: qué fondos toca el símbolo y qué contorno lo despega de todos.
const fondos=s=>s.division==='liso'?[s.c1]:s.division==='aro'?[s.c2]:[s.c1,s.c2]
const tinta=s=>TONOS[s.tono].c||s[s.tono]
const contorno=(t,F)=>{const v=c=>Math.min(contraste(c,t)*1.4,...F.map(f=>Math.max(contraste(c,f),contraste(t,f))));return contraste(TINTA,t)>=4||v(TINTA)>=v(CREMA)?TINTA:CREMA}
// Si entre los dos fondos no alcanza un contorno, lleva un segundo por fuera (halo).
const legible=s=>{const F=fondos(s),t=tinta(s),k=contorno(t,F),uno=Math.min(...F.map(f=>Math.max(contraste(t,f),contraste(k,f)))),h=uno<3?k===TINTA?CREMA:TINTA:'';return{tinta:t,contorno:k,halo:h,fondos:F,propio:Math.min(...F.map(f=>contraste(t,f))),borde:contraste(t,k),peor:h?Math.min(...F.map(f=>Math.max(contraste(t,f),contraste(k,f),contraste(h,f)))):uno}}
const sobre=(f,L)=>L.find(c=>contraste(c,f)>=4)||[...L,TINTA,CREMA].sort((a,b)=>contraste(b,f)-contraste(a,f))[0]
// ---- Calce: el símbolo crece hasta donde la silueta lo deja respirar. Se prueba con su contorno de afuera y se guarda.
function casco(P){const o=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),m=L=>{const r=[];for(const p of L){while(r.length>1){const a=r.at(-2),b=r.at(-1);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;r.pop()}r.push(p)}r.pop();return r};return[...m(o),...m(o.reverse())]}
const CAL=new Map()
function calce(id,pts,F,cx,cy,t,aire,y0,y1){let v=CAL.get(id);if(v)return v
 const H=casco(pts),pol=aplana(F.d),mx=(Math.min(...H.map(p=>p[0]))+Math.max(...H.map(p=>p[0])))/2,my=(Math.min(...H.map(p=>p[1]))+Math.max(...H.map(p=>p[1])))/2
 const entra=(x,y)=>{if(y<y0||y>y1)return false;let c=false,m=1e9;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const a=pol[i],b=pol[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;const dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,u=n?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/n)):0;m=Math.min(m,(x-a[0]-u*dx)**2+(y-a[1]-u*dy)**2)}return c&&m>=aire*aire}
 busca:for(let e=t*1.14;e>12;e*=.96)for(const d of[0,-2.500,2.500,-5,5,-8,8,-11,11])if(H.every(p=>entra(cx+(p[0]-mx)*e/100,cy+d+(p[1]-my)*e/100))){v=[cx-mx*e/100,cy+d-my*e/100,e/100];break busca}
 v||=[cx-mx*.2,cy-my*.2,.2];if(CAL.size>3000)CAL.clear();CAL.set(id,v);return v}
const medida=d=>{const p=aplana(d),x=p.map(q=>q[0]),y=p.map(q=>q[1]);return[Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)]}
// ---- Armado: lista de capas de atrás hacia adelante. r dice qué es cada una, para que svg() le ponga la luz que le toca.
function capas(spec,simple){const s=limpio(spec),F=FORMAS[s.forma],A=ADORNOS[s.adorno],o=[],pon=(r,d,f,l,a)=>{if(d)o.push({d,...(f?{f}:{}),...(l?{s:l,a:R(a)}:{}),r})}
 const conCentro=s.iniciales&&s.lugar==='centro',conJefe=s.iniciales&&s.lugar==='jefe',B=BORDES[s.borde],gr=simple?Math.max(B.w*.85,8):B.w
 const sub=s.estrellas?(A.alto?13:15):0,arriba=sub+(A.alto||0),abajo=A.bajo||0,lado=A.lado||0,V=F.v||=medida(F.d),an=V[1]-V[0]+gr,al=V[3]-V[2]+gr,k=Math.min((100-lado*2)/an,(120-arriba-abajo)/al),X=50-(V[0]+V[1])/2*k,Y=arriba+(120-arriba-abajo-al*k)/2+(gr/2-V[2])*k
 const P=(d)=>corre(d,k,X,Y),sil=P(F.d),pol=aplana(F.d),trozo=z=>{const p=recorta(pol,z);return p.length>2?P(poli(p)):''}
 const[sx,sy,st]=F.s,jy=conJefe?F.j+1.500:-99,piso=A.cinta?(95-Y)/k:999
 // dónde va lo del centro: los tres signos de siempre, en la silueta de siempre, quedan clavados en su lugar
 const llave=[s.forma,s.borde,conJefe,A.cinta,lado,arriba,simple,legible(s).halo].join(),aire=gr/2+3.400+(legible(s).halo?1.700:0),cy=conJefe?(jy+Math.min(piso,sy+st*.56))/2:A.cinta?sy-3.500:sy
 const fijo=s.forma==='clasico'&&!conJefe&&!A.cinta&&['rayo','estrella','uve'].includes(s.simbolo)
 const techo=x=>recorta(pol,r4(x-.5,-20,1,160)).reduce((m,p)=>Math.min(m,p[1]),200)
 // laureles, detrás de todo
 if(lado){const H=[],l=q=>H.map(([x,y,a,n])=>hoja(x,y,a,n,6.200,q)).join(''),cy=63,ry=49;for(let i=0;i<9;i++){const t=(102+i*13.500)*Math.PI/180,x=50+Math.cos(t)*40.000,y=cy+Math.sin(t)*ry,a=Math.atan2(-Math.cos(t)*ry,Math.sin(t)*40.000)+Math.PI;H.push([x,y,a-.5,15.500]);H.push([x,y,a+.62,13.500])}
  const tallo='M50 112Q13 106 8.600 64Q8.500 44 17 28',v=d=>mueve(d,(x,y)=>[100-x,y]),h=l(0)+v(l(0)),m=l(1)+v(l(1));pon('adorno',h,'',TINTA,4);pon('adorno',tallo+v(tallo),'',TINTA,4.500);pon('hoja',h,'#49a94d');if(!simple)pon('hoja',m,'#2c7f3c');if(!simple)pon('adorno',tallo+v(tallo),'','#2c7f3c',1.800)}
 // campo
 const campo2=s.division==='aro'?P(mueve(F.d,(x,y)=>[50+(x-50)*.68,F.s[1]+(y-F.s[1])*.68])):DIVISIONES[s.division].z(sx,conJefe?sy+6:sy,F.h).map(trozo).join('')
 pon('campo',sil,s.c1);pon('campo',campo2,s.c2);if(s.division==='aro'&&!simple)pon('campo',campo2,'',TINTA,1.400)
 // jefe con letras
 if(conJefe){const c=contraste(s.c3,s.c1)<1.25&&contraste(s.c3,s.c2)<1.25?TINTA:s.c3,y=F.j;pon('jefe',trozo(r4(-9,-9,120,y+9)),c);const l=trozo(r4(-9,y-1.500,120,3.500));pon('jefe',l,TINTA)}
 // borde: líneas concéntricas sobre la silueta
 const w=q=>q*k,cuero=s.borde==='cuerda'?'#e9cf97':s.borde==='puntada'?s.c2:''
 pon('filo',sil,'',TINTA,w(gr))
 if(s.borde==='fino')pon('metal',sil,'',s.c3,w(gr-2.600))
 else if(s.borde==='doble'){pon('tela',sil,'',s.c3,w(gr-2.600));pon('tela',sil,'',contraste(s.c3,TINTA)<3?CREMA:TINTA,w(gr*.3))}
 else if(s.borde==='plata'||s.borde==='oro'){const q=s.borde==='oro';pon('metal',sil,'',q?'#dd9a1c':'#aab6c2',w(gr-2.800));pon('brillo',sil,'',q?'#ffdc62':'#eef4f8',w(gr*.34))}
 else{pon('tela',sil,'',cuero,w(gr-2.800));const q=aplana(F.d);let d='',acum=0;const paso=s.borde==='cuerda'?simple?11:7.400:simple?12:8.500,an=(gr-4.600)/2;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],n=Math.hypot(b[0]-a[0],b[1]-a[1]);if(n<.01)continue;const ux=(b[0]-a[0])/n,uy=(b[1]-a[1])/n;let t=acum;for(;t<n;t+=paso){const x=a[0]+ux*t,y=a[1]+uy*t;if(s.borde==='cuerda')d+='M'+R(x-uy*an-ux*3.400)+' '+R(y+ux*an-uy*3.400)+'L'+R(x+uy*an+ux*3.400)+' '+R(y-ux*an+uy*3.400);else d+='M'+R(x-ux*2.500)+' '+R(y-uy*2.500)+'L'+R(x+ux*2.500)+' '+R(y+uy*2.500)}acum=t-n}pon('hilo',P(d),'',s.borde==='cuerda'?'#8a5a2b':sobre(s.c2,[s.c1,s.c3]),w(s.borde==='cuerda'?2.300:2.300))}
 // símbolo o letras grandes
 const L=legible(s),T=L.tinta,K=L.contorno,claro=luz(T)>.03,col={t:T,s:claro?mezcla(T,'#1a0f30',.3):mezcla(T,'#ffffff',.1),l:mezcla(T,'#ffffff',claro?.5:.24),k:K}
 const sim=(r,d,f,l,a)=>{const u=o.at(-1);if(simple&&u?.r===r&&u.f===f&&!l&&!u.s)u.d+=d;else pon(r,d,f,l,a)}
 const H=L.halo
 if(conCentro){const b=escribe(s.iniciales,50,50,60,400),v=calce('L'+s.iniciales+llave,aplana(b.d.replace(/Z/g,'').replace(/(?!^)M/g,'L')),F,sx,cy,st*.92,aire-1,jy,piso),d=P(corre(b.d,v[2],v[0],v[1]));if(H)pon('contorno',d,'',H,Math.max(4.600*k,3)+3.400);pon('contorno',d,'',K,Math.max(4.600*k,3));pon('simbolo',d,T)}
 else if(s.simbolo!=='nada'){const S=SIMBOLOS[s.simbolo],p=S.p,t=st*(S.e||1),[vx,vy,vz]=fijo?[sx-.5*56,50-.5*56,.56]:calce(s.simbolo+llave,S.h||=p.filter(q=>q[0]==='t').flatMap(q=>leer(q[1]).length?q[1].split(/(?=M)/).flatMap(aplana):[]),F,sx,cy,t,aire,jy+2.500,piso),z=vz*k,Q=d=>corre(d,z,vx*k+X,vy*k+Y),g=7.500*Math.min(z,.62)*(simple?1.15:1),J=p.filter(q=>q[0]==='t');const lleno=J.filter(q=>!q[2]).map(q=>Q(q[1])).join('');for(const[c,m]of H?[[H,3.400],[K,0]]:[[K,0]]){if(lleno)pon('contorno',lleno,'',c,g+m);for(const q of J)if(q[2])pon('contorno',Q(q[1]),'',c,g+m+q[2]*z)}
  for(const[r,d,a]of p){if(simple&&(r==='l'||r==='s'&&p.length>5||r!=='t'&&a<3))continue;if(a)pon(r==='t'?'simbolo':'detalle',Q(d),'',col[r],a*z);else sim(r==='t'?'simbolo':'detalle',Q(d),col[r])}}
 if(conJefe){const j=F.j,c=contraste(s.c3,s.c1)<1.25&&contraste(s.c3,s.c2)<1.25?TINTA:s.c3
  const ancho=q=>{const p=recorta(pol,r4(-20,q,140,.5)).map(v=>v[0]);return p.length?Math.min(50-Math.min(...p),Math.max(...p)-50)*2-gr*1.250:0},pie=j-3.200;let a=Math.min(14,pie-techo(50)-gr/2-2),e;for(;a>5;a-=.5){e=escribe(s.iniciales,50,pie-a/2,a,99);if([...s.iniciales].reduce((n,l)=>n+anchoL(l)+1.900,0)*a/14<=ancho(pie-a))break}
  pon('letra',P(e.d),sobre(c,[s.c1,s.c2]))}
 // corona y cinta
 if(A.alto){const top=techo(50)*k+Y-w(gr)/2,z=.34,Q=d=>corre(d,z,50-50*z,top+2.500-94*z);const c=SIMBOLOS.corona.p;pon('adorno',Q(c[0][1]+c[2][1]),'',TINTA,3.600);pon('oro',Q(c[0][1]+c[2][1]),ORO);if(!simple)pon('detalle',Q(c[1][1]),'#d98b17');pon('detalle',Q(c[4][1]),'#b3261f');if(!simple)pon('detalle',Q('M15 73H85'),'',TINTA,1)}
 if(A.cinta){const arco=x=>6-((x/36)**2)*6,f=s.c3,f2=mezcla(f,'#1a0f30',.35),t=sobre(f,[s.c1,s.c2]),b='M13 96Q50 108 87 96V110.500Q50 122.500 13 110.500Z',c='M22 101L2.500 96.500L8 103.500L2.500 112L22 115.500Z',v=c+mueve(c,(x,y)=>[100-x,y]);pon('adorno',v,'',TINTA,3);pon('cola',v,f2);pon('adorno',b,'',TINTA,3.200);pon('cinta',b,f);if(s.iniciales&&s.lugar==='cinta')pon('letra',escribe(s.iniciales,50,103.400,9.600,58,arco).d,t);else if(!simple)pon('letra',astro(5,4.600,2,50,109.300)+astro(5,3.400,1.500,34,108)+astro(5,3.400,1.500,66,108),t)}
 // estrellas de campeón
 if(s.estrellas){const n=s.estrellas,paso=Math.min(17,80/n),yb=7.600,d=(r,q)=>Array.from({length:n},(_,i)=>{const u=i-(n-1)/2;return[50+u*paso,yb+u*u*(n>3?.55:.9)]}).map(([x,y])=>q?filos(5,r,r*.45,x,y):astro(5,r,r*.45,x,y)).join('');pon('adorno',d(6.400),'',TINTA,2.800);pon('oro',d(6.400),'#ffc62e');if(!simple)pon('detalle',d(6.400,1),'#e0921a')}
 return{o,s,k,sil,gr:w(gr)}}
const figura=(spec,{simple=false}={})=>({w:100,h:120,t:capas(spec,simple).o.map(({d,f,s,a})=>({d,...(f?{f}:{}),...(s?{s,a}:{})}))})
// ---- SVG. Con relieve desde 44 de alto; más chico va plano, que se lee mejor.
let serie=0
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const trazo=(q,x='')=>'<path d="'+q.d+'" fill="'+(q.f||'none')+'"'+(q.s?' stroke="'+q.s+'" stroke-width="'+q.a+'"':'')+x+'/>'
function svg(spec,{alto=0,titulo='Escudo',clase='',relieve=!alto||alto>=44}={}){const q=capas(spec,!relieve&&alto&&alto<34),i='esc'+(++serie)+'-',u=n=>'url(#'+i+n+')',cab='<svg class="escudo-club '+esc(clase)+'" viewBox="0 0 100 120"'+(alto?' width="'+R(alto*100/120)+'" height="'+R(alto)+'"':'')+(titulo?' role="img" aria-label="'+esc(titulo)+'"':' aria-hidden="true"')+' stroke-linejoin="round" stroke-linecap="round">'
 if(!relieve)return cab+q.o.map(c=>trazo(c)).join('')+'</svg>'
 const gr=(n,c,x='0 0 1 1',o='')=>{const[a,b,d,e]=x.split(' ');return'<linearGradient id="'+i+n+'" x1="'+a+'" y1="'+b+'" x2="'+d+'" y2="'+e+'"'+o+'>'+c.map(([t,k,p=1])=>'<stop offset="'+t+'" stop-color="'+k+'"'+(p<1?' stop-opacity="'+p+'"':'')+'/>').join('')+'</linearGradient>'}
 const oro=q.s.borde==='oro',us=' gradientUnits="userSpaceOnUse"'
 let h=cab+'<defs><clipPath id="'+i+'c"><path d="'+q.sil+'"/></clipPath>'
  +gr('m',oro?[[0,'#fff0a8'],[.3,'#f2b92f'],[.62,'#c97f12'],[1,'#8d4f08']]:[[0,'#ffffff'],[.32,'#cfd8e0'],[.64,'#93a2b0'],[1,'#5b6977']],'12 4 88 112',us)
  +gr('n',oro?[[0,'#d08a17'],[.45,'#ffd95a'],[1,'#fff3b4']]:[[0,'#a5b2be'],[.45,'#eef3f7'],[1,'#ffffff']],'12 4 88 112',us)
  +gr('b',[[0,'#ffffff',.42],[.42,'#ffffff',.06],[.5,'#000018',0],[1,'#000018',.34]],'50 0 50 118',us)
  +gr('e',[[0,'#ffffff',.3],[.5,'#ffffff',.02],[.5,'#000018',.13],[1,'#000018',.05]],'0 0 1 0')
  +gr('o',[[0,'#fff2a6'],[.45,'#ffc62e'],[1,'#e08a12']],'0 0 0 1')+gr('i',[[0,'#ffffff',.38],[.5,'#ffffff',0],[1,'#14001e',.2]],'0 0 0 1')+'</defs>'
 // luz del campo: pliegue al medio, brillo arriba y sombra que tira el borde hacia adentro
 const luzCampo='<g clip-path="'+u('c')+'"><path d="'+q.sil+'" fill="'+u('b')+'"/><path d="'+q.sil+'" fill="'+u('e')+'"/><path d="'+q.sil+'" fill="none" stroke="#12001c" stroke-opacity=".2" stroke-width="'+R(q.gr+5)+'"/><path d="'+q.sil+'" transform="translate(1.100 1.800)" fill="none" stroke="#12001c" stroke-opacity=".26" stroke-width="'+R(q.gr+1.500)+'"/></g>'
 const nS=q.o.findIndex(c=>c.r==='contorno')
 q.o.forEach((c,n)=>{if(c.r==='filo')h+=luzCampo
  if(n===nS)for(const z of q.o)if(z.r==='contorno')h+='<path d="'+z.d+'" transform="translate(.700 2)" fill="#12001c" fill-opacity=".3" stroke="#12001c" stroke-opacity=".3" stroke-width="'+z.a+'"/>'
  if(c.r==='metal'&&(oro||q.s.borde==='plata')){h+=trazo({...c,s:u('m')});return}
  if(c.r==='brillo'){h+=trazo({...c,s:u('n')});return}
  if(c.r==='oro'){h+=trazo({...c,f:u('o')});return}
  h+=trazo(c)
  if((c.r==='simbolo'||c.r==='cinta')&&c.f)h+='<path d="'+c.d+'" fill="'+u('i')+'"/>'
  if(c.r==='tela'||c.r==='metal')h+='<path d="'+c.d+'" fill="none" stroke="'+u('b')+'" stroke-width="'+c.a+'"/>'})
 return h+'</svg>'}
// ---- Canvas: lo plano, para carteles, banderas y miniaturas.
const P2=new Map(),camino=d=>{let p=P2.get(d);if(!p){if(P2.size>900)P2.clear();P2.set(d,p=new Path2D(d))}return p}
function pinta(g,spec,x,y,alto){const f=figura(spec,{simple:alto<34}),k=alto/120;g.save();g.translate(x,y);g.scale(k,k);g.lineJoin=g.lineCap='round';for(const t of f.t){const p=camino(t.d);if(t.f){g.fillStyle=t.f;g.fill(p)}if(t.s){g.strokeStyle=t.s;g.lineWidth=t.a;g.stroke(p)}}g.restore()}
// ---- Paleta y azar con criterio: solo salen ternas y tonos que se leen.
// Los mismos 28 tonos de la ventana de Administración, con nombre.
const PALETA=[['#ffffff','Blanco'],['#fff4d7','Marfil'],['#c9ced6','Plata'],['#6b7280','Plomo'],['#2b2f3a','Grafito'],['#14141c','Negro'],['#6b1422','Bordó'],['#a91b26','Rojo oscuro'],['#e5322d','Rojo'],['#f05a1c','Naranja fuego'],['#ff8f1f','Naranja'],['#ffc21f','Oro'],['#ffe14a','Amarillo'],['#a9e04a','Lima'],['#3fae3a','Verde césped'],['#17814c','Verde potrero'],['#0d4a2e','Verde monte'],['#008988','Verde mar'],['#19b5b0','Turquesa'],['#6ec3f5','Celeste'],['#bfe4ff','Celeste claro'],['#2a8be8','Azul cielo'],['#1a4fc4','Azul'],['#13276b','Azul noche'],['#4b2a8c','Violeta oscuro'],['#8a3fc0','Violeta'],['#e0368c','Fucsia'],['#ff8fb8','Rosa']]
const al=(r,L)=>L[Math.min(L.length-1,Math.floor(r()*L.length))]
function ternas(r){const C=PALETA.map(p=>p[0]);for(let i=0;i<300;i++){const a=al(r,C),b=al(r,C),c=al(r,C);if(contraste(a,b)>=2.400&&contraste(a,c)>=2.200&&contraste(b,c)>=1.700)return[a,b,c]}return['#13276b','#ffffff','#ffc21f']}
function azar(r=Math.random,o={}){const col=o.colores||ternas(r),s={...BASE,c1:col[0],c2:col[1],c3:col[2]};s.forma=al(r,Object.keys(FORMAS));s.borde=al(r,['plata','plata','oro','oro','doble','fino','cuerda','puntada']);s.division=al(r,Object.keys(DIVISIONES));s.simbolo=al(r,Object.keys(SIMBOLOS).slice(1))
 if(s.forma!=='redondo'&&s.division==='aro')s.division='mitades'
 const v=r();s.adorno=v<.62?'nada':al(r,Object.keys(ADORNOS).slice(1));s.estrellas=r()<.7?0:1+Math.floor(r()*3);s.iniciales=siglas(o.sigla||s.iniciales);s.lugar=ADORNOS[s.adorno].cinta?'cinta':'jefe';if(!ADORNOS[s.adorno].cinta&&r()<.72)s.iniciales=''
 // El tono que más se despega de los fondos que toca; si ninguno alcanza, fondo liso.
 const mejor=()=>Object.keys(TONOS).filter(t=>t!=='oscuro'||r()<.3).map(t=>[legible({...s,tono:t}).propio*(t==='c3'?1.500:1),t]).sort((a,b)=>b[0]-a[0])[0][1];s.tono=mejor();if(legible(s).propio<2){s.division='liso';s.tono=mejor()}return limpio(s)}
return{FORMAS,BORDES,DIVISIONES,SIMBOLOS,ADORNOS,TONOS,LUGARES,PALETA,limpio,deViejo,figura,svg,pinta,azar,legible,contraste,siglas}
})()
