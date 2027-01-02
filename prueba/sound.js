// Sonido propio, sintetizado. Los demás módulos solo emiten avisos con emit(); acá se escuchan.
// Cada sonido es una "hoja": números calculados una sola vez al arrancar, de a poco. Tocarla cuesta tres nodos.
// Si el navegador no tiene WebAudio, o algo falla, el juego sigue mudo y sin errores.
const Sonido=(()=>{
 const MAX=14,tope=(v,a=0,z=1)=>Math.max(a,Math.min(z,v)),num=(v,d)=>Number.isFinite(v)?v:d
 // Todo lo que calcula vive en esta función sin nada de afuera: así el mismo texto corre en un hilo aparte.
 function cocina(){
  const TAU=2*Math.PI,FINO=32000,GRUESO=24000
  // Azar propio y repetible: no toca la semilla del partido.
  let s=7;const azar=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296,rui=()=>azar()*2-1
  const cae=(t,k)=>Math.exp(-t/k)
  // Entrada y salida en cero: sin eso cada sonido haría un clic.
  function hoja(seg,tasa,f,sube=.0008,baja=.012){
   const n=Math.round(seg*tasa),a=new Float32Array(n),u=Math.max(1,sube*tasa),d=baja*tasa
   for(let i=0;i<n;i++)a[i]=f(i/tasa,i)*Math.min(1,i/u,(n-1-i)/d)
   return a
  }
  // Filtro de estado variable. tipo 0 grave, 1 banda. frec puede ser función del tiempo.
  function filtrar(a,tasa,frec,q=1,tipo=1){
   let x=0,y=0,g=0,h=0;const k=1/q,mueve=typeof frec==='function'
   for(let i=0;i<a.length;i++){
    if(!i||mueve&&i%32===0){g=Math.tan(Math.PI*Math.min(tasa*.45,mueve?frec(i/tasa):frec)/tasa);h=1/(1+g*(g+k))}
    const v3=a[i]-y,v1=h*x+g*h*v3,v2=y+g*v1;x=2*v1-x;y=2*v2-y;a[i]=tipo?v1*k:v2
   }
   return a
  }
  const sumar=(a,z,g=1)=>{for(let i=0;i<a.length&&i<z.length;i++)a[i]+=z[i]*g;return a}
  const nivel=(a,pico)=>{let m=1e-9;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=pico/m;return a}
  const soplo=(seg,tasa,env,frec,q,tipo)=>{const a=filtrar(hoja(seg,tasa,rui),tasa,frec,q,tipo);for(let i=0;i<a.length;i++)a[i]*=env(i/tasa);return a}
  // Cuero: un golpe grave que baja de tono, el chasquido del botín y el aire de la pelota.
  function cuero(seg,f0,f1,cola,chasquido,brillo){
   let fase=0
   const a=hoja(seg,FINO,t=>{fase+=TAU*(f1+(f0-f1)*cae(t,.02))/FINO;return Math.tanh(1.8*Math.sin(fase)*cae(t,cola))+.3*Math.sin(TAU*f1*3.3*t)*cae(t,cola*.45)})
   return nivel(sumar(a,soplo(seg,FINO,t=>cae(t,.011),brillo,.8),chasquido),.9)
  }
  // Silbato con bolita: dos tonos juntos que tiemblan y un soplo de aire.
  function pito(tramos){
   const total=tramos.reduce((n,[d,p])=>n+d+p,0)+.03;let fase=0,fase2=0
   const a=hoja(total,FINO,t=>{
    let d=0,x=t,e=0
    for(const [dur,pausa] of tramos){if(x<dur){e=Math.min(1,x/.012,(dur-x)/.03);d=x;break}x-=dur+pausa;if(x<0)break}
    if(!e)return 0
    const tiembla=Math.sin(TAU*36*t+.6*Math.sin(TAU*5*t)),f=2280*(1-.07*cae(d,.02))+85*tiembla
    fase+=TAU*f/FINO;fase2+=TAU*(f*1.19)/FINO
    return e*(.62+.38*tiembla)*(Math.sin(fase)+.42*Math.sin(fase2)+.12*Math.sin(2*fase)+.16*rui())
   })
   return nivel(a,.8)
  }
  // Muchas gargantas a la vez: voces desafinadas y soplo que pasan por la forma de una vocal.
  function coro({seg,voces,tono,abre=.3,curva,forma,aire,env}){
   const V=Array.from({length:voces},()=>({k:Math.pow(2,(azar()*2-1)*abre),f:azar(),v:4.4+azar()*1.8,d:azar()*.07}))
   const base=hoja(seg,GRUESO,(t,i)=>{
    let x=0;const c=curva(t/seg)
    for(const v of V){v.f+=tono*v.k*c*(1+.012*Math.sin(TAU*v.v*t+v.d*90))/GRUESO;v.f-=Math.floor(v.f);if(t>v.d)x+=v.f*2-1}
    return x/Math.sqrt(voces)+aire*rui()
   })
   const a=new Float32Array(base.length);for(const [f,g,q] of forma)sumar(a,filtrar(base.slice(),GRUESO,f,q||3.2),g)
   for(let i=0;i<a.length;i++)a[i]*=env(i/GRUESO)
   return a
  }
  const OH=[[430,1],[800,.75],[2350,.22]],UH=[[330,1],[690,.5],[2100,.1]],EH=[[520,.8],[1500,.7],[2400,.35]]
  const sube=(t,a,z,seg)=>Math.min(1,t/a)*Math.min(1,Math.max(0,(seg-t)/z))
  function palmas(seg,cuantas,cuando,fuerza=()=>1){
   const n=Math.round(seg*GRUESO),a=new Float32Array(n)
   for(let j=0;j<cuantas;j++){
    const t0=cuando(j),i0=Math.floor(t0*GRUESO),g=(.4+.6*azar())*fuerza(t0)
    sumar(a.subarray(i0),soplo(.045,GRUESO,t=>cae(t,.008),900+azar()*1300,1.4),g)
   }
   return a
  }
  // Fondo de tribuna: bandas de voz que suben y bajan cada una por su lado. El final se funde con el principio para repetir sin salto.
  function murmullo(){
   const seg=7,cruce=.6,n=Math.round(seg*GRUESO),m=Math.round(cruce*GRUESO),a=new Float32Array(n+m)
   for(const [f,g,r] of [[300,1,2.1],[520,.95,3.3],[860,.7,4.6],[1350,.4,5.4],[2300,.2,3.9]]){
    const z=filtrar(hoja(seg+cruce,GRUESO,rui,.001,.001),GRUESO,f,1.5);let x=azar(),y=azar(),k=0;const paso=Math.round(GRUESO/r)
    for(let i=0;i<z.length;i++){if(k++>=paso){k=0;x=y;y=azar()}const u=k/paso;z[i]*=.45+.75*(x+(y-x)*u*u*(3-2*u))}
    sumar(a,z,g)
   }
   for(let i=0;i<m;i++){const u=i/m;a[i]=a[i]*Math.sqrt(u)+a[n+i]*Math.sqrt(1-u)}
   return nivel(a.slice(0,n),.8)
  }
  const RECETAS={
   toque:[FINO,()=>cuero(.09,300,170,.016,.35,700)],
   pase:[FINO,()=>cuero(.16,430,130,.034,.55,1250)],
   largo:[FINO,()=>cuero(.2,470,112,.045,.7,1550)],
   remate:[FINO,()=>cuero(.26,560,92,.06,.95,2100)],
   control:[FINO,()=>cuero(.12,260,140,.022,.7,520)],
   pique:[FINO,()=>{const a=cuero(.17,330,190,.026,.25,900);return nivel(sumar(a,hoja(.17,FINO,t=>Math.sin(TAU*610*t)*cae(t,.03)),.22),.9)}],
   // Tubo hueco: tonos que no son múltiplos entre sí y se apagan a distinto ritmo.
   palo:[FINO,()=>nivel(sumar(hoja(1.3,FINO,t=>[[523,1,.42],[1187,.8,.3],[2069,.55,.19],[3110,.35,.11],[4390,.2,.06]].reduce((x,[f,g,k])=>x+g*Math.sin(TAU*f*t)*cae(t,k),0),.0008,.1),soplo(.05,FINO,t=>cae(t,.006),2600,.8),2.2),.9)],
   red:[FINO,()=>nivel(soplo(.6,FINO,t=>Math.min(1,t/.03)*cae(Math.max(0,t-.05),.13)*(.62+.38*Math.sin(TAU*(31-20*t)*t)),t=>4300-3300*Math.min(1,t/.45),.75),.9)],
   barrida:[FINO,()=>{let g=0;const a=soplo(.55,FINO,t=>{if(azar()<.004)g=1;g*=.997;return Math.min(1,t/.025)*cae(Math.max(0,t-.12),.17)*(.35+.65*g)},t=>1900-1500*Math.min(1,t/.5),.7);return nivel(sumar(a,soplo(.55,FINO,t=>Math.min(1,t/.03)*cae(t,.12),240,1),.8),.9)}],
   quite:[FINO,()=>{const a=cuero(.17,390,150,.02,1.1,1700);sumar(a.subarray(Math.round(.045*FINO)),cuero(.12,300,170,.018,.6,900),.7);return nivel(a,.9)}],
   guantes:[FINO,()=>nivel(sumar(cuero(.2,240,120,.032,1.5,820),soplo(.2,FINO,t=>Math.min(1,t/.03)*cae(t,.05),1500,.7),.3),.9)],
   punos:[FINO,()=>cuero(.19,400,150,.036,1.4,1450)],
   interfaz:[FINO,()=>nivel(hoja(.055,FINO,t=>Math.sin(TAU*(980-2600*t)*t)*cae(t,.011)+.35*Math.sin(TAU*1960*t)*cae(t,.005)),.8)],
   silbato_start:[FINO,()=>pito([[.55,0]])],
   silbato_foul:[FINO,()=>pito([[.34,0]])],
   silbato_goal:[FINO,()=>pito([[.8,0]])],
   silbato_half:[FINO,()=>pito([[.24,.1],[.7,0]])],
   silbato_end:[FINO,()=>pito([[.2,.1],[.2,.1],[.95,0]])],
   fondo:[GRUESO,murmullo],
   gol:[GRUESO,()=>nivel(coro({seg:3.8,voces:16,tono:235,abre:.75,curva:u=>.78+.34*Math.min(1,u*9)-.22*u,forma:OH,aire:1.5,env:t=>Math.pow(Math.min(1,t/.16),1.4)*Math.min(1,cae(Math.max(0,t-1.5),1))*Math.min(1,(3.8-t)/.5)}),.95)],
   uh:[GRUESO,()=>nivel(coro({seg:1.5,voces:12,tono:255,abre:.6,curva:u=>1.12-.42*u,forma:UH,aire:.9,env:t=>sube(t,.09,1.1,1.5)}),.9)],
   gemido:[GRUESO,()=>nivel(coro({seg:1.9,voces:12,tono:190,abre:.6,curva:u=>1.05-.38*u,forma:UH,aire:1.1,env:t=>sube(t,.25,1.3,1.9)}),.9)],
   ovacion:[GRUESO,()=>{const a=palmas(2.4,190,()=>.02+2.2*Math.pow(azar(),1.5),t=>1-.35*t);return nivel(sumar(a,nivel(coro({seg:2.4,voces:9,tono:240,abre:.6,curva:u=>1+.12*Math.min(1,u*8)-.12*u,forma:EH,aire:.8,env:t=>sube(t,.08,1.6,2.4)*.9}),1),.55),.9)}],
   // Tribuna organizada: parche, palmas y una garganta colectiva. Las alturas salen de cambiar la velocidad de la hoja.
   bombo:[GRUESO,()=>{let f=0;return nivel(sumar(hoja(.42,GRUESO,t=>{f+=TAU*(62+95*cae(t,.03))/GRUESO;return Math.tanh(2.6*Math.sin(f)*cae(t,.11))}),soplo(.42,GRUESO,t=>cae(t,.02),340,1),.9),.9)}],
   palma:[GRUESO,()=>nivel(palmas(.11,14,()=>azar()*.03),.9)],
   oh:[GRUESO,()=>nivel(coro({seg:.42,voces:14,tono:220,abre:.045,curva:()=>1,forma:OH,aire:.35,env:t=>sube(t,.045,.12,.42)}),.9)],
   ohh:[GRUESO,()=>nivel(coro({seg:1.05,voces:14,tono:220,abre:.045,curva:()=>1,forma:OH,aire:.35,env:t=>sube(t,.05,.4,1.05)}),.9)]
  }
  return RECETAS
 }
 const RECETAS=cocina(),hojas={},nombres=Object.keys(RECETAS)
 const cocinar=k=>hojas[k]??=RECETAS[k][1]()
 let ayudante=null // hilo que cocina; mientras trabaja, lo que falta no suena y el partido no espera
 // Cantito inventado, sin palabras: [pulso, semitonos, larga]. Bombo y palmas repiten cada cuatro pulsos.
 const PULSO=60/112
 const FRASES=[[[0,0],[.5,3],[1,5,1],[2,3],[2.5,5],[3,8,1],[4,7],[4.5,5],[5,3,1],[6,5],[7,0,1]],[[0,0],[.5,3],[1,5,1],[2,8],[2.5,7],[3,5,1],[4,3],[4.5,5],[5,3,1],[6,-2],[7,0,1]]]
 const VUELTA=FRASES.map(f=>[...f.map(([t,n,l])=>[t,l?'ohh':'oh',.62,Math.pow(2,n/12)]),...[0,4].flatMap(z=>[[z,'bombo',.8,1],[z+1.5,'bombo',.5,1.05],[z+2,'bombo',.75,1],[z+3.5,'bombo',.42,1.08],[z+1,'palma',.55,1],[z+2.5,'palma',.4,1],[z+3,'palma',.55,1]])].sort((a,z)=>a[0]-z[0]))

 // Mesa de mezcla. Sirve igual para el teléfono y para medir sin parlante.
 function armar(ctx,guardadas={}){
  const M={ctx,voces:[],maximo:0,robadas:0,ultimo:{},listas:guardadas,peligro:0}
  const nodo=(g,a)=>{const n=ctx.createGain();n.gain.value=g;n.connect(a);return n}
  // Limitador y, detrás, una curva que nunca pasa de 0,95: ni diez sonidos juntos saturan.
  const curva=ctx.createWaveShaper(),C=new Float32Array(2049)
  for(let i=0;i<2049;i++){const x=(i-1024)/1024*3,m=Math.abs(x);C[i]=Math.sign(x)*(m<.6?m:.6+.35*Math.tanh((m-.6)/.35))}
  curva.curve=C;curva.connect(ctx.destination)
  const freno=ctx.createDynamicsCompressor();for(const [k,v] of [['threshold',-11],['knee',8],['ratio',12],['attack',.002],['release',.14]])freno[k].value=v
  const tercio=nodo(1/3,curva);freno.connect(tercio)
  const maestro=nodo(.62,freno)
  M.efectos=nodo(1,maestro);M.publico=nodo(1,maestro);M.interfaz=nodo(1,maestro)
  M.canto=nodo(0,M.publico)
  M.buffer=k=>{
   if(M.listas[k])return M.listas[k]
   if(ayudante&&!hojas[k])return null
   const a=cocinar(k),z=ctx.createBuffer(1,a.length,RECETAS[k][0]);z.getChannelData(0).set(a);return M.listas[k]=z
  }
  const limpiar=t=>{M.voces=M.voces.filter(v=>{if(v.fin>t)return true;v.src.disconnect();v.g.disconnect();v.pan?.disconnect();return false})}
  // Lugar para una voz más: si no hay, calla la menos importante, con un fundido corto.
  M.tocar=(k,{g=1,vel=1,por=M.efectos,peso=1,lado=0,en=0,cada=.03}={})=>{
   const t=ctx.currentTime,ini=Math.max(t,en);limpiar(t)
   if(g<.004||ini-(M.ultimo[k]??-9)<cada)return null
   if(M.voces.length>=MAX){
    const v=M.voces.reduce((a,z)=>z.peso<a.peso||z.peso===a.peso&&z.fin<a.fin?z:a);if(v.peso>peso)return null
    v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.004);try{v.src.stop(t+.03)}catch{}
    M.voces.splice(M.voces.indexOf(v),1);M.robadas++
   }
   const hoja=M.buffer(k);if(!hoja)return null
   const src=ctx.createBufferSource(),n=ctx.createGain();src.buffer=hoja;src.playbackRate.value=vel;n.gain.value=g;src.connect(n)
   let pan=null;if(lado&&ctx.createStereoPanner){pan=ctx.createStereoPanner();pan.pan.value=tope(lado,-.4,.4);n.connect(pan);pan.connect(por)}else n.connect(por)
   src.start(ini);M.ultimo[k]=ini
   const v={src,g:n,pan,peso,ini,fin:ini+src.buffer.duration/vel+.02};M.voces.push(v);M.maximo=Math.max(M.maximo,M.voces.length);return v
  }
  // Público de fondo: la misma hoja dos veces, corrida y a otra velocidad, una a cada lado.
  M.filtro=ctx.createBiquadFilter();M.filtro.type='lowpass';M.filtro.frequency.value=900;M.filtro.connect(M.publico)
  M.cama=nodo(0,M.filtro)
  M.empezar=()=>{M.anda=true;for(const [vel,lado,salto] of [[1,-.7,0],[.87,.7,3.1]]){const src=ctx.createBufferSource();src.buffer=M.buffer('fondo');src.loop=true;src.playbackRate.value=vel;if(ctx.createStereoPanner){const q=ctx.createStereoPanner();q.pan.value=lado;src.connect(q);q.connect(M.cama)}else src.connect(M.cama);src.start(0,salto)}}
  // d: peligro de 0 a 1. presente: 1 en juego, .3 en pausa, 0 en los menús.
  M.ambiente=(d,presente=1)=>{const t=ctx.currentTime;M.peligro=d;M.cama.gain.setTargetAtTime(presente*(.13+.27*d),t,.35);M.filtro.frequency.setTargetAtTime(750+1900*d,t,.4)}
  M.volumen=(e,p,i)=>{const t=ctx.currentTime;for(const [n,v] of [[M.efectos,e],[M.publico,p],[M.interfaz,i]])n.gain.setTargetAtTime(Math.pow(v,1.5)*1.7,t,.03)}
  return M
 }

 // Aviso del partido -> sonidos. lado: la pelota suena apenas hacia donde se la ve.
 const ladoPelota=()=>{try{return tope((CamaraV.activa()?(viewY(b.y)-780)*CamaraV.signo()*1.9:viewX(b.x)-1380)/3600,-.33,.33)}catch{return 0}}
 const vario=(n=.05)=>1+(Math.random()*2-1)*n
 function festejar(M,home){
  if(M.ctx.currentTime-(M.gol??-9)<2)return;M.gol=M.ctx.currentTime
  const por=M.publico
  if(home){M.tocar('gol',{g:1,por,peso:9});M.tocar('ovacion',{g:.4,por,peso:6,en:M.ctx.currentTime+1.1});M.proximo=M.ctx.currentTime+3.4}
  else{M.tocar('gemido',{g:.8,por,peso:8});M.tocar('gol',{g:.16,vel:1.06,por,peso:5,en:M.ctx.currentTime+.12});M.proximo=M.ctx.currentTime+14}
 }
 const AVISOS={
  kick(M,{kind='pass',power=.5}){
   const w=tope(num(power,.5)),lado=ladoPelota()
   if(kind==='touch')M.tocar('toque',{g:.07+.09*w,vel:vario(.09),peso:0,lado,cada:.09})
   else if(kind==='shot')M.tocar('remate',{g:.5+.5*w,vel:1.1-.16*w+vario(.03)-1,peso:5,lado})
   else if(kind==='pass')M.tocar('pase',{g:.34+.34*w,vel:1.08-.12*w+vario(.05)-1,peso:3,lado})
   else M.tocar('largo',{g:.45+.4*w,vel:1.06-.1*w+vario(.04)-1,peso:4,lado})
  },
  trap(M,{good=true}){M.tocar('control',{g:good===false?.42:.26,vel:(good===false?1.18:1)*vario(),peso:2,lado:ladoPelota(),cada:.08})},
  bounce(M,{power=.4}){const w=tope(num(power,.4));if(w>.03)M.tocar('pique',{g:.08+.42*w,vel:vario(.04),peso:1,lado:ladoPelota(),cada:.06})},
  post(M,{power=.6}){M.tocar('palo',{g:.45+.45*tope(num(power,.6)),vel:vario(.03),peso:8,lado:ladoPelota(),cada:.1})},
  net(M,{power=.6}){M.tocar('red',{g:.4+.45*tope(num(power,.6)),vel:vario(.04),peso:7,lado:ladoPelota(),cada:.2})},
  whistle(M,{kind='start'}){M.tocar(RECETAS['silbato_'+kind]?'silbato_'+kind:'silbato_foul',{g:kind==='foul'?.4:.33,peso:8,cada:.3})},
  goal(M,{home}){festejar(M,!!home)},
  save(M,{held}){M.tocar(held?'guantes':'punos',{g:held?.6:.75,vel:vario(.04),peso:6,lado:ladoPelota(),cada:.1})},
  slide(M,{won}){M.tocar('barrida',{g:.5,vel:vario(.06),peso:3,lado:ladoPelota(),cada:.15});if(won)M.tocar('quite',{g:.45,vel:vario(),peso:4})},
  steal(M){M.tocar('quite',{g:.5,vel:vario(.06),peso:4,lado:ladoPelota(),cada:.12})},
  cheer(M,{mood}){
   const por=M.publico
   if(mood==='gol')festejar(M,true)
   else if(mood==='casi')M.tocar('uh',{g:.5,vel:vario(.04),por,peso:6,cada:1})
   else if(mood==='atajada')M.tocar('ovacion',{g:.75,vel:vario(.04),por,peso:5,cada:1})
   else if(mood==='quite')M.tocar('ovacion',{g:.32,vel:1.12,por,peso:2,cada:2.5})
  }
 }
 // Peligro según la pelota: crece desde los tres cuartos de cancha y manda más si ataca el local.
 function peligroEn(x,pens=false){
  if(pens)return .7
  const d=tope((Math.abs(x-1380)-350)/760);return d*d*(3-2*d)*(x>1380?1:.8)
 }
 // Reparte el cantito de a pedacitos, para poder cortarlo cuando la jugada se pone linda.
 function cantar(M,ahora,quiere){
  if(!M.cantando){
   if(!quiere||ahora<(M.proximo??=ahora+7))return
   M.cantando={t0:ahora+.15,frase:0,i:0,vueltas:4};M.canto.gain.setTargetAtTime(.5,ahora,.5)
  }
  const K=M.cantando
  if(!quiere&&!K.corta){K.corta=ahora+.9;M.canto.gain.setTargetAtTime(0,ahora,.25)}
  if(K.corta&&ahora>K.corta||K.vueltas<=0&&ahora>K.t0){M.cantando=null;M.proximo=ahora+16+Math.random()*14;return}
  while(K.vueltas>0&&!K.corta){
   const F=VUELTA[K.frase];if(K.i>=F.length){K.i=0;K.frase=1-K.frase;K.vueltas--;K.t0+=8*PULSO;if(!K.vueltas)M.canto.gain.setTargetAtTime(0,K.t0+.3,.3);continue}
   const [t,k,g,vel]=F[K.i],en=K.t0+t*PULSO;if(en>ahora+.32)break
   if(en>=ahora-.02)M.tocar(k,{g:g*(.9+.2*Math.random()),vel:vel*vario(.006),por:M.canto,peso:1,en,cada:.02})
   K.i++
  }
 }

 let M=null,reloj=0,quieto=0,previo=-1,roto=0
 const avisa={demora:[],costo:[]}
 const volumen=(k,d)=>{const v=typeof prefs==='object'?prefs[k]:d;return Number.isFinite(v)?tope(v):d}
 const mudo=()=>typeof prefs==='object'&&prefs.mute===true
 const Contexto=()=>typeof self==='undefined'?null:self.AudioContext||self.webkitAudioContext
 const suena=()=>!!M&&M.ctx.state==='running'
 function apply(){if(!M)return;try{M.volumen(mudo()?0:volumen('volFx',.7),mudo()?0:volumen('volCrowd',.7),mudo()?0:volumen('volUi',.35));if(mudo())setTimeout(()=>{if(mudo())dormir()},150);else revivir()}catch{}}
 function dormir(){try{M?.ctx.suspend?.()?.catch?.(()=>{})}catch{}}
 // interrupted es el estado de Safari después de una llamada o de Siri: se pide volver igual que con suspended.
 function revivir(){if(!M||mudo()||document.hidden)return;if(M.ctx.state!=='running')try{M.ctx.resume?.()?.catch?.(()=>{})}catch{}}
 // Tiene que correr dentro de un toque del jugador: es la única manera de que el iPhone deje sonar.
 function unlock(){
  if(roto>2||document.hidden)return false
  try{
   if(M&&(M.ctx.state==='closed'||quieto>8)){if(M.ctx.state!=='closed')M.ctx.close?.()?.catch?.(()=>{});M=null;quieto=0} // reloj clavado: se rearma
   if(!M){
    const A=Contexto();if(!A)return false
    // Acompaña la palanca de silencio y no corta la música del jugador, donde Safari lo permite.
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
    M=armar(new A({latencyHint:'interactive'}),unlock.listas??={})
    M.ambiente(0,0);apply()
    const z=M.ctx.createBufferSource();z.buffer=M.ctx.createBuffer(1,1,32000);z.connect(M.ctx.destination);z.start(0)
    if(!reloj)reloj=setInterval(latido,125)
   }
   revivir();return true
  }catch(e){M=null;roto++;return false}
 }
 // Ocho veces por segundo, no por cuadro: mira el partido y acomoda la tribuna.
 function latido(){
  if(!M||document.hidden)return
  const a=performance.now()
  try{
   const t=M.ctx.currentTime;if(M.ctx.state==='running'){quieto=t===previo?quieto+1:0;previo=t}
   if(!suena())return
   if(!M.anda&&hojas.fondo)M.empezar()
   const freno=paused||sheetOpen(),jugando=!menuOpen&&!ended
   M.ambiente(jugando&&!freno?Math.max(peligroEn(b.x,match?.phase==='penales'),tension*.6):0,(jugando?freno?.3:1:0)*(venue==='propio'?Nivel.ruido():clamp(.1+.19*Math.log10(Math.max(10,aforo()*lleno)),.4,1)))
   cantar(M,t,jugando&&!freno&&!restart&&M.peligro<.7&&match?.phase!=='penales')
  }catch(e){roto++;if(roto>2){clearInterval(reloj);dormir()}}
  avisa.costo.push(performance.now()-a);if(avisa.costo.length>400)avisa.costo.shift()
 }
 for(const k in AVISOS)on(k,d=>{
  if(!suena()||mudo())return
  const a=performance.now();AVISOS[k](M,d||{});avisa.demora.push(performance.now()-a);if(avisa.demora.length>400)avisa.demora.shift()
 })
 // Muestra al cambiar un volumen: se oye enseguida cuánto es.
 function probar(cual){if(!suena()||mudo())return;try{if(cual==='volCrowd')M.tocar('ovacion',{g:.8,por:M.publico,peso:5,cada:.2});else if(cual==='volFx')M.tocar('largo',{g:.7,peso:5});else M.tocar('interfaz',{g:.7,por:M.interfaz,peso:1})}catch{}}
 const oir=(t,f)=>document.addEventListener(t,f,{capture:true,passive:true})
 for(const t of ['touchend','pointerup','click','keydown'])oir(t,()=>unlock())
 oir('click',e=>{const el=e.target?.closest?.('button,summary,select');if(el&&!el.closest('#acts')&&!el.dataset?.mudo&&suena()&&!mudo())try{M.tocar('interfaz',{g:.7,por:M.interfaz,peso:1,vel:el.classList.contains('go')?1.15:1})}catch{}})
 document.addEventListener('visibilitychange',()=>document.hidden?dormir():revivir())
 addEventListener('pagehide',dormir);addEventListener('pageshow',revivir)
 // Las hojas se cocinan en otro hilo. Si el navegador no lo permite, de a una y con respiro para no trabar la portada.
 function encender(){
  let i=0;const una=()=>{ayudante=null;try{while(hojas[nombres[i]])i++;if(i<nombres.length){cocinar(nombres[i]);setTimeout(una,40)}}catch{roto=9}}
  try{
   const url=URL.createObjectURL(new Blob(['const R=('+cocina+')();for(const k in R){const a=R[k][1]();postMessage([k,a],[a.buffer])}postMessage(0)'],{type:'text/javascript'}))
   ayudante=new Worker(url);ayudante.onerror=una
   ayudante.onmessage=e=>{if(e.data)hojas[e.data[0]]??=e.data[1];else{ayudante?.terminate();ayudante=null;URL.revokeObjectURL(url)}}
  }catch{una()}
 }
 if(typeof self!=='undefined'&&Contexto())setTimeout(encender,300)
 return {unlock,apply,probar,armar,cocinar,cantar,festejar,peligroEn,AVISOS,RECETAS,hojas,avisa,MAX,estado:()=>M?{ctx:M.ctx.state,voces:M.voces.length,maximo:M.maximo,robadas:M.robadas,peligro:M.peligro,cantando:!!M.cantando,cocidas:Object.keys(hojas).length}:null,mesa:()=>M}
})()
