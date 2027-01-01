// Datos de economía sin lógica. Las cuentas están en economy.js y la tabla completa en ECONOMY_DESIGN.md.
// DOS MONEDAS QUE NUNCA SE CRUZAN:
//  coins (monedas): se ganan jugando y compran TODO lo deportivo: GROUND, STAFF, jugadores.
//  chips (fichas): compran SOLO estética: SHOP. No hay conversión, ni ventaja, ni cajas sorpresa.

// --- FICHAS: solo estética ---------------------------------------------------------------------------------------
// price está siempre en fichas. price 0: viene de regalo. slot: un artículo puesto por ranura. why: motivo para quererlo.
const SHOP_SLOTS={kit:'Camisetas',fest:'Festejos',ball:'Pelotas',boots:'Botines',fans:'Banderas y aliento',decor:'Decoración'}
const SHOP=[
 {id:'kit-barrio',slot:'kit',name:'La del barrio',price:0,why:'Tus colores, como siempre.',look:{cut:'lisa'}},
 {id:'kit-cuello',slot:'kit',name:'Cuello de abuelo',price:80,why:'Como la de la foto que cuelga en el club.',look:{cut:'cuello'}},
 {id:'kit-noche',slot:'kit',name:'Edición noche',price:120,why:'Vivos brillantes para salir cuando prenden las luces.',look:{cut:'vivos'}},
 {id:'kit-aniversario',slot:'kit',name:'Aniversario',price:200,why:'Con ribete dorado: la que se guarda, no se presta.',look:{cut:'ribete'}},
 {id:'fest-abrazo',slot:'fest',name:'Abrazo',price:0,why:'Todos al montón.',look:{kind:'abrazo'}},
 {id:'fest-avion',slot:'fest',name:'Avioncito',price:60,why:'Brazos abiertos hasta el córner.',look:{kind:'avion'}},
 {id:'fest-rodillas',slot:'fest',name:'De rodillas',price:110,why:'Festejo de clásico ganado.',look:{kind:'rodillas'}},
 {id:'ball-clasica',slot:'ball',name:'La de siempre',price:0,why:'La pelota con la que empezó todo.',look:{base:'#ffffff',mark:'#182032'}},
 {id:'ball-trapo',slot:'ball',name:'Pelota de trapo',price:40,why:'Como la primera que pateaste en la vereda.',look:{base:'#e9d3a8',mark:'#8a5a33'}},
 {id:'ball-naranja',slot:'ball',name:'Naranja de invierno',price:70,why:'La de los domingos de llovizna.',look:{base:'#ff9b2f',mark:'#4a1f12'}},
 {id:'ball-final',slot:'ball',name:'La de la final',price:160,why:'Dorada. Para partidos que se recuerdan.',look:{base:'#ffe07a',mark:'#7b3fc4'}},
 {id:'boots-gastados',slot:'boots',name:'Botines gastados',price:0,why:'Cómodos, con historia.',look:{color:null}},
 {id:'boots-fuego',slot:'boots',name:'Botines fuego',price:60,why:'Para que te reconozcan de lejos.',look:{color:'#ff3b2f'}},
 {id:'boots-cielo',slot:'boots',name:'Botines cielo',price:60,why:'Combinan con casi todo.',look:{color:'#39b8ff'}},
 {id:'boots-oro',slot:'boots',name:'Botines de oro',price:180,why:'Para el que ya hizo goles importantes.',look:{color:'#ffd23f'}},
 {id:'fans-aplausos',slot:'fans',name:'Los vecinos',price:0,why:'Vienen siempre, llueva o no.',look:{kind:'vecinos'}},
 {id:'fans-papelitos',slot:'fans',name:'Lluvia de papelitos',price:80,why:'La salida a la cancha cambia por completo.',look:{kind:'papelitos'}},
 {id:'fans-banderas',slot:'fans',name:'Banderas del club',price:100,why:'Tus colores flameando en la tribuna.',look:{kind:'banderas'}},
 {id:'fans-bombos',slot:'fans',name:'Bombos y trapos',price:140,why:'Se escucha a la hinchada todo el partido.',look:{kind:'bombos'}},
 {id:'decor-vereda',slot:'decor',name:'La vereda de siempre',price:0,why:'Así arrancó el club.',look:{kind:'vereda'}},
 {id:'decor-parrilla',slot:'decor',name:'Parrilla del tercer tiempo',price:90,why:'Humo, chori y sobremesa al lado de la cancha.',look:{kind:'parrilla'}},
 {id:'decor-mural',slot:'decor',name:'Mural en la medianera',price:130,why:'El escudo pintado por los pibes del barrio.',look:{kind:'mural'}},
 {id:'decor-luces',slot:'decor',name:'Guirnaldas de fiesta',price:170,why:'La cuadra entera parece de carnaval. Solo adornan.',look:{kind:'guirnaldas'}}]
