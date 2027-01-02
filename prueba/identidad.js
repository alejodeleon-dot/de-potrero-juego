'use strict'
// Identidad del club: tres colores, escudo, ropa (titular, alternativa y arquero) y la marca del frente.
// Un club sin el campo `identidad` se ve exactamente como siempre: todo sale de colors, patterns y crest.
// Lo guardado es parcial: lo que falta se completa al leer con lo de siempre, así nada se rompe si un dato se daña.
const Identidad=(()=>{
const HEX=/^#[0-9a-f]{6}$/i,DISENOS=['lisa','bastones','franjas','banda','mitades','mangas','geometrico','pecho'],CUELLOS=['v','redondo','polo'],MEDIAS=['dos','aros','lisa']
const COLORES=['c1','c2','c3','colorCuello','manga','short','short2','medias','medias2','vivo','dorsal']
// Lo que ya se dibujaba: el pantalón azul oscuro de todos, el buzo naranja del arquero y el borde dorado del escudo.
const PANTALON='#192846',ARQUERO=['#fbac26','#322760'],DORADO='#ffd266'
// El número de dibujo viejo (0 a 3) y su nombre nuevo. Los dibujos nuevos usan el viejo más parecido para el contraste y para la dirección Original.
const DE_ANTES=['bastones','banda','pecho','lisa'],COMO_ANTES={bastones:0,banda:1,pecho:2,lisa:3,franjas:2,mitades:0,mangas:3,geometrico:2}
const objeto=x=>!!x&&typeof x==='object'&&!Array.isArray(x),hex=x=>typeof x==='string'&&HEX.test(x),copia=x=>JSON.parse(JSON.stringify(x))
// Los módulos de al lado pueden cargarse después: se preguntan recién cuando hacen falta.
const modulo=f=>{try{return f()||null}catch{return null}},ESC=()=>modulo(()=>Escudos),MAR=()=>modulo(()=>Marcas)
// ---- Guardado
function limpiaRopa(r){if(!objeto(r))return null;const q={};for(const k of COLORES)if(hex(r[k]))q[k]=r[k].toLowerCase();for(const [k,L] of [['diseno',DISENOS],['cuello',CUELLOS],['mediaTipo',MEDIAS]])if(L.includes(r[k]))q[k]=r[k];return Object.keys(q).length?q:null}
// La receta del escudo es chica y plana: textos cortos, números y colores. Lo demás se descarta; Escudos.limpio termina el trabajo al dibujar.
function limpiaReceta(e,hondo=0){const vale=v=>typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e4||typeof v==='string'&&v.length<=24&&/^[\w#áéíóúñ .-]*$/i.test(v)
 if(!objeto(e))return null;const q={};for(const [k,v] of Object.entries(e).slice(0,24)){if(!/^\w{1,16}$/.test(k)||k==='__proto__')continue;if(vale(v)||v===null)q[k]=v;else if(Array.isArray(v)&&v.length<=8&&v.every(vale))q[k]=v;else if(!hondo&&objeto(v)){const z=limpiaReceta(v,1);if(z)q[k]=z}}return Object.keys(q).length?q:null}
function limpia(x){
 if(!objeto(x))return null;const q={}
 if(Array.isArray(x.colores)&&x.colores.length===3&&x.colores.every(hex))q.colores=x.colores.map(c=>c.toLowerCase())
 const e=limpiaReceta(x.escudo);if(e)q.escudo=e
 if(Array.isArray(x.ropa)){const r=[0,1,2].map(i=>limpiaRopa(x.ropa[i]));if(r.some(Boolean))q.ropa=r}
 if(typeof x.frente==='string'&&/^\w{1,24}$/.test(x.frente)&&modulo(()=>BRANDS.some(b=>b.id===x.frente)))q.frente=x.frente
 return Object.keys(q).length?q:null}
// ---- Lectura
const deFabrica=(c,i)=>palettes[c.colors?.[i]]||palettes[0]
const propia=c=>!!c?.identidad
// Tal como se dibuja hoy (FIG.kitDe): sirve de base y para completar lo que falte.
function ropaVieja(c,i){const [c1,c2]=i===2?ARQUERO:deFabrica(c,i),n=(c.crest|0)%3
 return {c1,c2,c3:c2,diseno:i===2?'lisa':DE_ANTES[c.patterns?.[i]]||'lisa',cuello:CUELLOS[n],colorCuello:c2,manga:c1,short:PANTALON,short2:c2,medias:c1,medias2:c2,mediaTipo:MEDIAS[n],vivo:c2,dorsal:''}}
function ropa(c,i){const b=ropaVieja(c,i),q=c?.identidad?.ropa?.[i];if(!q)return b;const r={...b,...q},[x,y]=[q.c1,q.c2]
 // Si solo se guardó el color principal, lo que dependía de él lo acompaña.
 if(x)for(const k of ['manga','medias'])if(!q[k])r[k]=x;if(y)for(const k of ['colorCuello','short2','medias2','vivo','c3'])if(!q[k])r[k]=y;if(!q.c3&&q.vivo)r.c3=q.vivo;return r}
function de(c){const k=deFabrica(c,0),I=c?.identidad||{},colores=I.colores||[...k,DORADO],E=ESC()
 const escudo=E?I.escudo?E.limpio(I.escudo,colores):E.deViejo(c.crest|0,k):I.escudo||null
 return {colores:[...colores],escudo:escudo&&copia(escudo),ropa:[0,1,2].map(i=>({...ropa(c,i)})),frente:I.frente||null}}
// Par de colores para todo lo que antes usaba palettes[club.colors[i]]. Sin identidad devuelve el mismo par de siempre, no una copia.
const pares=new Map()
function kit(c,i=0){const r=c?.identidad?.ropa?.[i];if(!r)return deFabrica(c,i);const q=ropa(c,i),k=q.c1+q.c2;if(!pares.has(k))pares.set(k,[q.c1,q.c2]);return pares.get(k)}
const patron=(c,i=0)=>{const d=c?.identidad?.ropa?.[i]?.diseno;return d?COMO_ANTES[d]:c.patterns[i]}
// Escudo nuevo solo si se eligió uno: si no, el de siempre.
const conEscudo=c=>!!c?.identidad?.escudo&&!!ESC()
function escudoSvg(c,o={}){const cl=ESC()&&typeof mapaClasico==='function'&&mapaClasico();if(!conEscudo(c)&&!cl)return badge(c.crest,kit(c,o.i||0));return ESC().svg(de(c).escudo,{titulo:conEscudo(c)?'Escudo de '+c.name:'',clase:'shield',...o})}
// Estrellas: una por cada copa ganada de verdad, hasta cinco.
const titulos=c=>{const T=c?.trophies;return Math.min(5,T&&typeof T==='object'?Array.isArray(T)?T.length:Object.values(T).reduce((n,t)=>n+(Number.isFinite(t?.g)&&t.g>0?Math.floor(t.g):0),0):0)}
// ---- Para dibujar futbolistas
let hecho={k:'',v:null}
function figuras(c){const q=c?.identidad;if(!q)return {escudo:null,marca:null};const M=MAR(),id=M&&M.delFrente?M.delFrente(c):null,k=JSON.stringify([q.escudo,q.colores,id]);if(hecho.k!==k)hecho={k,v:{escudo:conEscudo(c)?ESC().figura(de(c).escudo,{simple:true}):null,marca:id&&M.figura(id)||null}};return hecho.v}
// Opciones completas para FIG.vestido. Club sin identidad: las tres de siempre y nada más.
function puesto(c,i=0){const b={kit:kit(c,i),pattern:patron(c,i),crest:c.crest|0};if(!propia(c))return b;const f=figuras(c);return {...b,ropa:ropa(c,i===2?0:i),ropaArquero:ropa(c,2),...(f.escudo?{escudo:f.escudo}:{}),...(f.marca?{marca:f.marca}:{})}}
// FIG.vestido con la ropa ya puesta sobre la tela: la ropa del club manda sobre la de fábrica.
function viste(u,o={}){const ap=FIG.vestido(u,o),r=u.position==='ARQ'?o.ropaArquero:o.ropa;if(r||o.escudo||o.marca)ap.kit={...ap.kit,...FIG.deRopa(r),...(o.escudo?{figEscudo:o.escudo}:{}),...(o.marca?{figMarca:o.marca}:{})};return ap}
// Lo que viaja con el partido. Las figuras se arman una sola vez, al entrar.
function paraPartido(c,i=0){const f=figuras(c);return {ropa:ropa(c,i),ropaArquero:ropa(c,2),escudoFig:f.escudo,marcaFig:f.marca}}
// ---- Cambios
// Cambiar un color del club lo cambia también en el escudo y en la titular. Si el color nuevo ya era otro de los tres, se intercambian.
function cambiaColor(b,i,nuevo){nuevo=nuevo.toLowerCase();const viejo=b.colores[i];if(nuevo===viejo)return b;const j=b.colores.indexOf(nuevo),pasa=v=>v===viejo?nuevo:j>=0&&v===nuevo?viejo:v,mapa=o=>{for(const k in o)if(typeof o[k]==='string')o[k]=pasa(o[k].toLowerCase?.()&&hex(o[k])?o[k].toLowerCase():o[k]);else if(Array.isArray(o[k]))o[k]=o[k].map(v=>typeof v==='string'&&hex(v)?pasa(v.toLowerCase()):v);else if(objeto(o[k]))mapa(o[k])}
 b.colores=b.colores.map(pasa);if(b.escudo)mapa(b.escudo);mapa(b.ropa[0]);return b}
// El editor de la dirección Original sobre un club que ya tiene identidad: el mismo toque, escrito en el lugar nuevo.
function desdeOriginal(c,i,que,v){if(!propia(c))return;const q=de(c),r=q.ropa[i]
 if(que==='color'){const [a,b]=palettes[v],va=x=>x===r.c1?a:x===r.c2?b:x;for(const k of COLORES)if(k!=='c1'&&k!=='c2'&&r[k])r[k]=va(r[k]);const era=q.colores,E=ESC();r.c1=a;r.c2=b;if(!i){q.colores=[a,b,era[2]];if(E&&q.escudo){const viejo=cualViejo(E.limpio(q.escudo,era));if(viejo>=0)q.escudo=E.deViejo(viejo,[a,b]);else for(const k of ['c1','c2','c3'])q.escudo[k]=q.escudo[k]===era[0]?a:q.escudo[k]===era[1]?b:q.escudo[k]}}}
 if(que==='tela')r.diseno=DE_ANTES[v];if(que==='escudo'&&ESC())q.escudo=ESC().deViejo(v,kit(c,0));c.identidad=limpia(q)}
// Cuál de los tres escudos de siempre es, con los colores que tenga, o -1 si es uno propio.
function cualViejo(e){return [0,1,2].findIndex(n=>JSON.stringify(ESC().deViejo(n,[e.c1,e.c2]))===JSON.stringify(e))}
const deSiempre=c=>conEscudo(c)?cualViejo(ESC().limpio(de(c).escudo,de(c).colores)):c.crest|0
return Object.freeze({deSiempre,de,ropa,kit,patron,escudoSvg,titulos,limpia,propia,puesto,viste,paraPartido,figuras,cambiaColor,desdeOriginal,DISENOS,CUELLOS,MEDIAS})
})()
