// Ajustes centrales. Cada multiplicador es independiente y se aplica sobre la velocidad física de 0.3.1.
const VERSION='0.5.0'
const GROW=Object.freeze({x:1.25,y:1.35}) // crecimiento físico del campo respecto de 0.3.1
const TEMPOS=Object.freeze([
 {name:'Clásica',jog:1,sprint:1,accel:1,slide:1,rise:1,cool:1,pass:1,long:1,turn:1},
 {name:'Arcade',jog:1.3,sprint:1.4,accel:1.45,slide:1.55,rise:.7,cool:.6,pass:1.25,long:1.3,turn:1.3},
 {name:'Turbo',jog:1.6,sprint:1.78,accel:1.9,slide:1.95,rise:.55,cool:.45,pass:1.5,long:1.55,turn:1.6},
 {name:'Veloz',jog:1.7,sprint:2.03,accel:2.1,slide:2.05,rise:.52,cool:.42,pass:1.58,long:1.62,turn:1.7},
 {name:'Relámpago',jog:1.85,sprint:2.3,accel:2.35,slide:2.2,rise:.48,cool:.38,pass:1.7,long:1.72,turn:1.85}])
let tempoIndex=3
const tempo=()=>TEMPOS[tempoIndex]
// Tiempos en segundos reales. En 0.3.1 se dividían por la escala del mundo y todo duraba 3,2 veces más.
const TIMES=Object.freeze({glide:.96,rise:.38,cool:3.2,kick:.36,regain:.22})
// La versión de prueba se publica en /prueba/ y comparte navegador con la versión oficial: guarda todo con otro nombre y nunca escribe lo ajeno.
const PRUEBA=typeof location!=='undefined'&&/\/prueba\//.test(location.pathname||''),RAIZ=PRUEBA?'prueba.potrero.':'potrero.'
const settingsKey=RAIZ+'ajustes.1'
// Opciones a prueba en 0.5.0. arco y circulo: 0 es la medida de 0.4.1; las otras, en alturas de jugador.
const ARCOS=[{name:'El de antes',n:0},{name:'3 jugadores',n:3},{name:'4 jugadores',n:4},
 // El dueño eligió probar 4. En 5 contra 5 la cancha es corta y con ese arco salían más de 5 goles por partido: ahí va uno más chico. Las otras opciones siguen disponibles y valen para todos los formatos.
 {name:'Según el formato',get n(){return ARCO_FORMATO[format]||4}}]
const ARCO_FORMATO={5:2.5,7:4,9:4.4,11:5}
const CIRCULOS=[{name:'El de antes',n:0},{name:'5 jugadores',n:5},{name:'10 jugadores',n:10}]
const prefs={v:5,tempo:3,cam:3,arco:3,circulo:2,style:'clasico',names:false,edge:true,venue:'potrero',quality:0,fps:0,mute:false,volFx:.7,volCrowd:.7,volUi:.35}
function loadPrefs(){
 try{
  const d=JSON.parse(localStorage.getItem(settingsKey))||{}
  // Los ajustes de versiones anteriores conservan ayudas; ritmo y cámara arrancan en lo que hay que probar.
  if(d.v===5){
   if(TEMPOS[d.tempo])prefs.tempo=d.tempo
   if([0,1,2,3,4].includes(d.cam))prefs.cam=d.cam
   if(ARCOS[d.arco])prefs.arco=d.arco
   if(CIRCULOS[d.circulo])prefs.circulo=d.circulo
  }
  if(typeof d.names==='boolean')prefs.names=d.names
  if(typeof d.edge==='boolean')prefs.edge=d.edge
  if(typeof d.mute==='boolean')prefs.mute=d.mute
  for(const k of ['volFx','volCrowd','volUi'])if(Number.isFinite(d[k]))prefs[k]=Math.max(0,Math.min(1,d[k]))
  const uno=(k,L)=>{if(L.includes(d[k]))prefs[k]=d[k]}
  uno('quality',[0,1,2,3]);uno('fps',[0,30,60]);if(d.venue==='estadio')d.venue='ciudad';uno('venue',['propio','potrero','barrio','ciudad','nacional']);uno('style',['clasico','equilibrada','simpatica','atletica'])
 }catch{}
 tempoIndex=prefs.tempo
}
function savePrefs(){try{localStorage.setItem(settingsKey,JSON.stringify(prefs))}catch{}}
function setTempo(i){if(!TEMPOS[i])return;tempoIndex=prefs.tempo=i;savePrefs()}
function setPref(k,i){prefs[k]=i;savePrefs()}
// Avisos entre módulos: el juego emite; sonido, dibujo e interfaz escuchan. Un oyente que falla no detiene el partido.
const bus={}
const on=(type,fn)=>{(bus[type]??=[]).push(fn)}
const emit=(type,data={})=>{for(const fn of bus[type]||[])try{fn(data)}catch(e){console.error(type,e)}}