// Lo que solo se gana: el premio único de cada copa, la primera vez. No tiene precio y no se puede comprar. Mismos id que Torneos.LISTA.
const SHOP_COPAS=[
 {id:'ball-remendada',slot:'ball',name:'La remendada',won:'potrero',why:'La pelota de la Copa del Potrero, cosida a mano. No se vende: se gana.',look:{base:'#e8b06a',mark:'#5b2a16'}},
 {id:'boots-barrio',slot:'boots',name:'Botines del barrio',won:'barrio',why:'Pintados por los vecinos después de la Copa del Barrio. No se venden.',look:{color:'#35e0a1'}},
 {id:'ball-farol',slot:'ball',name:'La de los focos',won:'ciudad',why:'Brilla como en la final de la Copa de la Ciudad. No se vende.',look:{base:'#dff4ff',mark:'#1d3f9c'}},
 {id:'star-nacional',slot:'star',name:'Estrella en el escudo',won:'nacional',why:'La primera estrella de tu club. Se queda para siempre arriba del escudo.',look:{color:'#ffd23f'}}]
const shopItem=id=>SHOP.find(x=>x.id===id)||SHOP_COPAS.find(x=>x.id===id)
// Logros: única forma de ganar fichas hoy. Una sola vez cada uno. need: cuántos; of: qué se cuenta (economy.js, count).
const GOALS_CHIPS=[
 {id:'debut',name:'Se armó el picado',text:'Jugá tu primer partido',of:'played',need:1,chips:20},
 {id:'gol-1',name:'El primero no se olvida',text:'Hacé un gol',of:'goals',need:1,chips:20},
 {id:'obra-1',name:'Manos a la obra',text:'Mejorá algo del club',of:'works',need:1,chips:20},
 {id:'pj-10',name:'Ya te conocen',text:'Jugá 10 partidos',of:'played',need:10,chips:30},
 {id:'gol-25',name:'Goleada larga',text:'25 goles del club',of:'goals',need:25,chips:30},
 {id:'copa-1',name:'La primera vuelta',text:'Ganá una copa',of:'trophies',need:1,chips:60},
 {id:'obra-5',name:'Olor a cemento',text:'5 mejoras del club',of:'works',need:5,chips:40},
 {id:'valla-10',name:'Candado',text:'10 vallas invictas',of:'clean',need:10,chips:40},
 {id:'pj-50',name:'Medio siglo',text:'Jugá 50 partidos',of:'played',need:50,chips:60},
 {id:'asist-50',name:'Todos juegan',text:'50 asistencias',of:'ast',need:50,chips:50},
 {id:'gol-100',name:'Cien gritos',text:'100 goles del club',of:'goals',need:100,chips:60},
 {id:'figura-1',name:'Llegó la figura',text:'Sumá un jugador de media 85 o más',of:'stars',need:1,chips:60},
 {id:'copa-5',name:'Falta lugar en la vitrina',text:'Ganá 5 copas',of:'trophies',need:5,chips:80},
 {id:'obra-10',name:'Esto ya es un club',text:'10 mejoras del club',of:'works',need:10,chips:60},
 {id:'pj-100',name:'Cien veces potrero',text:'Jugá 100 partidos',of:'played',need:100,chips:80},
 {id:'obra-18',name:'Se ve desde la autopista',text:'18 mejoras del club',of:'works',need:18,chips:80},
 {id:'obra-27',name:'Gran estadio, mismo barrio',text:'Las 27 mejoras del club',of:'works',need:27,chips:120}]

