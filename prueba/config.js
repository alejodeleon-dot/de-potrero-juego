// Ajustes centrales. Cada multiplicador es independiente y se aplica sobre la velocidad física de 0.3.1.
const VERSION='0.6.0'
const GROW=Object.freeze({x:1.25,y:1.35}) // crecimiento físico del campo respecto de 0.3.1
// Tres ritmos a la vista: CLÁSICO, ARCADE (de fábrica) y TURBO. Los dos con antes:true son los que se podían elegir hasta la 0.5.0:
// quien los tenía puestos los conserva, y solo a esa persona se le muestran. El orden no se cambia: es lo que guarda cada teléfono.
const TEMPOS=Object.freeze([
 {name:'Clásico',jog:1,sprint:1.05,accel:1,slide:1,rise:1,cool:1,pass:1,long:1,turn:1},
 {name:'Lento de antes',antes:true,jog:1.3,sprint:1.4,accel:1.45,slide:1.55,rise:.7,cool:.6,pass:1.25,long:1.3,turn:1.3},
 {name:'Medio de antes',antes:true,jog:1.6,sprint:1.78,accel:1.9,slide:1.95,rise:.55,cool:.45,pass:1.5,long:1.55,turn:1.6},
 {name:'Arcade',jog:1.7,sprint:2.03,accel:2.1,slide:2.05,rise:.52,cool:.42,pass:1.58,long:1.62,turn:1.7},
 {name:'Turbo',jog:1.93,sprint:2.3,accel:2.35,slide:2.2,rise:.48,cool:.38,pass:1.7,long:1.72,turn:1.85}])
let tempoIndex=3
// Largo de la cancha por formato: cuántas veces entra en ella la cancha de base. LARGO_ANTES es el de 0.5.0; con él todo da exactamente lo de antes,
// y así siguen los partidos guardados con aquella medida.
const LARGO_ANTES=Object.freeze({5:1,7:1.25,9:1.5,11:1.5}),LARGO={5:1.5,7:1.75,9:2,11:2.175}
// Las coordenadas no cambian con el largo: cambia cuánto mide el jugador en ellas. talle() achica las medidas pensadas en cuerpos.
// VELOCIDADES, en alturas de jugador por segundo real: es lo que se siente en la pantalla, y vale igual en los cuatro formatos. Antes el sprint iba a 1,4 y el
// remate a 3,5, menos que un pase, porque ninguna crecía con la cancha. El reloj no se toca: el partido dura lo mismo.
// sprint: a fondo con el ritmo de fábrica; trote: qué parte de eso es el trote. pase: cuánto más rápido que en 0.5.0. tiro: suave y a fondo.
const VIVO=Object.freeze({sprint:3.5,crece:.055,pase:1.7,tiro:[10,16],BRIO:2.4})
// aireado(): de 0 en la cancha de antes a 1 en una 45 % más larga. Gradúa cuánto se abren, cuánto pican y cuánto se cambia de frente.
const aireado=()=>Math.min(1.3,(largueza()-1)/.45)
const largueza=()=>Math.max(1,pitch/LARGO_ANTES[format]),talle=()=>1/largueza()
// zancada(): por cuánto se multiplican las velocidades de TEMPOS, siempre cerca de 1, para que dibujo, sonido y umbrales sigan leyendo los mismos números.
// marcha(): lo mismo contra la cancha de 0.5.0, para lo que se mide en unidades de cancha (barrida, arqueros). BRIO ya está en flow().
// En las canchas más largas se corre apenas más rápido, así cruzarlas no se hace eterno.
const zancadaDe=(n,largo)=>(VIVO.sprint+VIVO.crece*(largo*11.85-17.8))/1.4123/VIVO.BRIO
let ritmoT=-1,ritmoP=0,ritmoF=0,ritmoDe=TEMPOS[3],zancadaYa=1
const zancada=()=>(tempo(),zancadaYa),marcha=()=>zancada()*VIVO.BRIO,toque=()=>VIVO.pase
function tempo(){
 if(ritmoT===tempoIndex&&ritmoP===pitch&&ritmoF===format)return ritmoDe
 ritmoT=tempoIndex;ritmoP=pitch;ritmoF=format;const T=TEMPOS[tempoIndex],k=zancadaYa=zancadaDe(format,pitch),q=VIVO.pase
 return ritmoDe={...T,jog:T.jog*k,sprint:T.sprint*k,accel:T.accel*k,pass:T.pass*q,long:T.long*q}
}
// Tiempos en segundos reales. En 0.3.1 se dividían por la escala del mundo y todo duraba 3,2 veces más.
const TIMES=Object.freeze({glide:.96,rise:.38,cool:3.9,kick:.36,regain:.22})
// La versión de prueba se publica en /prueba/ y comparte navegador con la versión oficial: guarda todo con otro nombre y nunca escribe lo ajeno.
const PRUEBA=typeof location!=='undefined'&&/\/prueba\//.test(location.pathname||''),RAIZ=PRUEBA?'prueba.potrero.':'potrero.'
const settingsKey=RAIZ+'ajustes.1'
// Club de muestra (novedades.js). Mientras está abierto, todo lo que el juego lee y escribe va a esta caja en memoria: el teléfono ni se lee ni se toca.
let CAJA=null
// Opciones a prueba en 0.5.0. arco y circulo: 0 es la medida de 0.4.1; las otras, en alturas de jugador.
const ARCOS=[{name:'El de antes',n:0},{name:'3 jugadores',n:3},{name:'4 jugadores',n:4},
 // El dueño eligió probar 4. En 5 contra 5 la cancha es corta y con ese arco salían más de 5 goles por partido: ahí va uno más chico. Las otras opciones siguen disponibles y valen para todos los formatos.
 {name:'Según el formato',get n(){return ARCO_FORMATO[format]||4}}]
