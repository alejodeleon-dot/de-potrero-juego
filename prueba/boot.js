// Arranque: conecta controles, prepara la primera escena y corre el bucle de paso fijo.
for(let i=0;i<5;i++)$('#view'+i).onclick=()=>selectShot(i)
for(let i=0;i<3;i++){$('#s'+i).onclick=()=>{applySize(preferredSize=i);pressTools()}}
$('#zoom').onclick=()=>{full=!full;zoomText()}
$('#debug').onclick=()=>{lens.debug=!lens.debug;pressTools()}
$('#tactics').onclick=()=>{showTactics=!showTactics;pressTools()}
$('#log').onclick=()=>{$('#trace').hidden=!$('#trace').hidden}
$('#mode').onchange=()=>{
 lab=false;game=null;$('#repeat').hidden=true;let index=$('#mode').selectedIndex
 format=({10:5,11:9,5:7,9:7})[index]||11;pitch=[0,5,6,9,10,11].includes(index)?defaultPitch(format):1;observe=index===6||index===9;seven=index===5||index===9;squad=index===0||seven||observe||index>=10;level=squad?0:index===7?4:index===8?5:index-1;full=observe
 document.body.classList.toggle('watch',observe);document.body.classList.toggle('lab',!squad);closeSheet();zoomText();$('#mode').blur();reset()
}
$('#repeat').onclick=drill
$('#reset').onclick=()=>{closeSheet();if(lab)drill();else if(game?.demo)PruebaCam.repetir();else if(game?.quick)begin(true);else reset()}
function touchMode(){document.body.classList.toggle('touch',true)}
if(self.matchMedia?.('(pointer:coarse)').matches)touchMode()
addEventListener('touchstart',touchMode,{once:true,passive:true})
setTimeout(()=>$('#keys').classList.toggle('gone',true),30000)
bindActions();bindSheet()
let last=performance.now(),acc=0
// ---- Ritmo y calidad ----
// prefs.fps: 0 automático, 30 estable o 60. prefs.quality: 0 automática, 1 alta, 2 media, 3 baja.
// Mide de a 90 cuadros reales. Si no llega, primero baja nitidez y adornos; si ni así, dibuja a 30 parejos.
// Solo cambia cuándo y cómo se dibuja: la simulación consume siempre los mismos pasos de 1/120 s.
const ritmo={treinta:false,dibujo:0,n:0,tarde:0,costo:0,malas:0,buenas:0,subidas:0}
const estable30=()=>prefs.fps===30||!prefs.fps&&ritmo.treinta
function medirRitmo(intervalo,costo){
 const R=ritmo;if(intervalo>.25)return // volver de otra aplicación no cuenta
 R.n++;R.costo+=costo;if(intervalo>(R.treinta||prefs.fps===30?.045:.022))R.tarde++
 if(R.n<90)return
 const tarde=R.tarde/R.n,trabajo=R.costo/R.n;R.n=R.tarde=R.costo=0
 // Si el teléfono se frena solo (modo de ahorro) y el juego casi no trabaja, bajar la calidad no arregla nada.
 const nuestro=trabajo>.007
 if(tarde>.2&&(nuestro||tarde<.9)){R.malas++;R.buenas=0}else{R.malas=0;R.buenas=tarde<.03&&trabajo<.008?R.buenas+1:0}
 if(R.malas>=2){R.malas=0;if(!prefs.quality&&calidad.nivel<2)calidad.nivel++;else if(!prefs.fps&&!R.treinta)R.treinta=true}
 // Sube un escalón después de medio minuto holgado, y una sola vez: si vuelve a caer, se queda abajo.
 if(R.buenas>=20&&!R.subidas&&!prefs.quality&&calidad.nivel){R.buenas=0;R.subidas++;calidad.nivel--}
}
function frame(now){
 const elapsed=Math.max(.001,(now-last)/1000),dt=Math.min(.25,elapsed),inicio=performance.now()
 if(prefs.quality)calidad.nivel=clamp(prefs.quality-1,0,2)
 lens.fps=mix(lens.fps,1/elapsed,1-Math.exp(-dt*2));acc+=dt;last=now;ritmo.dibujo+=dt
 while(acc>=1/120){if(PruebaCam.paso())tick(1/120);acc-=1/120}
 // En pantallas de 120 también se dibuja a 60: el doble gastaría batería sin que el juego responda mejor.
 checkpointTick()
 if(!paused&&!menuOpen)Momentos.tick(dt)
 if(!menuOpen&&ritmo.dibujo>=(estable30()?.0302:.0145)){const paso=ritmo.dibujo;ritmo.dibujo=0;draw(Math.min(.25,paso));medirRitmo(paso,(performance.now()-inicio)/1000)}
 requestAnimationFrame(frame)
}
loadPrefs();lens.index=prefs.cam;setVenue(prefs.venue)
center();tally();start()
requestAnimationFrame(frame)
// Enlace directo al laboratorio de futbolistas: termina en #futbolistas.
if(typeof location!=='undefined'&&location.hash==='#futbolistas'&&typeof LabFut!=='undefined')laboratorioFutbolistas()
// Enlace directo a las novedades, con un club de muestra que no toca el tuyo: termina en #novedades.
if(typeof location!=='undefined'&&location.hash==='#novedades'&&typeof Novedades!=='undefined')Novedades.abrir()
// Enlace directo a la prueba de cámaras: termina en #camaras. Vale al abrir y también si se escribe con el juego abierto en un menú.
if(typeof location!=='undefined'){const irCamaras=()=>{if(location.hash==='#camaras'&&menuOpen)PruebaCam.abrir(club?home:start)};irCamaras();addEventListener('hashchange',irCamaras)}