// --- MONEDAS: todo lo deportivo ----------------------------------------------------------------------------------
// Cada parte: name, why (para qué sirve, en una frase) y levels. does: lo que se lee en pantalla. Los demás campos son el efecto exacto. El nivel es el índice.
// Lugares de cada tribuna por nivel: 0, 250, 1.200 y 5.000 (contrato con stadium.js), más 60 vecinos parados. Cada tribuna suma además algo que las otras no.
const VECINOS=60
const GROUND={
 grass:{name:'Césped',why:'La pelota corre mejor.',levels:[ // roll: cuánto conserva la pelota al rodar. bobble: desvío del pique, 0 a 1.
  {name:'Tierra',cost:0,roll:.88,bobble:1,does:'La pelota se frena y pica torcida.'},
  {name:'Pasto a parches',cost:150,roll:.94,bobble:.55,does:'Pica casi la mitad de torcida y rueda más.'},
  {name:'Césped cuidado',cost:900,roll:1,bobble:.2,does:'Rueda derecha y casi no se tuerce al picar.'},
  {name:'Césped de primera',cost:2000,roll:1.04,bobble:0,does:'Pique perfecto y pelota rápida.'}]},
 lateral:{name:'Tribuna lateral',why:'Entra más gente. Es la que ven las marcas.',levels:[ // boards: vallas que suma.
  {name:'Alambrado',cost:0,seats:0,noise:0,boards:0,does:'Los vecinos miran parados.'},
  {name:'Tablones',cost:250,seats:250,noise:.1,boards:1,does:'250 lugares y una valla más para cobrar publicidad.'},
  {name:'Grada de cemento',cost:1200,seats:1200,noise:.17,boards:1,does:'1.200 lugares.'},
  {name:'Lateral techada',cost:7500,seats:5000,noise:.25,boards:1,does:'5.000 lugares, llueva o no.'}]},
 popular:{name:'Popular',why:'La que canta. Trae hinchas nuevos.',levels:[ // sing: hinchas de más por cada triunfo o empate.
  {name:'Terraplén',cost:0,seats:0,noise:0,sing:1,does:'Tres amigos y un redoblante.'},
  {name:'Tablones',cost:400,seats:250,noise:.12,sing:1.1,does:'250 lugares. Se suman 10 % más hinchas.'},
  {name:'Grada de cemento',cost:1700,seats:1200,noise:.22,sing:1.2,does:'1.200 lugares. Se suman 20 % más hinchas.'},
  {name:'Popular techada',cost:9500,seats:5000,noise:.35,sing:1.3,does:'5.000 lugares. Se suman 30 % más hinchas.'}]},
 cabecera:{name:'Cabecera',why:'La de las familias. Vienen aunque juegues seguido.',levels:[ // loyal: cuánta gente vuelve cuando se juegan partidos de barrio seguidos.
  {name:'Pared de atrás',cost:0,seats:0,noise:0,loyal:.85,does:'Si jugás seguido en tu cancha, cada vez faltan 15 de cada 100.'},
  {name:'Tablones',cost:650,seats:250,noise:.07,loyal:.88,does:'250 lugares. Si jugás seguido faltan 12 de cada 100, no 15.'},
  {name:'Grada de cemento',cost:2300,seats:1200,noise:.12,loyal:.91,does:'1.200 lugares. Si jugás seguido faltan 9 de cada 100.'},
  {name:'Cabecera techada',cost:12000,seats:5000,noise:.2,loyal:.94,does:'5.000 lugares. Si jugás seguido faltan 6 de cada 100.'}]},
 platea:{name:'Platea',why:'Asientos cómodos: esa entrada vale más.',levels:[ // price: cuánto vale la entrada de esta tribuna.
  {name:'Vereda',cost:0,seats:0,noise:0,price:1.3,does:'Cada uno trae su silla.'},
  {name:'Bancos',cost:800,seats:250,noise:.05,price:1.3,does:'250 lugares. Su entrada vale 30 % más.'},
  {name:'Asientos numerados',cost:2900,seats:1200,noise:.08,price:1.4,does:'1.200 lugares. Su entrada vale 40 % más.'},
  {name:'Platea techada',cost:15000,seats:5000,noise:.12,price:1.5,does:'5.000 lugares. Su entrada vale 50 % más.'}]},
 lights:{name:'Luces',why:'De noche viene más gente a gastar.',levels:[ // gate: cuánto rinde la entrada.
  {name:'Se juega de día',cost:0,gate:1,does:'Solo de día.'},
  {name:'Focos de barrio',cost:600,gate:1.1,does:'Se juega de noche: 10 % más por entradas.'},
  {name:'Torres de luz',cost:2400,gate:1.2,does:'Noche de verdad: 20 % más por entradas.'}]},
 vestuarios:{name:'Vestuarios',why:'Se cansan menos: corren más en el partido que viene.',levels:[ // load: cansancio de un partido de 4 minutos. deal: precio de los fichajes.
  {name:'Atrás del árbol',cost:0,load:20,deal:1,does:'Cada partido cansa 20 puntos de 100.'},
  {name:'Vestuario con ducha',cost:500,load:17,deal:.97,does:'Cada partido cansa 17, no 20. Y fichar sale 3 % menos.'},
  {name:'Vestuario de primera',cost:1900,load:14,deal:.94,does:'Cada partido cansa 14. Y fichar sale 6 % menos.'}]},
 accesos:{name:'Accesos',why:'Que nadie entre sin pagar.',levels:[ // paid: parte del público que paga. boards: vallas que suma.
  {name:'Agujero en el alambre',cost:0,paid:.8,boards:0,does:'2 de cada 10 se cuelan sin pagar.'},
  {name:'Boletería',cost:550,paid:.9,boards:1,does:'Se cuela 1 de cada 10. Y sumás una valla en la entrada.'},
  {name:'Portones y molinetes',cost:2100,paid:1,boards:1,does:'Pagan todos.'}]}}
