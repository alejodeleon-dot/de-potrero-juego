'use strict'
// Dibujos de los productos de la tienda en Potrero Clásico: cada botín (SVG de perfil) y cada pelota (esfera en canvas, puede girar) tiene su propio diseño.
// Los colores salen siempre de look (catalog.js): son los mismos que pinta el partido. TiendaArte.botin(articulo,{color}) · TiendaArte.pelota(g,x,y,r,articulo,giro)
const TiendaArte=(()=>{
const TINTA='#1f2f3d';let serie=0
const mez=(a,b,t)=>FIG.tinte(a,b,t),osc=(h,t)=>mez(h,'#1a1f3a',t),cla=(h,t)=>mez(h,'#ffffff',t)
// ---- Botines. Caja 320 x 200, mirando a la derecha.
const CAPELLADA='M50 64C46 48 54 38 66 42C76 56 104 60 122 46C130 38 142 36 150 46C162 66 186 82 214 92C250 103 284 108 292 130C295 142 290 151 276 151L66 151C48 151 41 141 43 122C45 100 55 86 50 64Z'
const ALTA='M50 66C48 48 46 30 52 16C74 8 110 8 128 14C132 30 138 42 150 52C164 68 188 84 214 93C250 103 284 108 292 130C295 142 290 151 276 151L66 151C48 151 41 141 43 122C45 100 55 86 50 66Z'
const SUELA='M40 137C60 149 96 147 128 145C170 142 214 149 250 148C272 147 286 142 294 132C301 146 294 160 276 162C236 167 196 161 158 155C130 151 112 164 78 165C48 166 36 156 40 137Z'
const taco=(x,y,f,w=15)=>'<path d="M'+(x-w/2)+' '+y+'L'+(x+w/2)+' '+y+'L'+(x+w/2-3.5)+' '+(y+17)+'Q'+x+' '+(y+20)+' '+(x-w/2+3.5)+' '+(y+17)+'Z" fill="'+f+'" stroke="'+TINTA+'" stroke-width="3.6" stroke-linejoin="round"/><path d="M'+(x-w/2+3.4)+' '+(y+3)+'L'+(x-w/2+5.6)+' '+(y+14)+'" stroke="#ffffff8c" stroke-width="2.4" stroke-linecap="round"/>'
const TACOS=[[62,160],[92,160],[204,159],[238,161],[270,158]]
// Cordones: cinco vueltas sobre el empeine, con su sombra, y el moño.
const OJOS=[[138,62],[152,76],[168,88],[186,98],[204,105]],VUELTA=[[154,50],[169,65],[186,77],[203,87],[221,95]]
const cordon=(C,mono=1)=>OJOS.map(([x,y],i)=>{const [a,b]=VUELTA[i],c=C[i%C.length],d='M'+x+' '+y+'Q'+((x+a)/2-1)+' '+((y+b)/2-7)+' '+a+' '+b;return '<path d="'+d+'" stroke="'+TINTA+'" stroke-width="9.4"/><path d="'+d+'" stroke="'+c+'" stroke-width="5.6"/>'}).join('')
 +(mono?'<path d="M150 47C136 24 116 30 124 42C130 50 142 50 151 48C160 28 182 24 180 38C178 50 162 51 151 48" stroke="'+TINTA+'" stroke-width="9"/><path d="M151 48C146 60 138 66 130 72M151 48C160 56 170 56 180 60" stroke="'+TINTA+'" stroke-width="8.4"/><path d="M150 47C136 24 116 30 124 42C130 50 142 50 151 48C160 28 182 24 180 38C178 50 162 51 151 48" stroke="'+C[0]+'" stroke-width="5"/><path d="M151 48C146 60 138 66 130 72M151 48C160 56 170 56 180 60" stroke="'+C[C.length>1?1:0]+'" stroke-width="4.6"/>':'')
const estrella=(x,y,r,f,w=0,a=0)=>'<path d="M'+Array.from({length:10},(_,i)=>{const t=-Math.PI/2+a+i*Math.PI/5,q=i%2?r*.45:r;return (x+q*Math.cos(t)).toFixed(1)+' '+(y+q*Math.sin(t)).toFixed(1)}).join('L')+'Z" fill="'+f+'"'+(w?' stroke="'+TINTA+'" stroke-width="'+w+'" stroke-linejoin="round"':'')+'/>'
const costura=(d,c,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="5 4" fill="none"/>'
const PUNTERA='M232 98C222 116 224 138 234 152L300 152L300 98Z',TALON='M40 88C62 96 78 118 78 152L30 152L30 88Z',OJALERA='M126 52C150 84 186 106 222 112L214 128C172 120 132 96 108 62Z'
// Cada diseño: c color · suela, tacos, cordones · forma · dentro: lo que va recortado sobre el cuero · fuera: lo que sobresale.
const DISENO={
 'boots-gastados':(c,cord)=>({suela:'#39434f',tacos:'#f1ead8',cord:['#efe9d6'],forma:CAPELLADA,
  dentro:'<path d="'+PUNTERA+'" fill="'+mez(c,'#e9e2cf',.16)+'"/><path d="'+TALON+'" fill="'+osc(c,.22)+'"/><path d="'+OJALERA+'" fill="'+osc(c,.16)+'"/><path d="M98 76L130 86L150 158L104 158Z" fill="'+cord+'"/>'+costura('M104 84L112 150M126 91L142 150',osc(cord,.35))+''
   +costura('M240 104C232 120 233 138 241 150',cla(c,.5))+costura('M46 96C62 103 71 122 71 148',cla(c,.45))+costura('M118 62C142 96 178 114 213 121',cla(c,.5))
   // raspones, arrugas y el parche de siempre
   +'<path d="M262 112l16 5M258 119l22 7M268 128l15 4M168 128l11 8M174 125l8 6M84 128l9-7M87 134l6-4" stroke="'+cla(c,.55)+'" stroke-width="3" stroke-linecap="round"/><path d="M216 101C214 110 217 117 224 122M207 99C204 109 206 116 212 122" stroke="'+osc(c,.5)+'" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M186 124l24 3-3 20-24-3Z" fill="#8fb7cc" stroke="'+TINTA+'" stroke-width="2.6"/>'+costura('M190 128l16 2-2 13-16-2Z','#fff',2),
  fuera:'<path d="M122 47C128 26 142 20 158 26C168 30 172 42 166 52C158 46 148 46 140 54Z" fill="'+mez(c,'#e9e2cf',.16)+'" stroke="'+TINTA+'" stroke-width="5" stroke-linejoin="round"/><path d="M134 42C140 32 150 30 160 35" stroke="#ffffff80" stroke-width="3.4" fill="none" stroke-linecap="round"/>',mono:0,
  punta:'<path d="M138 62C126 72 124 82 128 94M154 50C168 46 176 52 178 62" stroke="'+TINTA+'" stroke-width="8"/><path d="M138 62C126 72 124 82 128 94M154 50C168 46 176 52 178 62" stroke="#efe9d6" stroke-width="4.4"/><path d="M128 94l-4 6M128 94l1 7M128 94l5 5" stroke="#efe9d6" stroke-width="2"/>'}),
 'boots-fuego':c=>({suela:'#2b2530',tacos:'#ffc53a',cord:['#fff3cf'],forma:CAPELLADA,mono:1,
  dentro:'<path d="'+PUNTERA+'" fill="'+osc(c,.2)+'"/><g transform="translate(-3 -14)"><path d="M26 170V152C70 152 60 126 84 112C80 126 92 130 98 118C106 102 96 94 106 82C124 96 118 116 128 122C136 114 132 106 140 100C156 112 152 128 162 134C170 130 170 124 176 120C188 130 190 142 206 152V170Z" fill="#ff8a1f"/><path d="M48 170V152C76 150 74 136 88 128C88 138 98 138 104 128C110 118 106 110 110 104C120 114 116 128 126 134C134 130 134 124 138 120C148 130 146 138 156 143C163 142 166 138 169 136C174 142 178 148 186 152V170Z" fill="#ffd23f"/><path d="M76 170V152C90 150 92 144 98 142C102 146 108 142 112 134C118 142 122 146 130 146C136 148 140 150 146 152V170Z" fill="#fff6cf"/></g><path d="'+OJALERA+'" fill="'+osc(c,.3)+'"/>'+costura('M241 104C233 120 234 138 242 150','#ffb26b')}),
 'boots-cielo':c=>({suela:'#eaf7ff',tacos:'#1d4f9c',cord:['#ffffff'],forma:ALTA,mono:0,
  dentro:'<path d="M30 0H170L150 54C120 66 78 66 44 62Z" fill="'+osc(c,.34)+'"/><path d="M60 8V62M74 6V64M88 6V65M102 6V65M116 8V62" stroke="'+cla(c,.28)+'" stroke-width="3.4" opacity=".75"/><path d="'+PUNTERA+'" fill="'+cla(c,.3)+'"/><g transform="translate(-2 -12)"><path d="M76 138C62 138 60 122 74 120C74 106 94 104 99 115C108 106 124 112 121 125C133 126 132 139 121 139Z" fill="#fff"/><path d="M148 146C138 146 138 134 148 133C150 124 165 124 168 132C178 129 186 138 180 146Z" fill="#fff" opacity=".92"/><path d="M196 124h22M202 132h26M190 140h30" stroke="#ffffffd0" stroke-width="3.6" stroke-linecap="round"/></g><path d="'+OJALERA+'" fill="'+osc(c,.18)+'"/>'+costura('M241 104C233 120 234 138 242 150','#ffffff')}),
 'boots-oro':c=>({suela:'#22304a',tacos:'#ffe27a',cord:['#fff8df'],forma:CAPELLADA,mono:1,metal:1,
  dentro:'<path d="'+PUNTERA+'" fill="#f2b21d"/><path d="'+TALON+'" fill="#22304a"/><path d="'+OJALERA+'" fill="#22304a"/>'+costura('M118 62C142 96 178 114 213 121','#ffe27a')
   +'<g transform="translate(-2 -10)"><path d="M90 142C112 132 124 112 128 92M176 146C164 138 152 128 148 112" stroke="#a86b08" stroke-width="3" fill="none"/>'+[[97,133,-58],[109,121,-46],[118,107,-30],[168,135,58],[156,124,42]].map(([x,y,a])=>'<path d="M0 0C5-7 14-7 18 0C14 6 5 6 0 0Z" transform="translate('+x+' '+y+') rotate('+a+')" fill="#fff3b8" stroke="#a86b08" stroke-width="1.8"/>').join('')+estrella(137,136,14,'#fffbe2')+'</g>'
   +'<path d="M196 92L214 97L186 152L166 152Z" fill="#fff8d6" opacity=".62"/><path d="M222 99L229 101L204 152L196 152Z" fill="#fff8d6" opacity=".5"/>'+costura('M241 104C233 120 234 138 242 150','#a86b08'),
  aire:'<path d="M286 76l4 11 11 4-11 4-4 11-4-11-11-4 11-4ZM34 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM214 54l2.500 7 7 2.500-7 2.500-2.500 7-2.500-7-7-2.500 7-2.500Z" fill="#fff" stroke="#c78a12" stroke-width="2" stroke-linejoin="round"/>'}),
 'boots-barrio':c=>({suela:'#ffffff',tacos:'#ff7fa8',cord:['#ffd23f','#ff6f91','#4aa8ff'],forma:CAPELLADA,mono:1,
  dentro:'<path d="'+TALON+'" fill="#ff6f91"/><g transform="translate(0 -9)"><path d="M78 170V152C74 132 92 116 116 112C142 108 152 122 176 124C192 126 198 138 196 152V170Z" fill="#4aa8ff"/><path d="M104 170V152C104 138 122 130 140 132C158 134 164 144 164 152V170Z" fill="#ffd23f"/><path d="M228 100C236 110 232 120 240 124C250 128 252 118 262 120C272 122 274 136 300 130L300 90L230 90Z" fill="#ff8a3d"/>'
   +'<path d="M206 118l10 9M206 127l10-9M212 138l9 7M212 145l9-7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M96 84l20 7M92 94l22 7" stroke="#fff" stroke-width="4.400" stroke-linecap="round"/><path d="M58 128c-7-8-16 1-7 9l9 7 7-10c6-10-6-15-9-6Z" fill="#fff"/>'+estrella(182,139,8.500,'#fff',0,.2)+'<circle cx="256" cy="140" r="4.500" fill="#fff"/><circle cx="270" cy="143" r="3.400" fill="#ffd23f"/><circle cx="240" cy="139" r="3.200" fill="#4aa8ff"/></g>',
  aire:'<path d="M250 150q1 12-3 16M180 152q1 9-2 13" stroke="#4aa8ff" stroke-width="5" stroke-linecap="round" fill="none"/>'})}
// o.color: el color real cuando el artículo no tiene uno (los gastados usan los de cada jugador). o.marca: el segundo color.
function botin(x,o={}){
 const c=x.look.color||o.color||'#34323c',D=(DISENO[x.id]||DISENO['boots-fuego'])(c,o.marca||'#f4efe4'),n='tb'+ ++serie,G=D.metal?[['0','#fff4b0'],['.3',c],['.52','#e9a51c'],['.68','#ffe07a'],['1','#c9800f']]:[['0',cla(c,.3)],['.42',c],['1',osc(c,.26)]]
 return '<svg class="ti-bot" viewBox="18 22 300 162" aria-hidden="true"><defs><clipPath id="'+n+'c"><path d="'+D.forma+'"/></clipPath><linearGradient id="'+n+'g" x1="0" y1="0" x2="0" y2="1">'+G.map(q=>'<stop offset="'+q[0]+'" stop-color="'+q[1]+'"/>').join('')+'</linearGradient><linearGradient id="'+n+'s" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#14203c" stop-opacity="0"/><stop offset="1" stop-color="#14203c" stop-opacity=".24"/></linearGradient></defs><g fill="none" stroke-linecap="round">'
  +TACOS.map(([a,b])=>taco(a,b-1,D.tacos)).join('')+'<g transform="matrix(1 0 0 .86 0 22.400)">'
  // lo de atrás del cuello: el hueco del pie
  +(D.forma===CAPELLADA?'<path d="M52 56C70 36 120 34 148 42L140 66L60 74Z" fill="'+osc(c,.62)+'" stroke="'+TINTA+'" stroke-width="5" stroke-linejoin="round"/><path d="M118 52C124 34 138 26 154 34L164 60L142 66Z" fill="'+osc(D.metal?'#22304a':c,.12)+'" stroke="'+TINTA+'" stroke-width="5" stroke-linejoin="round"/>':'')
  +'<path d="'+D.forma+'" fill="url(#'+n+'g)"/><g clip-path="url(#'+n+'c)">'+D.dentro+'<path d="'+D.forma+'" fill="url(#'+n+'s)"/><path d="M226 104C250 108 272 110 284 122C270 119 248 116 228 113Z" fill="#fff" opacity=".62"/><path d="M58 66C56 84 52 96 49 112" stroke="#fff" stroke-width="5" opacity=".42"/><path d="M84 68C100 74 114 72 124 66" stroke="#fff" stroke-width="4" opacity=".34"/></g><path d="'+D.forma+'" stroke="'+TINTA+'" stroke-width="5.400" stroke-linejoin="round"/>'
  +'<path d="'+SUELA+'" fill="'+D.suela+'" stroke="'+TINTA+'" stroke-width="5" stroke-linejoin="round"/><path d="M52 150C80 156 104 152 130 149C172 146 214 153 250 152C270 151 282 148 290 142" stroke="#ffffff" opacity="'+(FIG.claridad(D.suela)>.6?.9:.34)+'" stroke-width="3.400"/>'+(FIG.claridad(D.suela)>.6?'<path d="M58 160C90 162 112 154 132 152C170 152 200 160 240 160C262 160 280 158 290 151" stroke="#8fa9c4" opacity=".7" stroke-width="3.400"/>':'')
  +(D.fuera||'')+cordon(D.cord,D.mono)+(D.punta||'')+(D.aire||'')+'</g></g></svg>'}

// ---- Pelotas: polígonos sobre una esfera de radio 1, girados y proyectados.
const nor=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)},en=(a,b,t)=>nor(a.map((x,i)=>x+(b[i]-x)*t)),cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pun=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const F5=(1+Math.sqrt(5))/2,ICO=[[0,1,F5],[0,-1,F5],[0,1,-F5],[0,-1,-F5],[1,F5,0],[-1,F5,0],[1,-F5,0],[-1,-F5,0],[F5,0,1],[F5,0,-1],[-F5,0,1],[-F5,0,-1]].map(nor)
const VEC=ICO.map(v=>ICO.map((w,i)=>[pun(v,w),i]).filter(q=>q[0]>.3&&q[0]<.99).map(q=>q[1])),CARAS=[];for(let i=0;i<12;i++)for(const j of VEC[i])for(const k of VEC[j])if(i<j&&j<k&&VEC[k].includes(i))CARAS.push([i,j,k])
const base=v=>{const a=Math.abs(v[1])<.9?[0,1,0]:[1,0,0],e=nor(cruz(a,v));return [e,cruz(v,e)]},punto=(v,r,t)=>{const [e,f]=base(v);return nor(v.map((x,i)=>x*Math.cos(r)+(e[i]*Math.cos(t)+f[i]*Math.sin(t))*Math.sin(r)))}
const ordena=(v,L)=>{const [e,f]=base(v);return L.map(p=>[Math.atan2(pun(p,f),pun(p,e)),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])}
// Cada lado se reparte en tramos para que siga la curva de la esfera.
const lados=(L,n=5)=>L.flatMap((p,i)=>Array.from({length:n},(_,k)=>en(p,L[(i+1)%L.length],k/n)))
const PENTA=ICO.map((v,i)=>lados(ordena(v,VEC[i].map(j=>nor(v.map((x,k)=>x*2+ICO[j][k])))))),HEXA=CARAS.map(c=>{const L=[];for(const a of c)for(const b of c)if(a!==b)L.push(nor(ICO[a].map((x,k)=>x*2+ICO[b][k])));return lados(ordena(nor(ICO[c[0]].map((x,k)=>x+ICO[c[1]][k]+ICO[c[2]][k])),L))}),CENTRO=CARAS.map(c=>nor(ICO[c[0]].map((x,k)=>x+ICO[c[1]][k]+ICO[c[2]][k])))
const astro=(v,R,q,n=5,a=0)=>lados(Array.from({length:n*2},(_,i)=>punto(v,i%2?q:R,a+i*Math.PI/n)),3),disco=(v,r,n=14)=>Array.from({length:n},(_,i)=>punto(v,r,i*2*Math.PI/n)),arco=(a,b,n=10)=>Array.from({length:n+1},(_,i)=>en(a,b,i/n))
// Tres franjas por cada una de las seis caras, como las pelotas de gajos.
const GAJOS=[];for(let e=0;e<3;e++)for(const s of [-1,1])for(let k=0;k<3;k++){const P=(u,w)=>{const p=[0,0,0];p[e]=s;p[(e+1)%3]=Math.tan(u*Math.PI/4);p[(e+2)%3]=Math.tan(w*Math.PI/4);return nor(p)},a=-1+k*2/3,b=a+2/3,L=[];for(let i=0;i<7;i++)L.push(P(a+(b-a)*i/7,-1));for(let i=0;i<8;i++)L.push(P(b,-1+i/4));for(let i=0;i<7;i++)L.push(P(b-(b-a)*i/7,1));for(let i=0;i<8;i++)L.push(P(a,1-i/4));GAJOS.push({k,p:L})}
const memo={}
// Piezas de cada pelota: {p puntos, f color, s costura, w ancho, l línea abierta, d guiones}
const PELOTAS={
 'ball-clasica':({base:b,mark:m})=>[...HEXA.map(p=>({p,f:b,s:'#8ea0ad',w:.028})),...PENTA.map(p=>({p,f:m,s:m,w:.05}))],
 'ball-trapo':({base:b,mark:m})=>[...HEXA.map((p,i)=>({p,f:['#6fb3cf',b,cla(b,.45),'#e8836b',b,'#f2c552',cla(b,.3)][i*3%7],s:mez(b,m,.5),w:.03})),...PENTA.map((p,i)=>({p,f:[cla(b,.45),'#7fbf9a',b][i%3],s:mez(b,m,.5),w:.03})),
   ...[[.15,1,.2],[1,.1,-.25],[.5,-.3,1]].flatMap(q=>{const v=nor(q),L=disco(v,Math.PI/2,40),l=[...L,L[0]];return [{p:l,l:1,s:osc(m,.3),w:.115},{p:l,l:1,s:cla(b,.35),w:.07},{p:l,l:1,s:mez(b,m,.55),w:.07,d:[.03,.05]}]}),{p:disco(nor([.55,.42,.72]),.13),f:cla(b,.35),s:osc(m,.3),w:.035},{p:arco(nor([.55,.42,.72]),nor([.75,.66,.45]),6),l:1,s:osc(m,.3),w:.1},{p:arco(nor([.55,.42,.72]),nor([.75,.66,.45]),6),l:1,s:cla(b,.35),w:.058}],
 'ball-naranja':({base:b,mark:m})=>GAJOS.map(q=>({p:q.p,f:q.k===1?cla(b,.3):b,s:m,w:.04})),
 'ball-final':({base:b,mark:m})=>[...HEXA.map((p,i)=>({p,f:i%2?b:mez(b,'#f0a91c',.5),s:'#b87a10',w:.026})),...PENTA.map(p=>({p,f:cla(b,.35),s:'#b87a10',w:.026})),...ICO.map((v,i)=>({p:astro(v,.4,.17,5,i),f:m,s:'#fff4c0',w:.034})),...CENTRO.map(v=>({p:disco(v,.055,8),f:'#fff6d0'}))],
 'ball-remendada':({base:b,mark:m})=>{const v=nor([.34,.1,.95]),q=[.5,2.1,3.6,5.2].map(t=>punto(v,.46,t)),L=lados(q,6);return [...HEXA.map((p,i)=>({p,f:[b,cla(b,.2),mez(b,m,.13)][i%3],s:m,w:.034})),...PENTA.map(p=>({p,f:m,s:m,w:.04})),{p:L,f:'#7fd0ee',s:TINTA,w:.05},...[.3,.7].flatMap(t=>[{p:arco(en(q[0],q[1],t),en(q[3],q[2],t),6),l:1,s:'#ffffffc0',w:.05},{p:arco(en(q[1],q[2],t),en(q[0],q[3],t),6),l:1,s:'#3f8fc0a0',w:.04}]),...L.filter((_,i)=>i%2).map(p=>({p:arco(en(p,v,-.2),en(p,v,.22),3),l:1,s:'#fff8e0',w:.05})),{p:arco(nor([-.75,-.5,.5]),nor([-.35,-.72,.6]),8),l:1,s:'#fff0cf',w:.045,d:[.07,.06]}]},
 'ball-farol':({base:b,mark:m})=>[...HEXA.map(p=>({p,f:b,s:'#9fc3dc',w:.022})),...PENTA.map(p=>({p,f:cla(b,.5),s:'#9fc3dc',w:.022})),...CENTRO.map((v,i)=>({p:astro(v,.33,.1,4,i*1.3),f:i%2?m:mez(m,'#3f86ff',.45),s:m,w:.02})),...ICO.flatMap(v=>[{p:disco(v,.17),f:'#ffe89a'},{p:disco(v,.095),f:'#ffffff'}])]}
const nueva=x=>({...PELOTAS['ball-clasica'](x.look)}),piezas=x=>memo[x.id]||=Object.values(PELOTAS[x.id]?.(x.look)||nueva(x))
function pelota(g,X,Y,r,x,giro=0,o={}){
 const ca=Math.cos(giro),sa=Math.sin(giro),ti=.42,ct=Math.cos(ti),st=Math.sin(ti),ro=-.3,cr=Math.cos(ro),sr=Math.sin(ro),T=p=>{let a=p[0]*ca+p[2]*sa,c=-p[0]*sa+p[2]*ca,b=p[1];[b,c]=[b*ct-c*st,b*st+c*ct];[a,b]=[a*cr-b*sr,a*sr+b*cr];return [a,-b,c]}
 g.save();g.translate(X,Y)
 if(o.sombra!==false){const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#12324070');q.addColorStop(.6,'#12324040');q.addColorStop(1,'#12324000');g.save();g.translate(0,r*1.04);g.scale(r*1.1,r*.2);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}
 if(x.id==='ball-farol'){const q=g.createRadialGradient(0,0,r*.9,0,0,r*1.45);q.addColorStop(0,'#fff6b8c0');q.addColorStop(1,'#fff6b800');g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.45,0,7);g.fill()}
 g.save();g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=x.look.base;g.fill();g.clip();g.lineJoin='round'
 for(const z of piezas(x)){const Q=z.p.map(T);if(!Q.some(p=>p[2]>0))continue;g.beginPath()
  if(z.l){let va=false;for(const p of Q){if(p[2]<0){va=false;continue}va?g.lineTo(p[0]*r,p[1]*r):g.moveTo(p[0]*r,p[1]*r);va=true}g.lineCap=z.d?'butt':'round'}
  else{Q.forEach((p,i)=>{const n=p[2]<0?1.03/(Math.hypot(p[0],p[1])||1):1;i?g.lineTo(p[0]*r*n,p[1]*r*n):g.moveTo(p[0]*r*n,p[1]*r*n)});g.closePath();g.fillStyle=z.f;g.fill()}
  if(z.s){g.strokeStyle=z.s;g.lineWidth=z.w*r;if(z.d)g.setLineDash(z.d.map(v=>v*r));g.stroke();if(z.d)g.setLineDash([])}}
 // volumen: luz arriba a la izquierda, sombra propia y rebote del pasto
 let q=g.createRadialGradient(-r*.36,-r*.42,r*.1,-r*.1,-r*.12,r*1.16);q.addColorStop(0,'#ffffff66');q.addColorStop(.3,'#ffffff12');q.addColorStop(.58,'#1a2a5000');q.addColorStop(.86,'#1a2a504d');q.addColorStop(1,'#1a2a5099');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)
 q=g.createRadialGradient(r*.3,r*.98,0,r*.3,r*.98,r*.62);q.addColorStop(0,'#e4ffc866');q.addColorStop(1,'#e4ffc800');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)
 if(x.id!=='ball-trapo'){g.fillStyle='#ffffffb0';g.beginPath();g.ellipse(-r*.42,-r*.5,r*.2,r*.1,-.75,0,7);g.fill()}
 g.restore();g.strokeStyle=TINTA;g.lineWidth=Math.max(1.4,r*.05);g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.restore()}
return Object.freeze({botin,pelota,BOTINES:Object.keys(DISENO),PELOTAS:Object.keys(PELOTAS)})
})()
