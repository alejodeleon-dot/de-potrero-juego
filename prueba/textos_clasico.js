'use strict'
// Cómo habla Potrero Clásico: corto y deportivo. Todo aviso, cartel del partido y nombre de mejora pasa por acá antes de verse.
// Solo cambia lo que se lee. Con la dirección Original cada función devuelve lo mismo que recibió.
const TextosCla=(()=>{
const claro=()=>typeof mapaClasico==='function'&&mapaClasico()
const mil=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')
// ---- Avisos de una línea. El primero que coincide manda; los del final valen para todos.
const AVISOS=[
 [/^Logro: .* · \+(\d+) fichas$/,(_,n)=>'Logro cumplido · +'+mil(n)+' billetes'],
 [/^Se reconoce lo que ya jugaste: \+(\d+) de reputación\.$/,'+$1 de fama'],
 [/^Tu partido quedó guardado\..*/,'Partido guardado'],
 [/^Partido abandonado: quedó anotada la derrota\.(?: Cobraste el premio final de un patrocinador: (\d+) monedas\.)?$/,(_,n)=>'Partido abandonado'+(n?' · +'+mil(n)+' monedas del patrocinador':'')],
 [/^Este partido se siguió en otra pestaña\..*/,'El partido sigue en otra pestaña'],
 [/^Ese partido era de otro club.*/,'Ese partido no suma en este club'],
 [/^Tu club cambió en otra pestaña\..*/,'Tu club cambió en otra pestaña. Repetí el último cambio'],
 [/^Tu club se actualizó con lo que hiciste.*/,'Club actualizado'],
 [/^El último guardado estaba dañado\..*|^El guardado principal estaba dañado\..*/,'Club recuperado del respaldo'],
 [/^No se pudo leer tu último guardado\..*/,'Club recuperado de una versión anterior'],
 [/^No se pudo leer tu club y no había.*/,'No se pudo abrir tu club. No se borró nada'],
 [/^No se pudo guardar\..*/,'No se pudo guardar. El cambio se pierde al salir'],
 [/^No se pudo abrir la ciudad\..*/,'No se pudo abrir la ciudad. Seguís en Original'],
 [/^Tenés un partido sin terminar\..*/,'Primero terminá el partido pendiente'],
 [/^Los mejores de cada puesto, a la cancha$/,'Equipo listo'],
 [/^¡Es tuyo! Ya lo tenés puesto$/,'Comprado y puesto'],
 [/^¡Listo! (?=.)(.*)$/,(_,t)=>/ /.test(t)&&/club ya está/.test(t)?'Cambios guardados':'Mejora lista: '+nombre(t)],
 [/^Ya dio todo lo que podía$|^Llegó al tope de este gimnasio$/,'Llegó a su máximo']]
function aviso(t){
 if(!t||!claro())return t
 for(const [r,x] of AVISOS)if(r.test(t)){t=t.replace(r,x);break}
 return t.replace(/\bfichas\b/g,'billetes').replace(/\bficha\b/g,'billete').replace(/ de reputación\b/g,' de fama').replace(/\breputación\b/g,'fama')
}
// ---- Carteles durante el partido: [título, renglón]. Sin renglón queda el que vino, salvo que sea de relleno.
const CARTEL={'¡Gooool!':['¡Gol!'],'¡Sobre la hora!':['¡Gol sobre la hora!'],'¡Empate agónico!':['Empate sobre la hora'],'¡Lo diste vuelta!':['¡Remontada!'],'¡Empate épico!':['Empate'],'Se escapa en el final':['Gol rival'],'¡Triplete!':['Triplete'],'¡Atajada enorme!':['¡Atajada!'],'¡Del palo a la red!':['¡Gol de rebote!'],'¡Golazo de equipo!':['¡Gol de equipo!'],'¡De primera!':['¡Gol de primera!'],'¡Doble atajada!':['¡Doble atajada!'],'Sigue el partido':['Continúa el partido'],'¡Atajó!':['Atajado']}
const RELLENO=['Lo ganás en el final','No está muerto quien pelea','Estabas dos abajo','Remontaste dos goles','Queda poco: con todo','Te mantuvo con vida','El rebote fue tuyo','Y otra más']
const SUB={'Atacás hacia arriba ↑':'Atacás ↑','Ahora atacás hacia abajo ↓':'Atacás ↓','Mantené ← o → y tocá un botón para volar':'← o → y un botón para volar','Apuntá con ← → · mantené y soltá Remate':'← → para apuntar · soltá Remate','Atacás hacia la derecha →':'Atacás →','Ahora atacás hacia la izquierda ←':'← Atacás','Mantené ↑ o ↓ y tocá un botón para volar':'↑ o ↓ y un botón para volar','Apuntá con ↑ ↓ · mantené y soltá Remate':'↑ ↓ para apuntar · soltá Remate'}
const cartel=(t,s)=>claro()?[CARTEL[t]?.[0]||t,RELLENO.includes(s)?'':SUB[s]||s.replace(/ · Asistencia de .*/,'').replace(/ pases y adentro$/,' pases')]:[t,s]
// Un momento del partido en la planilla: el mismo nombre que su cartel, sin signos.
const momento=t=>(claro()?CARTEL['¡'+t+'!']?.[0]||CARTEL[t]?.[0]||t:t).replace(/[¡!]/g,'')
// ---- Nombres de las mejoras y de los conceptos que se cobran.
const NOMBRES={'Pasto a parches':'Césped básico','Alambrado':'Sin tribuna','Terraplén':'Sin tribuna','Pared de atrás':'Sin tribuna','Vereda':'Sin platea','Se juega de día':'Sin luces','Atrás del árbol':'Sin vestuario','Agujero en el alambre':'Sin accesos','El barrio banca igual':'Derrota','Tu parte de la entrada':'Entradas','Consuelo de la copa':'Copa','Conos prestados':'Gimnasio inicial','Barras en la plaza':'Gimnasio básico','Hielo y agua':'Atención básica','Camilla prestada':'Camilla',
 'Se armó el picado':'Primer partido','El primero no se olvida':'Primer gol','Manos a la obra':'Primera mejora','Ya te conocen':'Primeros pasos','Goleada larga':'Goleador','La primera vuelta':'Primera copa','Olor a cemento':'En obra','Candado':'Arco en cero','Medio siglo':'Experiencia','Todos juegan':'Juego en equipo','Cien gritos':'Cien goles','Llegó la figura':'Figura','Falta lugar en la vitrina':'Cinco copas','Esto ya es un club':'Club en marcha','Cien veces potrero':'Cien partidos','Se ve desde la autopista':'Gran obra','Gran estadio, mismo barrio':'Estadio completo'}
const HACE={'Pica casi la mitad de torcida y rueda más.':'La pelota rueda y pica mejor.','Rueda derecha y casi no se tuerce al picar.':'La pelota rueda derecho.','Los vecinos miran parados.':'Sin lugares.','Tres amigos y un redoblante.':'Sin lugares.','Cada uno trae su silla.':'Sin lugares.','5.000 lugares, llueva o no.':'5.000 lugares.','2 de cada 10 se cuelan sin pagar.':'Pagan 8 de cada 10.'}
const nombre=t=>claro()?NOMBRES[t]||t:t,hace=t=>claro()?HACE[t]||t:t
// La oferta de una obra, como la da economy.js, con sus textos cortos.
const oferta=o=>claro()&&o?{...o,name:nombre(o.name),next:o.next&&nombre(o.next),now:hace(o.now),then:hace(o.then)}:o
// ---- Lo que arman las pantallas comunes de la oficina: al terminar de dibujar se cambian los textos largos que queden. Solo textos enteros.
const LARGOS={'El kiosco':'Tienda','La vitrina':'Logros','Te espera':'Sin ganar','En la pizarra':'Disponibles','El fisio':'Fisioterapia','Hielo y agua.':'Atención básica.','Camilla prestada.':'Camilla.','Arrastralo a la cancha':'Arrastrá para cambiar','Figura en el barrio':'Figura disponible','Se dice en la vereda':'Próxima figura','Preguntan por los tuyos':'Ofertas','Te los llevaste a todos. En unos partidos hay gente nueva.':'Sin jugadores. Vuelven en unos partidos.','Juegan todos. Sumá gente en Fichajes.':'Sin suplentes',
 'Figuras: hoy no anda ninguna por el barrio. Tu reputación es':'Sin figuras hoy · Fama','y ellas la miran.':'','. Las figuras la miran.':'','Se acercan hinchas, crece el nombre del club y la tribuna perdona.':'Suma hinchas y fama.','Los tres con más margen ganan +1 de tiro y +1 de pase. Si ya están al tope, ganan potencial.':'Tres jugadores ganan +1 de tiro y de pase.','Se suma un pibe de 17 años con mucho futuro.':'Suma un juvenil de 17 años.','Se ganan con logros y solo cambian cómo se ve.':'Se ganan con logros. Solo cambian el aspecto.'}
function limpiar(raiz){
 if(!claro()||!raiz?.querySelectorAll||typeof document.createTreeWalker!=='function')return
 const pasar=t=>{const q=t.trim(),x=LARGOS[q]??NOMBRES[q];return x!==undefined?t.replace(q,()=>x):t.replace(/\b(Queda|Falta) (Barras en la plaza|Camilla prestada)\b/,(_,a,b)=>a+' '+NOMBRES[b]).replace(/\bFichas de prueba\b/,'Billetes de prueba').replace(/\b(\d) fichas\b/g,'$1 billetes').replace(/ de reputación\b/g,' de fama')}
 const w=document.createTreeWalker(raiz,4);for(let n;n=w.nextNode();){const t=pasar(n.data);if(t!==n.data)n.data=t}
 raiz.querySelectorAll('[aria-label]').forEach(e=>{const a=e.getAttribute('aria-label'),t=pasar(a);if(t!==a)e.setAttribute('aria-label',t)})
}
// ---- Explicación de un ajuste: aparece al tocarlo.
const AYUDA={'La ciudad deportiva ilustrada. Mismo club, mismas monedas y mismo progreso. Los partidos siguen igual por ahora.':'Mismo club y mismo progreso.','El barrio de siempre.':'Mismo club y mismo progreso.','Las herramientas para comparar dibujos no aparecen en el mapa.':'Oculto en el mapa.','Suma el botón de la paleta en Potrero Clásico: cámaras, dibujo, terrenos, estadios, botones y letras. Solo cambia cómo se ve.':'Botón de la paleta en el mapa, para comparar dibujos.','Los del juego de siempre, en la cancha y en las fichas.':'Los del estilo Original.','Los dibujados con más detalle: ahora también juegan.':'Con más detalle.','Los nuevos: los mismos del plantel corren en la cancha.':'Los mismos del plantel.','Mantiene la altura y se acomoda para mostrarte compañeros.':'Altura fija.','Se aleja en campo abierto, se acerca en el área y marca con flechas a los que no se ven.':'Se acerca en el área.','La cámara de la versión 0.4.1.':'La de la versión 0.4.1.','Una quinta parte del largo, como en una cancha de verdad. Solo cambia el dibujo.':'Solo cambia el dibujo.','El nombre aparece un momento cuando cambiás de jugador. Siempre está abajo, en su ficha.':'Aparece al cambiar de jugador.','Sin pagos':''}
const ayuda=t=>claro()?AYUDA[t]??t.replace(/^De arco a arco a fondo: unos (.*) segundos\. .*$/,'De arco a arco: $1 segundos.'):t
return Object.freeze({claro,aviso,cartel,momento,nombre,hace,oferta,limpiar,ayuda})
})()