const STANDS=['lateral','popular','cabecera','platea']
const STAFF={
 gym:{name:'Gimnasio',why:'Tus jugadores corren más rápido.',levels:[ // slots: cuántos entrenan. step: avance por partido (100 = +1 de velocidad). margin: distancia al potencial donde frena.
  {name:'Conos prestados',cost:0,slots:1,step:10,margin:8,does:'Entrena 1: +1 de velocidad cada 10 partidos.'},
  {name:'Barras en la plaza',cost:450,slots:2,step:14,margin:5,does:'Entrenan 2: +1 cada 7 u 8 partidos.'},
  {name:'Gimnasio de barrio',cost:1500,slots:3,step:18,margin:2,does:'Entrenan 3: +1 cada 5 o 6 partidos.'},
  {name:'Gimnasio completo',cost:5500,slots:4,step:25,margin:0,does:'Entrenan 4: +1 cada 4 partidos, hasta su potencial.'}]},
 physio:{name:'Fisio',why:'El cansado corre menos. Acá se recuperan antes.',levels:[ // rest: parte del cansancio que se va entre partidos.
  {name:'Hielo y agua',cost:0,rest:.4,does:'El que juega siempre arranca con 71 de energía.'},
  {name:'Camilla prestada',cost:250,rest:.55,does:'El que juega siempre arranca con 84 de energía.'},
  {name:'Consultorio',cost:1000,rest:.7,does:'El que juega siempre arranca con 92 de energía.'},
  {name:'Centro de recuperación',cost:3000,rest:.85,does:'El que juega siempre arranca con 97 de energía.'}]}}
// Proyectos: gasto deportivo que se repite. El precio lo calcula economy.js según el tamaño del club.
const PROYECTOS=[
 {id:'practica',name:'Semana de práctica',does:'Los tres con más margen ganan +1 de tiro y +1 de pase. Si ya están al tope, ganan potencial.'},
 {id:'pibes',name:'Prueba de pibes',does:'Se suma un pibe de 17 años con mucho futuro.'},
 {id:'fiesta',name:'Fiesta del barrio',does:'Se acercan hinchas, crece el nombre del club y la tribuna perdona.'}]
