'use strict'
// Escudos · 5 de 5 · los 32 clubes vecinos, diseñados uno por uno según su barrio, su lema y su historia, y los escudos terminados para elegir.
// Los años de fundación son ficción del juego. El escudo de un club no cambia con la camiseta que se ponga.
const EscudosClubes=(()=>{
const r=(forma,borde,division,c,simbolo,tono,o)=>({forma,borde,division,c1:c[0],c2:c[1],c3:c[2],simbolo,tono,...o})
const CLUBES={
 // La avenida que los separa de nosotros, y la Cruz del Sur arriba.
 sur:r('criollo','esmalte','mitades',['#c22f46','#9d2038','#fff1dc'],'cruzsur','claro',{iniciales:'SUR',cabeza:'lisa',suelo:'avenida',fuente:'tabla'}),
 // La locomotora de las seis, de frente, entrando por la vía.
 vias:r('redondo','tachas','naciente',['#3b4055','#ffb63d','#ffcf6e'],'tren','natural',{texto:'LAS VÍAS',anio:'1908',orla:'nombre',suelo:'vias',fuente:'tabla'}),
 // El club nació para cuidar el faro: soga de barco y mar.
 faro:r('ovalado','cuerda','rayos',['#2456a3','#3f78c9','#fdf3d2'],'faro','natural',{texto:'EL FARO',anio:'1926',orla:'nombre',suelo:'agua',fuente:'romana'}),
 // Loma de Piedra: los picos de la semana y la sierra atrás.
 cantera:r('almenado','tachas','cheuron',['#8a4b2a','#a9653b','#ffe2b0'],'picos','natural',{texto:'LA CANTERA',adorno:'cinta',suelo:'sierras',fuente:'tabla'}),
 // El molino parado hace treinta años, en su campo sembrado.
 molino:r('arco','doble','rayos',['#1f8a4c','#2da35e','#fff3c9'],'molino','natural',{texto:'MOLINO VIEJO',adorno:'cinta',suelo:'surcos',fuente:'romana'}),
 // Dársena Honda: ancla, soga y agua honda.
 puerto:r('suizo','cuerda','banda',['#14324a','#ff7a2f','#fff1da'],'ancla','claro',{iniciales:'MN',cabeza:'lisa',suelo:'agua',fuente:'alta',anio:'1919'}),
 // Pasaje Tres Puertas: tres pases y adentro.
 racha:r('banderin','doble','cheuron',['#6c2fb0','#8747cf','#f7e94a'],'puertas','natural',{texto:'LA RACHA',adorno:'cinta',fuente:'cursiva'}),
 // Campeones de todo: negro, oro, laureles y tres estrellas.
 estrella:r('clasico','esmalte','rayos',['#14151f','#2b2a36','#e9c04a'],'estrella','c3',{texto:'ESTRELLA DEL BAJO',adorno:'laurelesCinta',estrellas:3,fuente:'romana'}),
 // Manzana Sin Número: el paredón, el pasto y la garrafa que hace de arco.
 baldio:r('frances','puntada','liso',['#c9dd7a','#3b2a1c','#fff3c9'],'garrafa','natural',{iniciales:'BAL',cabeza:'lisa',suelo:'ladrillos',fuente:'tabla'}),
 // Bajo Hondo: juegan mejor cuando llueve.
 zanjon:r('espanol','doble','bastoncitos',['#ece4cc','#d9ceab','#3f4c20'],'sapo','natural',{texto:'EL ZANJÓN',adorno:'cinta',suelo:'agua',fuente:'tabla'}),
 // Villa Cisterna: se juntan abajo del tanque.
 tanque:r('escotado','plata','palo',['#b3261e','#f4efe4','#33454f'],'tanque','natural',{iniciales:'LDT',cabeza:'almenas',suelo:'pasto',fuente:'alta'}),
 // El toldo del puesto de doña Chela y su balanza.
 feria:r('espanol','oro','rayos',['#c2263a','#a51b2f','#f4c21f'],'balanza','natural',{cabeza:'toldo',anio:'1947',fuente:'cursiva'}),
 // Plaza Redonda: la calesita vista de arriba y el caballito de la sortija.
 calesita:r('festoneado','perlas','rayos',['#f28ab2','#fff3df','#3a2f8f'],'calesita','natural',{texto:'LA CALESITA',orla:'nombre',fuente:'cursiva'}),
 // Monte Callado: entrenan sin luz, ven de noche.
 lechuza:r('ovalado','doble','liso',['#40305a','#5b4680','#b9f27c'],'lechuza','c3',{texto:'LA LECHUZA',anio:'1957',orla:'nombre',suelo:'noche',fuente:'gotica'}),
 // Playa de Maniobras: el único galpón que sigue abierto.
 galpon:r('octogono','tachas','aspa',['#7f2f1b','#b7482b','#e9eef0'],'galpon','natural',{texto:'GALPÓN SEIS',anio:'1952',orla:'nombre',fuente:'alta'}),
 // Plantaron el timbó el mismo día que el club.
 timbo:r('italiano','doble','naciente',['#c9f0dc','#a4e0c0','#1c3b2e'],'timbo','natural',{texto:'VILLA TIMBÓ',adorno:'cinta',suelo:'pasto',fuente:'romana'}),
 // Ladrillo por ladrillo: el nido sobre la tribuna que levantaron.
 hornero:r('polaco','doble','cortado',['#fbe6bd','#e8bd80','#4a2413'],'hornero','natural',{texto:'EL HORNERO',adorno:'cinta',suelo:'ladrillos',fuente:'tabla'}),
 // Siempre de guardia: casco, hachas y las cinco estrellas del Quinto.
 cuartel:r('criollo','esmalte','rayos',['#ffd84a','#f6b92c','#a3161f'],'casco','natural',{cabeza:'estrellas',anio:'1931',fuente:'tabla'}),
 // Esquina Panadera: las espigas atadas antes de que salga el sol.
 espiga:r('ingles','oro','mitades',['#7a1f2e','#93293a','#f0cf8e'],'espiga','natural',{texto:'LA ESPIGA',adorno:'cinta',suelo:'surcos',fuente:'cursiva'}),
 // Terminal Vieja: el catorce que ya no pasa.
 parada:r('frances','doble','naciente',['#ff9a3c','#ffb765','#0f3f6b'],'colectivo','natural',{texto:'PARADA CATORCE',adorno:'cinta',suelo:'avenida',fuente:'alta'}),
 // La pérgola del pasaje, con la comisión de las abuelas.
 glicinas:r('arco','doble','bastoncitos',['#fbf4ff','#e6d8f8','#4b2f88'],'glicina','natural',{texto:'LAS GLICINAS',adorno:'cinta',fuente:'cursiva',orla:'hojas'}),
 // Distrito Eléctrico: cuando aprietan, baja la luz.
 usina:r('hexagono','tachas','rayos',['#1b1b22','#3a3a47','#dfe03a'],'lampara','natural',{iniciales:'USI',cabeza:'lisa',fuente:'alta'}),
 // La estampilla del Microcentro: entrega en mano.
 estafeta:r('escotado','perlas','bandas',['#274a9e','#3560bf','#9fe0f0'],'carta','natural',{iniciales:'EC',cabeza:'lisa',anio:'1910',fuente:'romana'}),
 // Cerro Mirador: la profesora Orbe y sus cálculos.
 observatorio:r('redondo','plata','liso',['#13224f','#1d3272','#9fd8ff'],'observatorio','natural',{texto:'OBSERVATORIO',anio:'1934',orla:'nombre',suelo:'noche',fuente:'romana'}),
 // Calle de los Teatros: el telón, la bambalina y las dos máscaras.
 bambalinas:r('italiano','oro','bastoncitos',['#7d1038','#5d0a28','#f0d9b5'],'mascaras','natural',{texto:'BAMBALINAS',adorno:'cinta',cabeza:'toldo',fuente:'cursiva'}),
 // Las Dos Orillas: medio plantel de cada lado.
 puente:r('clasico','plata','mitades',['#1f5f5b','#2f807a','#e9eef0'],'puente','natural',{iniciales:'PC',cabeza:'lisa',suelo:'agua',fuente:'alta',anio:'1928'}),
 // No se rompe, no se dobla: el árbol que rompe hachas.
 quebracho:r('ingles','esmalte','bastones',['#5e1a12','#f4efe6','#f4efe6'],'quebracho','natural',{texto:'QUEBRACHO UNIDO',adorno:'muralCinta',fuente:'tabla'}),
 // Pueblo del Salar: un cristal de sal y el flamenco que toca y toca.
 salar:r('rombo','doble','naciente',['#dff3f8','#f4fbfd','#e4557a'],'flamenco','natural',{suelo:'salar',anio:'1940',fuente:'romana'}),
 // Paso de la Cumbre: desde arriba se ve todo.
 cumbre:r('suizo','plata','naciente',['#7fc4ee','#b5def6','#10324a'],'condor','natural',{texto:'CUMBRE ALTA',adorno:'cinta',suelo:'sierras',estrellas:1,fuente:'tabla'}),
 // Islas del Delta: el dorado contra la corriente.
 delta:r('espanol','oro','banda',['#0c5c3e','#12784f','#ffb07a'],'dorado','natural',{iniciales:'DB',cabeza:'lisa',suelo:'agua',anio:'1936',fuente:'tabla'}),
 // Con el viento en contra también.
 ventisca:r('hexagono','plata','aspa',['#8fd3e0','#d8f2f6','#a81f44'],'pinguino','natural',{texto:'BAHÍA VENTISCA',adorno:'cinta',suelo:'salar',fuente:'alta'}),
 // Valle Hondo: con los años, mejores.
 vina:r('ovalado','oro','aro',['#4a1240','#ffdccb','#ffb7a4'],'racimo','natural',{texto:'VIÑA HONDA',adorno:'cinta',orla:'hojas',fuente:'romana'})
}
// Escudos terminados para el club propio. @ se cambia por la sigla o por el nombre del club.
const TERMINADOS=[
 ['ombu','El ombú',r('criollo','esmalte','naciente',['#f6edcf','#e6d7a4','#0d5c4b'],'arbol','natural',{texto:'@',adorno:'cinta',iniciales:'@',cabeza:'lisa',suelo:'pasto',fuente:'romana',anio:'1923'})],
 ['raices','Raíces',r('redondo','oro','rayos',['#0d5c4b','#17775f','#f6d98a'],'arbol','natural',{texto:'@',orla:'nombre',suelo:'pasto',fuente:'romana',anio:'1923'})],
 ['letras','Letras cruzadas',r('ingles','oro','bastones',['#a91b26','#fff4d7','#f6bd2c'],'nada','claro',{iniciales:'@',lugar:'monograma',fuente:'romana'})],
 ['potrero','El potrero',r('frances','puntada','cortado',['#6ec3f5','#a9793f','#fff4d7'],'tiento','natural',{texto:'@',adorno:'cinta',suelo:'pasto',fuente:'tabla'})],
 ['perro','El perro del barrio',r('redondo','doble','mitades',['#1a4fc4','#2a6fe0','#ffc21f'],'perro','natural',{texto:'@',orla:'nombre',fuente:'cursiva'})],
 ['potro','Potro criollo',r('italiano','oro','banda',['#13276b','#ffffff','#e5322d'],'potro','natural',{texto:'@',adorno:'cinta',fuente:'tabla'})],
 ['yaguarete','Yaguareté',r('ingles','doble','rayos',['#14141c','#2b2f3a','#ff8f1f'],'yaguarete','natural',{iniciales:'@',cabeza:'lisa',fuente:'alta'})],
 ['plaza','La plaza',r('arco','plata','liso',['#1b2f74','#ffffff','#6ec3f5'],'farol','natural',{texto:'@',adorno:'cinta',suelo:'noche',fuente:'romana'})],
 ['villa','La villa vieja',r('espanol','oro','cuartos',['#6b1422','#fff4d7','#ffc21f'],'torre','natural',{texto:'@',adorno:'muralCinta',fuente:'tabla'})],
 ['sol','Sol de la tarde',r('espanol','esmalte','franjas',['#6ec3f5','#ffffff','#ffc21f'],'sol','natural',{iniciales:'@',cabeza:'lisa',fuente:'tabla',anio:'1916'})],
 ['ronda','Ronda de mate',r('ovalado','cuerda','liso',['#17814c','#0d4a2e','#fff4d7'],'mate','natural',{texto:'@',orla:'nombre',fuente:'cursiva'})],
 ['gloria','Gloria',r('clasico','oro','mitades',['#13276b','#1a4fc4','#ffc21f'],'gallo','natural',{texto:'@',adorno:'laurelesCinta',fuente:'romana'})],
 ['ceibo','Flor de ceibo',r('polaco','plata','mitades',['#ffffff','#dfeaf2','#a91b26'],'ceibo','natural',{iniciales:'@',cabeza:'lisa',fuente:'romana',anio:'1930'})],
 ['tango','Dos por cuatro',r('escotado','oro','bastoncitos',['#23262f','#3a3f4d','#e0b04a'],'bandoneon','natural',{texto:'@',adorno:'cinta',fuente:'cursiva'})]
]
// El nombre entra sin cortar palabras: "Defensores del Ombú" va entero.
const receta=(q,sigla,nombre)=>Escudos.limpio({...q,...(q.iniciales==='@'?{iniciales:q.lugar==='monograma'?sigla.slice(0,3):sigla}:{}),...(q.texto==='@'?{texto:nombre}:{})})
// Los que se ofrecen al fundar un club, y el que se le propone a uno que sigue con el escudo de antes: con sus colores, su sigla y su nombre.
const PARA_FUNDAR=['ombu','raices','perro','potro','yaguarete','sol']
function propio(id,c,kit){const t=(TERMINADOS.find(x=>x[0]===id)||TERMINADOS[0])[2],sg=Escudos.siglas(c.abbr)||'CLUB',[a,b]=kit,lejos=x=>Math.min(Escudos.contraste(x,a),Escudos.contraste(x,b)),c3=[t.c3,'#ffc21f','#fff4d7','#13276b'].reduce((m,x)=>m&&lejos(m)>=1.35?m:lejos(x)>(m?lejos(m):0)?x:m,t.c3)
 return receta({...t,c1:a,c2:b,c3},sg,Escudos.rotulo(c.name)||sg)}
const sugerido=c=>/omb[uú]/i.test(c.name)?'ombu':['potrero','raices','gloria','perro','potro','sol','yaguarete','plaza'][[...String(c.uid||c.name)].reduce((n,x)=>(n*31+x.charCodeAt(0))>>>0,7)%8]
const limpias={},de=id=>limpias[id]||=CLUBES[id]?Escudos.limpio(CLUBES[id]):null
const svg=(f,o={})=>Escudos.svg(de(f.id),{titulo:'Escudo de '+f.name,clase:'shield',...o})
let figs={};const figura=id=>de(id)&&(figs[id]||=Escudos.figura(de(id),{simple:true}))
const deEmblema=e=>{const f=typeof FOES!=='undefined'&&FOES.find(f=>f.emb===e);return f?figura(f.id):null}
return Object.freeze({deEmblema,PARA_FUNDAR,propio,sugerido,CLUBES,TERMINADOS,de,svg,figura,receta})
})()
