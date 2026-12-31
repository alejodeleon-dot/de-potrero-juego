// Ajustes centrales. Cada multiplicador es independiente y se aplica sobre la velocidad física de 0.3.1.
const VERSION='0.4.1'
const GROW=Object.freeze({x:1.25,y:1.35}) // crecimiento físico del campo respecto de 0.3.1
const TEMPOS=Object.freeze([
 {name:'Clásica',jog:1,sprint:1,accel:1,slide:1,rise:1,cool:1,pass:1,long:1,turn:1},
 {name:'Arcade',jog:1.3,sprint:1.4,accel:1.45,slide:1.55,rise:.7,cool:.6,pass:1.25,long:1.3,turn:1.3},
 {name:'Turbo',jog:1.6,sprint:1.78,accel:1.9,slide:1.95,rise:.55,cool:.45,pass:1.5,long:1.55,turn:1.6}])
let tempoIndex=1
const tempo=()=>TEMPOS[tempoIndex]
// Tiempos en segundos reales. En 0.3.1 se dividían por la escala del mundo y todo duraba 3,2 veces más.
const TIMES=Object.freeze({glide:.96,rise:.38,cool:3.2,kick:.36,regain:.22})
const settingsKey='potrero.ajustes.1'
const prefs={tempo:1,cam:1,names:false,edge:true}
function loadPrefs(){
 try{
  const d=JSON.parse(localStorage.getItem(settingsKey))||{}
  if(TEMPOS[d.tempo])prefs.tempo=d.tempo
  if([0,1,2].includes(d.cam))prefs.cam=d.cam
  if(typeof d.names==='boolean')prefs.names=d.names
  if(typeof d.edge==='boolean')prefs.edge=d.edge
 }catch{}
 tempoIndex=prefs.tempo
}
function savePrefs(){try{localStorage.setItem(settingsKey,JSON.stringify(prefs))}catch{}}
function setTempo(i){if(!TEMPOS[i])return;tempoIndex=prefs.tempo=i;savePrefs()}