// Marcas inventadas; id y nombre coinciden con las vallas dibujadas en el mapa del barrio. rep: reputación que piden. per: pago seguro por partido de 4 minutos. from: solo tras ganar esa copa.
const BRANDS=[
 {id:'medialuna',name:'Panadería Amanecer',kit:['#8a4fc0','#f0b050'],rep:0,per:10},
 {id:'tuerca',name:'Ferretería La Tuerca',kit:['#ff8a45','#cfd8df'],rep:0,per:10},
 {id:'vereda',name:'Yerba La Vereda',kit:['#2f8f55','#9a5a2e'],rep:0,per:12},
 {id:'llanta',name:'Gomería El Parche',kit:['#e8505b','#262b3d'],rep:60,per:14},
 {id:'flor',name:'Vivero Las Calas',kit:['#8fd6cf','#ff7f9b'],rep:120,per:17},
 {id:'burbuja',name:'Sodería Burbuja',kit:['#4aa7de','#e8505b'],rep:120,per:18},
 {id:'bondi',name:'Transportes La Última Parada',kit:['#d62828','#fcbf49'],rep:240,per:25},
 {id:'helado',name:'Heladería Tres Cucharas',kit:['#ff8fab','#5a189a'],rep:240,per:26},
 {id:'brocha',name:'Pinturas Don Tito',kit:['#ffd04a','#e8505b'],rep:400,per:36},
 {id:'rayo',name:'Electricidad Chispa',kit:['#26304d','#ffd04a'],rep:400,per:38},
 {id:'cielo',name:'Cooperativa Cielo Abierto',kit:['#14213d','#fca311'],rep:650,per:56},
 {id:'fragata',name:'Astilleros Proa al Sur',kit:['#1d3557','#a8dadc'],rep:300,per:50,from:'ciudad'}]
// Contratos: por cantidad de partidos, de barrio o de copa. pay multiplica el pago seguro y se cobra solo si se cumple. Los pagos suponen de 2 a 4 goles en total por partido.
// pide: cuántas veces hay que cumplir en todo el contrato para cobrar, al terminar, un premio igual a un pago más.
const DEALS={
 seguro:{name:'Pago seguro',goal:null,pay:1,left:10,text:'Cobrás siempre.'},
 invicto:{name:'No perder',goal:'No perder',pay:1.5,left:8,pide:6,text:'Cobrás si ganás o empatás.'},
 ganar:{name:'Ganar',goal:'Ganar',pay:2.2,left:8,pide:4,text:'Cobrás solo si ganás.'},
 goles:{name:'Dos goles o más',goal:'Hacer 2 goles',pay:2.1,left:8,pide:5,text:'Cobrás si hacés 2 goles o más.'},
 candado:{name:'Arco en cero',goal:'Que no te hagan goles',pay:3.6,left:8,pide:3,text:'Cobrás si no te hacen ningún gol.'}}
