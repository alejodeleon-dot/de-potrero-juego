// Arranque: conecta controles, prepara la primera escena y corre el bucle de paso fijo.
for(let i=0;i<3;i++){$('#view'+i).onclick=()=>selectShot(i);$('#s'+i).onclick=()=>{applySize(preferredSize=i);pressTools()}}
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
$('#reset').onclick=()=>{closeSheet();if(lab)drill();else if(game?.quick)begin(true);else reset()}
function touchMode(){document.body.classList.toggle('touch',true)}
if(self.matchMedia?.('(pointer:coarse)').matches)touchMode()
addEventListener('touchstart',touchMode,{once:true,passive:true})
setTimeout(()=>$('#keys').classList.toggle('gone',true),30000)
bindActions();bindSheet()
let last=performance.now(),acc=0
function frame(now){
 const elapsed=Math.max(.001,(now-last)/1000),dt=Math.min(.25,elapsed)
 lens.fps=mix(lens.fps,1/elapsed,1-Math.exp(-dt*2));acc+=dt;last=now
 while(acc>=1/120){tick(1/120);acc-=1/120}
 if(!menuOpen)draw(dt)
 requestAnimationFrame(frame)
}
loadPrefs();lens.index=prefs.cam
town();center();tally();start()
requestAnimationFrame(frame)
