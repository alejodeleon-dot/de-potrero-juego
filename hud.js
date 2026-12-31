// Interfaz del partido: cuadro principal, tarjetas, minimapa, menús de pausa y planillas de descanso.
const cache={}
function put(id,text){if(cache[id]!==text){cache[id]=text;$('#'+id).textContent=text}}
const homeKit=()=>game?.kit||ocean,homeAbbr=()=>game?.abbr||'LOC'
let bannerTimer=0
function announce(title,sub=''){
 const el=$('#banner');el.firstElementChild.textContent=title;el.lastElementChild.textContent=sub
 el.classList.toggle('show',true);clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>el.classList.toggle('show',false),1500)
}
let sheetMode=''
const sheetOpen=()=>sheetMode!==''
function openSheet(mode,html,tools=false){
 sheetMode=mode;$('#sheetBody').innerHTML=html;$('#tools').hidden=!tools;$('#sheet').hidden=false;$('#sheet').scrollTop=0
 if(tools)pressTools()
}
function closeSheet(){sheetMode='';$('#sheet').hidden=true}
function sheetDefault(){if(sheetMode==='pausa')pause();else if(sheetMode){closeSheet();advancePhase()}}
function pause(){
 if(menuOpen||ended||sheetMode&&sheetMode!=='pausa')return
 paused=!paused;clear('pausa')
 if(paused)openSheet('pausa','<h2>Pausa</h2><p>'+(match?PERIODS[match.period]?.name||'Previa':'Práctica')+' · '+homeAbbr()+' '+goals+' – '+away+' '+(level?'CPU':'SUR')+'</p><button class="go" data-sheet="seguir">Seguir jugando</button><div class="pair"><button data-sheet="neutral">Restablecer controles</button><button data-sheet="planilla">Ver planilla</button></div>',true)
 else{closeSheet();last=performance.now();acc=0}
}
function interrupt(){if(!paused&&!menuOpen&&!ended&&!sheetOpen())pause()}
function pressTools(){
 const on=(q,v)=>$(q).setAttribute('aria-pressed',String(v))
 for(let i=0;i<3;i++){on('#view'+i,i===lens.index);on('#s'+i,i===scaleMode);on('#tempos button:nth-child('+(i+1)+')',i===tempoIndex)}
 on('#names',prefs.names);on('#edge',prefs.edge);on('#zoom',full);on('#debug',lens.debug);on('#tactics',showTactics)
 const free=!match||!!game?.quick;$('#mode').hidden=$('#reset').hidden=!free
}
// Resumen compacto y serializable: sirve para el descanso, el final y el último resultado guardado.
function totals(m){const pick=(t,pos)=>({shots:t.shots,target:t.target,passes:t.passes,good:t.good,rec:t.rec,saves:t.saves,pos}),pos=possession(m);return {home:pick(m.home,pos),visitor:pick(m.visitor,100-pos)}}
// El nombre completo siempre entra: achica la letra hasta 10 px antes de cortar.
function fitName(id,name){
 const el=$('#'+id),sign=name+el.clientWidth;if(cache[id]===sign)return
 el.textContent=name;el.style.fontSize=''
 for(let s=15;s>=10&&el.scrollWidth>el.clientWidth;s-=.5)el.style.fontSize=s+'px'
 cache[id]=name+el.clientWidth
}
const goalList=m=>m.events.filter(e=>e.type==='goal').map(e=>({min:e.min,red:e.red,own:!!e.own,name:safeName(e.name),assist:safeName(e.assistName)}))
function sheetHtml({home:h,visitor:v},goalsOf=[]){
 const row=(a,t,z)=>'<b>'+a+'</b><span>'+t+'</span><b>'+z+'</b>'
 const list=goalsOf.map(e=>'<li class="'+(e.red?'away':'')+'">'+(+e.min)+'′ '+safeName(e.name)+(e.own?' (en contra)':'')+(e.assist?' · asistió '+safeName(e.assist):'')+'</li>').join('')
 return '<div class="versus">'+row(h.pos+' %','Posesión',v.pos+' %')+row(h.shots+' ('+h.target+')','Remates (al arco)',v.shots+' ('+v.target+')')+row(h.good+'/'+h.passes,'Pases',v.good+'/'+v.passes)+row(h.rec,'Recuperaciones',v.rec)+row(h.saves,'Atajadas',v.saves)+'</div>'+(list?'<ul class="goals">'+list+'</ul>':'<p>Sin goles.</p>')
}
const sheetStats=(m=match)=>sheetHtml(totals(m),goalList(m))
const safeName=s=>String(s??'').replace(/[&<>"']/g,'').slice(0,32)
const scoreLine=()=>safeName(homeAbbr())+' <em>'+goals+' – '+away+'</em> SUR'
function showBreak(phase){
 const T={entretiempo:['Entretiempo','Cambian de lado. En el segundo tiempo atacás hacia la izquierda.','Jugar el segundo tiempo'],
  finalreg:['Final de los 90′','Empate en una eliminatoria: se juegan dos suplementarios de 15′.','Ir al alargue'],
  descanso:['Descanso del alargue','Cambian de lado otra vez.','Jugar los últimos 15′'],
  penprevia:['Penales','Cinco por lado y, si siguen iguales, muerte súbita. Pateás y también atajás.','Ir a los penales']}[phase]
 openSheet(phase,'<h2>'+T[0]+'</h2><h2>'+scoreLine()+'</h2><p>'+T[1]+'</p><button class="go" data-sheet="avanzar">'+T[2]+'</button>'+sheetStats())
}
function bindSheet(){
 $('#pause').onclick=pause
 $('#sheet').onclick=e=>{
  const el=e.target.closest?.('button');if(!el)return
  const a=el.dataset.sheet
  if(el.dataset.tempo){setTempo(+el.dataset.tempo);pressTools();return}
  if(a==='seguir')pause()
  else if(a==='avanzar'){closeSheet();last=performance.now();acc=0;advancePhase()}
  else if(a==='neutral'){clear('botón de pausa');el.textContent='Controles en neutral ✓'}
  else if(a==='planilla'&&match){el.closest('.pair').insertAdjacentHTML('afterend',sheetStats());el.disabled=true}
 }
 $('#names').onclick=()=>{prefs.names=!prefs.names;savePrefs();pressTools()}
 $('#edge').onclick=()=>{prefs.edge=!prefs.edge;savePrefs();pressTools()}
}
// Rival relevante: quien lleva la pelota o el más cercano, con memoria para no parpadear.
let rivalShown=-1,rivalAt=-9
function relevantRival(){
 if(match?.phase==='penales'&&match.pens)return match.pens.red?match.pens.kicker:-1
 const carrier=enemy&&owner>=0?owner:botPass?.to
 if(carrier!==undefined&&carrier>=0){rivalShown=carrier;rivalAt=clock;return carrier}
 if(rivalShown<0||rivalShown>=units.length||clock-rivalAt>.8||clock<rivalAt){const n=nearest(true);if(rivalShown<0||rivalShown>=units.length||distance(units[n],b)+30<distance(units[rivalShown],b)){rivalShown=n;rivalAt=clock}}
 return rivalShown
}
function portrait(id,u,kit,opts){
 const sign=(u.pid||u.name)+kit.join()+(opts.cap?1:0);if(cache[id]===sign)return;cache[id]=sign
 const el=$('#'+id),g=el.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,112,112);g.translate(56,217);g.scale(1.95,1.95)
 avatar(g,{id:u.look,number:u.number,kit,ang:opts.ang,still:true,...opts})
}
function stamina(id,v){
 const w=Math.round(v*50)*2+'%';if(cache[id]===w)return;cache[id]=w
 const el=$('#'+id);el.style.width=w;el.className=v<.18?'out':v<.4?'low':''
 if(id==='staB')el.style.marginLeft=100-parseInt(w)+'%'
}
function hud(){
 if(level||!squad){put('abbrA','VOS');put('abbrB',level?'CPU':'—');put('phase',lab?'Arqueros':level?'A 3':'Práctica');put('time',lab?gloves[1].state:'')}
 else{put('abbrA',observe?'LOC':homeAbbr());put('abbrB','SUR');put('phase',match?phaseText():observe?'IA vs IA':format+' vs '+format);put('time',match&&match.phase!=='penales'?clockText():'')}
 const crest=game?game.crest+game.kit.join():'x'
 if(cache.crest!==crest){cache.crest=crest;$('#crestA').innerHTML=badge(game?.crest??0,homeKit());$('#crestB').innerHTML=badge(2,roses)}
 const show=squad&&!observe&&!lab
 if(cache.bar!==show){cache.bar=show;$('#bar').hidden=!show}
 if(show){
  const meUnit=units[selected],me=match?.phase==='penales'&&match.pens?.red?person(false,-1):person(false,selected)||{name:'Local '+(selected+2),number:selected+2,look:selected+1}
  put('numA',String(me.number));fitName('nameA',me.name);stamina('staA',meUnit?.sta??1)
  portrait('faceA',me,me.position==='ARQ'?keeperKit:homeKit(),{ang:.95,pattern:game?.pattern||0,crest:game?.crest||0,cap:me.number===game?.captain,keeper:me.position==='ARQ'})
  const ri=relevantRival(),foe=person(true,ri)
  put('numB',String(foe.number));fitName('nameB',foe.name);stamina('staB',units[ri]?.sta??1)
  portrait('faceB',foe,ri<0?keeperKit:roses,{ang:Math.PI-.95,pattern:1,crest:2,keeper:ri<0})
  if((cache.mapTick=(cache.mapTick||0)+1)%2===0)minimap()
 }
 const pens=match?.pens,sign=pens?pens.home.join()+'|'+pens.away.join():''
 if(cache.pens!==sign){cache.pens=sign;document.body.classList.toggle('pens',!!pens);$('#shootout').hidden=!pens;if(pens)$('#shootout').innerHTML=[['home',homeAbbr()],['away','SUR']].map(([k,n])=>'<div><b>'+safeName(n)+'</b>'+Array.from({length:Math.max(5,pens[k].length)},(_,i)=>'<i class="'+(i<pens[k].length?pens[k][i]?'ok':'no':'')+'"></i>').join('')+'</div>').join('')}
 const cooling=cool>0;if(cache.cooling!==cooling){cache.cooling=cooling;$('#slide').classList.toggle('wait',cooling)}
}
function minimap(){
 const el=$('#map'),g=el.getContext('2d'),W=300,H=156,s=viewSign()
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.fillStyle='#0b4a3fe8';g.fillRect(0,0,W,H)
 g.strokeStyle='#ffffff8c';g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);g.beginPath();g.moveTo(W/2,6);g.lineTo(W/2,H-6);g.stroke()
 g.beginPath();g.ellipse(W/2,H/2,22,18,0,0,tau);g.stroke();for(const x of [6,W-44])g.strokeRect(x,H*.29,38,H*.42)
 const pin=(x,y,f,r,o='#071f2e')=>{g.beginPath();g.arc(6+(viewX(x)-180)*(W-12)/2400,6+(viewY(y)-210)*(H-12)/1140,r,0,tau);g.fillStyle=f;g.fill();g.lineWidth=2.5;g.strokeStyle=o;g.stroke()}
 const A=homeKit()[0]===roses[0]?'#4ef4ef':'#4ee6e0'
 pin(gloves[0].x,keepers[0],A,6);pin(gloves[1].x,keepers[1],'#ff7862',6)
 units.forEach((u,i)=>{if(i!==selected)pin(u.x,u.y,u.red?'#ff7862':A,7)})
 pin(p.x,p.y,'#ffdc31',10);pin(b.x,b.y,'#fff',5)
}
// ---- Dibujo del partido ----
const ARROW='#ffd52e',CYAN='#54f0ff'
let hint=-1,hintAt=0
function receiverHint(){
 if(!squad||observe||match?.phase==='penales')return -1
 if(flight!==null)return flight
 if(!b.held||enemy||restart||wait)return -1
 if(clock>hintAt||clock<hintAt-1){hintAt=clock+.12;hint=receiverFor(false,aim())}
 return hint
}
function ring(x,y,r,color,w,dash){
 const k=lens.tilt
 c.beginPath();c.ellipse(x,y,r,r*.52/k,0,0,tau);c.strokeStyle='#0b1a26';c.lineWidth=w+5;c.stroke()
 if(dash)c.setLineDash([r*.5,r*.28]);c.beginPath();c.ellipse(x,y,r,r*.52/k,0,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke();if(dash)c.setLineDash([])
}
let pixel=1,cssScale=1,area=''
function draw(dt=1/60){
 const cw=canvas.clientWidth||896,ch=canvas.clientHeight||414,portrait=ch>cw*.95
 const w=portrait?785:Math.round(640*Math.max(1.25,cw/ch)),h=portrait?Math.round(785*ch/cw):640
 cssScale=cw/w;pixel=Math.min(cssScale*Math.min(self.devicePixelRatio||1,2),Math.sqrt(2.1e6/(w*h)))
 if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)}
 if(area!==w+'x'+h){area=w+'x'+h;lens.ready=false}
 const s=viewSign(),pens=match?.phase==='penales'?match.pens:null
 const carrier=botPass?null:enemy?(squad?units[owner]:rival):b.held?p:null
 const speed=carrier?(carrier===p?(step?p.v||0:0):carrier.vel||0):Math.hypot(b.u,b.v)
 const lead=flight!==null?(units[flight].x-b.x)*.2:!carrier?b.u*.03:0
 const dir=flight!==null?Math.sign(units[flight].x-b.x):carrier?(enemy?carrier.hx??-1:step?p.d:0):clamp(b.u/800,-1,1)
 const focus=pens?{x:pens.red?420:2340,y:780}:{x:carrier?carrier.x:b.x,y:carrier?carrier.y:b.y}
 lens.update(dt,w,h,portrait,full,{pad:document.body.classList.contains('touch')?170:0,x:viewX(focus.x),y:viewY(focus.y),lead:pens?0:s*lead,direction:started&&!pens?s*dir:0,speed:pens?0:speed,vy:pens?0:s*clamp(carrier?(carrier.hy??p.dy)*speed*.5:b.v*.4,-600,600)})
 c.setTransform(pixel,0,0,pixel,0,0);rect(0,0,w,h,'#15394a')
 c.save();lens.apply(c);c.drawImage(bg,0,0);c.lineCap='round';nets()
 const actors=[{ref:p,id:squad?selected:9,active:true,x:p.x,y:p.y}]
 if(level)actors.push({ref:rival,id:10+9,red:true,x:rival.x,y:rival.y})
 if(squad)units.forEach((u,i)=>{if(i!==selected)actors.push({ref:u,id:i,red:u.red,x:u.x,y:u.y})})
 gloves.forEach((g,i)=>actors.push({ref:g,x:g.x,y:keepers[i],goal:true,red:!!i,id:100+i}))
 for(const a of actors){a.x=viewX(a.x);a.y=viewY(a.y)}
 actors.sort((a,z)=>a.y-z.y)
 const me=actors.find(a=>a.active),unit=lens.sprite*1.45,since=clock-changedAt,pulse=since>=0&&since<.34?1-since/.34:0
 const target=receiverHint(),mate=target>=0?actors.find(a=>a.id===target&&!a.active):null,goalie=pens?.red?actors.find(a=>a.id===100):null,mine=goalie||me
 if(!observe&&!full){
  if(mate)ring(mate.x,mate.y,22*unit,CYAN,3.2,true)
  ring(mine.x,mine.y,(25+26*pulse)*unit,ARROW,5)
 }
 const by=viewY(b.y),bx=viewX(b.x);let ballDone=false
 for(const a of actors){
  if(!ballDone&&a.y>by+(b.held?9:3)){drawBall(bx,by);ballDone=true}
  if(a.x<lens.left-150||a.x>lens.left+lens.vw+150||a.y<lens.top-60||a.y>lens.top+lens.vh+300)continue
  drawPlayer(a,dt)
 }
 if(!ballDone)drawBall(bx,by)
 if(pens&&!pens.red&&pens.stage==='apuntar')reticle(pens)
 if(wait>0&&lastHome)for(let i=0;i<75;i++){
  const t=1.6-wait,r=lens.left+(i*647)%lens.vw
  rect(r+Math.sin(t*6+i)*19,lens.top+90-t*(240+i%150)+420*t*t,6,10,i%2?white:'#ffce30')
 }
 if(showTactics&&squad)overlay()
 c.restore()
 if(!observe&&!full){
  if(mate)pointer(mate,CYAN,.6,w,h)
  pointer(mine,ARROW,1+.5*pulse,w,h)
  if(charge>=0)power(mine,w)
  if(prefs.names&&squad){const [x,y]=lens.screen(mine.x,mine.y);tagText($('#nameA').textContent,x,Math.min(h-14,y+30*unit*lens.z))}
 }
 if(lens.debug){rect(w/2-190,8,380,34,ink);label(Math.round(lens.fps)+' FPS  /  '+Math.round(lens.vw)+' × '+Math.round(lens.vh)+'  /  '+tempo().name,w/2,31,17)}
 if(restart&&!wait){const text=restart.type+(restart.red?' · Rival':observe?' · Local':' · Pase o Largo');tagText(text,w/2,portrait?100:74,20)}
 hud()
}
function tagText(text,x,y,size=17){
 c.font='800 '+size+'px system-ui';const m=(c.measureText(text)?.width||90)+22;c.fillStyle='#071f2ee6';c.beginPath();c.roundRect(x-m/2,y-size,m,size*1.5,8);c.fill()
 c.fillStyle='#fff';c.textAlign='center';c.fillText(text,x,y+size*.14)
}
// La flecha vive en la pantalla: tamaño mínimo legible y siempre dentro del área visible.
function pointerSpot(a,w,h,size){
 const [x,y]=lens.screen(a.x,a.y),tall=(a.goal?118:134)*lens.actorScale(a.y)*1.45*lens.z
 const ceiling=x<290/cssScale*.8+30?84/cssScale+size:14+size*1.2
 return {x:clamp(x,size+8,w-size-8),y:clamp(y-tall-4,ceiling,h-60)}
}
function pointer(a,color,scale,w,h){
 const size=Math.max(15*scale/cssScale,17*scale),q=pointerSpot(a,w,h,size),bob=color===ARROW?Math.sin(performance.now()/190)*2.5:0
 c.beginPath();c.moveTo(q.x-size,q.y-size*1.15+bob);c.lineTo(q.x+size,q.y-size*1.15+bob);c.lineTo(q.x,q.y+bob);c.closePath()
 c.lineJoin='round';c.lineWidth=size*.52;c.strokeStyle='#0b1a26';c.stroke();c.fillStyle=color;c.fill()
}
function power(a,w){
 const size=Math.max(15/cssScale,17),q=pointerSpot(a,w,640,size),W=size*4.6,y=q.y-size*2.15
 rect(q.x-W/2-3,y-3,W+6,size*.6+6,'#0b1a26');rect(q.x-W/2,y,W*charge,size*.6,charge>.98?'#ff5a3c':charge>.64?'#ffa62e':'#ffd52e')
 rect(q.x-W/2+W*.64,y,2,size*.6,'#fff')
}
function drawBall(x,y){
 c.save();c.translate(x,y)
 const bs=lens.sprite*1.1*sizeOf().ball/sizeOf().art;c.scale(bs,bs/lens.tilt)
 dot(0,0,Math.max(6,16-air*.05),5,'#16272a66');c.translate(0,-air*lens.tilt/bs);c.lineWidth=2;dot(0,-11,13,13,'white',ink)
 for(let i=0;i<5;i++){let t=i*tau/5+(x+y)*.045;dot(9*Math.cos(t),-11+9*Math.sin(t),2,2,ink)}
 dot(0,-11,4,3,ink);c.restore()
}
function reticle(P){
 const x=2580,y=viewY(780+P.aim*mouth()),z=charge>.55?sizeOf().bar*.62:22
 c.lineWidth=5;dot(x,y-z,15,17,'#ffd52e55','#0b1a26');c.lineWidth=2.5;dot(x,y-z,15,17,'transparent',ARROW);dot(x,y-z,3,3.4,ARROW)
}
function zoomText(){$('#zoom').textContent=full?'Volver':'Ver todo';pressTools()}
function selectShot(index){lens.index=index;prefs.cam=index;savePrefs();full=false;zoomText()}