// Las cuatro copas, de octavos (0) a la final (3). Mismos id, minutos y dificultad que Torneos.LISTA. cat multiplica el pago del partido.
// third y thirdRep: por ganar el partido por el tercer puesto, aparte de lo que dejó la semifinal. Siempre entre perder la semi y perder la final.
// prize y rep: por ganar cada ronda. lose y loseRep: lo que queda al perder en esa ronda. gate: tu parte de la entrada en cada ronda. rep de invitación (invite): se entra también sin haber ganado la anterior.
const TORNEOS=[
 {id:'potrero',name:'Copa del Potrero',cat:1,minutes:3,skill:1,people:200,invite:0,prize:[50,90,150,350],rep:[3,5,8,20],lose:[20,35,60,120],loseRep:[1,1,3,6],third:90,thirdRep:4,gate:[8,10,12,15],unique:{kind:'pelota',id:'ball-remendada',text:'La remendada: la pelota cosida a mano'}},
 {id:'barrio',name:'Copa del Barrio',cat:1.15,minutes:4,skill:2,people:2000,invite:140,prize:[110,190,300,650],rep:[5,8,14,35],lose:[30,55,90,200],loseRep:[1,3,5,10],third:140,thirdRep:7,gate:[25,35,45,60],unique:{kind:'botines',id:'boots-barrio',text:'Botines pintados por los vecinos'}},
 {id:'ciudad',name:'Copa de la Ciudad',cat:1.25,minutes:4,skill:3,people:12000,invite:420,prize:[180,310,500,1150],rep:[9,14,24,60],lose:[55,95,160,380],loseRep:[2,5,9,18],third:260,thirdRep:13,gate:[70,90,110,140],unique:{kind:'pelota',id:'ball-farol',text:'La de los focos, y una marca grande te quiere en su valla'}},
 {id:'nacional',name:'Copa Nacional',cat:1.4,minutes:6,skill:4,people:45000,invite:750,prize:[300,520,850,2400],rep:[16,26,45,130],lose:[95,170,300,800],loseRep:[4,8,16,35],third:520,thirdRep:24,gate:[170,210,260,330],unique:{kind:'estrella',id:'star-nacional',text:'Una estrella arriba de tu escudo, para siempre'}}]
// Figuras: aparecen poco, piden reputación además de monedas y otros clubes las quieren.
const FIGURAS=[
 {id:'fig-relampago',name:'Ringo Balbuena',position:'DEL',age:29,pace:90,shot:87,pass:78,potential:91,look:12,rep:140,bio:'Corre como si lo llamaran a comer.'},
 {id:'fig-guante',name:'Oscar Paredón',position:'ARQ',age:30,pace:82,shot:80,pass:93,potential:86,look:17,rep:140,bio:'Dicen que una vez atajó un colectivo.'},
 {id:'fig-pausa',name:'Nito Serrano',position:'MED',age:31,pace:80,shot:85,pass:94,potential:84,look:21,rep:170,bio:'Piensa el pase mientras los demás corren.'},
 {id:'fig-muro',name:'Tulio Cantera',position:'DEF',age:29,pace:87,shot:78,pass:90,potential:90,look:9,rep:200,bio:'Por su lado no pasa ni el viento.'},
 {id:'fig-zurda',name:'Fredy Lamas',position:'MED',age:24,pace:88,shot:86,pass:90,potential:93,look:25,rep:300,bio:'La zurda más famosa de tres barrios.'},
 {id:'fig-torre',name:'Ciro Almada',position:'DEL',age:28,pace:84,shot:94,pass:85,potential:89,look:14,rep:300,bio:'Le pega y la red pide disculpas.'},
 {id:'fig-pibe',name:'Lolo Quintana',position:'DEL',age:19,pace:91,shot:86,pass:84,potential:97,look:28,rep:400,bio:'Diecinueve años y juega de memoria.'},
 {id:'fig-maestra',name:'Beto Carranza',position:'MED',age:29,pace:87,shot:90,pass:95,potential:91,look:19,rep:500,bio:'Da clases gratis todos los domingos.'},
 {id:'fig-cometa',name:'Dardo Villalba',position:'DEL',age:25,pace:95,shot:92,pass:86,potential:97,look:30,rep:600,bio:'Cuando arranca, la tribuna se para.'},
 {id:'fig-leyenda',name:'Roque Farías',position:'MED',age:27,pace:92,shot:93,pass:96,potential:97,look:23,rep:750,bio:'El mejor que pisó estas canchas.'}]
const NAMES={first:['Lucho','Ema','Rami','Joaco','Nano','Gastón','Félix','Tomás','Ivo','Braian','Chano','Darío','Fede','Germán','Hernán','Isma','Julián','Kiko','Lisandro','Mateo'],last:['Barreto','Cuello','Domínguez','Escudero','Figueroa','Godoy','Herrera','Juárez','Ledo','Maidana','Navarro','Olmos','Peralta','Quiroga','Robledo','Sandoval','Toledo','Urquiza','Villar','Zárate']}