const ARCO_FORMATO={5:2.5,7:4,9:4.4,11:5}
const CIRCULOS=[{name:'El de antes',n:0},{name:'5 jugadores',n:5},{name:'10 jugadores',n:10},{name:'En proporción',n:0,largo:.2}] // largo: diámetro como parte del largo de la cancha
// Qué futbolistas se ven: 'original' (los del juego, con prefs.style), 'ilustrado' o 'nuevo' (Clásico). Vacío: nuevo en Potrero Clásico, original en la otra dirección.
const GENTE=['original','ilustrado','nuevo'],gente=()=>prefs.gente||(prefs.arte==='clasico'?'nuevo':'original')
const prefs={gente:'',v:5,tempo:3,cam:3,arco:3,circulo:3,circuloVisto:1,style:'clasico',arte:PRUEBA?'clasico':'original',claCam:'35',claRen:'c',claBot:'c',claLet:'alfa',claLab:false,names:false,edge:false,correrBoton:1,letra3:1,venue:'potrero',quality:0,fps:0,mute:false,volFx:.7,volCrowd:.7,volUi:.35}
// Sin argumento lee lo guardado en este teléfono. Con uno, toma los ajustes de una partida importada: la misma revisión para los dos.
function loadPrefs(traidos){
 let guardadaV=null
 try{
  const d=traidos||JSON.parse(localStorage.getItem(settingsKey))||{};guardadaV=d.camV
  // Los ajustes de versiones anteriores conservan ayudas; ritmo y cámara arrancan en lo que hay que probar.
  if(d.v===5){
   if(TEMPOS[d.tempo])prefs.tempo=d.tempo
   if([0,1,2,3,4].includes(d.cam))prefs.cam=d.cam
   if(ARCOS[d.arco])prefs.arco=d.arco
   // Hasta la 0.5.0 el de 10 jugadores venía puesto: si no hay marca de que se eligió, pasa al nuevo.
   if(CIRCULOS[d.circulo]&&(d.circuloVisto||d.circulo!==2))prefs.circulo=d.circulo
  }
  if(typeof d.names==='boolean')prefs.names=d.names
  // Correr es del botón. Hasta la 0.5.0 la palanca al borde corría sola y vaciaba la energía sin que nadie lo eligiera: a quien no lo volvió a prender
  // después del cambio (correrBoton) se le apaga una sola vez. En Ajustes se prende de nuevo y queda.
  if(typeof d.edge==='boolean'&&d.correrBoton)prefs.edge=d.edge
  if(typeof d.mute==='boolean')prefs.mute=d.mute
  for(const k of ['volFx','volCrowd','volUi'])if(Number.isFinite(d[k]))prefs[k]=Math.max(0,Math.min(1,d[k]))
  const uno=(k,L)=>{if(L.includes(d[k]))prefs[k]=d[k]}
  uno('quality',[0,1,2,3]);uno('fps',[0,30,60]);if(d.venue==='estadio')d.venue='ciudad';uno('venue',['propio','potrero','barrio','ciudad','nacional']);uno('arte',['original','clasico']);uno('gente',GENTE);uno('claCam',['antes','25','35','45']);uno('claRen',['a','b','c']);uno('claBot',['a','b','c']);if(d.claLet==='bitter'&&!d.letra3)delete d.claLet;uno('claLet',['bitter','alfa','bowlby','bree','lilita','roboto','luckiest']);uno('claLab',[false,true]);uno('style',['clasico','equilibrada','simpatica','atletica','atletica2','flash2000'])
 }catch{}
 prefs.camV=CamaraV.normalizar(guardadaV)
 // Solo en el enlace de prueba, a pedido del dueño: la primera vez arranca con la cámara desde atrás del arco. Lo que elija después se respeta.
 if(PRUEBA&&!traidos){let visto=1;try{visto=(JSON.parse(localStorage.getItem(settingsKey))||{}).camPrueba}catch{}if(!visto)prefs.camV.id='equilibrada';prefs.camPrueba=1}
 tempoIndex=prefs.tempo
}
function savePrefs(){if(CAJA)return;try{localStorage.setItem(settingsKey,JSON.stringify(prefs))}catch{}}
function setTempo(i){if(!TEMPOS[i])return;tempoIndex=prefs.tempo=i;savePrefs()}
function setPref(k,i){prefs[k]=i;savePrefs();if(k==='arte')emit('arte')}
// Avisos entre módulos: el juego emite; sonido, dibujo e interfaz escuchan. Un oyente que falla no detiene el partido.
const bus={}
const on=(type,fn)=>{(bus[type]??=[]).push(fn)}
const emit=(type,data={})=>{for(const fn of bus[type]||[])try{fn(data)}catch(e){console.error(type,e)}}
