'use strict'
// Copas en tres metales, monedas, billetes, estrella de fama y medallas, ya dibujados. Un solo nombre global: Metal.
// Salen de arte/trofeos3d. Metal.copa('barrio',1,{alto:150}) y Metal.ico('moneda',18) devuelven la imagen lista para insertar.
const Metal=(()=>{
// Cada dirección va escrita entera: el armado solo publica (y mete en el archivo único) las imágenes que encuentra nombradas.
const LISTA={barrio_1:['assets/trofeos/barrio_1.webp',286,560],barrio_1_m:['assets/trofeos/barrio_1_m.webp',69,132],barrio_2:['assets/trofeos/barrio_2.webp',286,560],barrio_2_m:['assets/trofeos/barrio_2_m.webp',69,132],barrio_3:['assets/trofeos/barrio_3.webp',286,560],barrio_3_m:['assets/trofeos/barrio_3_m.webp',69,132],ciudad_1:['assets/trofeos/ciudad_1.webp',467,560],ciudad_1_m:['assets/trofeos/ciudad_1_m.webp',111,132],ciudad_2:['assets/trofeos/ciudad_2.webp',467,560],ciudad_2_m:['assets/trofeos/ciudad_2_m.webp',111,132],ciudad_3:['assets/trofeos/ciudad_3.webp',467,560],ciudad_3_m:['assets/trofeos/ciudad_3_m.webp',111,132],nacional_1:['assets/trofeos/nacional_1.webp',446,560],nacional_1_m:['assets/trofeos/nacional_1_m.webp',106,132],nacional_2:['assets/trofeos/nacional_2.webp',446,560],nacional_2_m:['assets/trofeos/nacional_2_m.webp',106,132],nacional_3:['assets/trofeos/nacional_3.webp',446,560],nacional_3_m:['assets/trofeos/nacional_3_m.webp',106,132],potrero_1:['assets/trofeos/potrero_1.webp',511,560],potrero_1_m:['assets/trofeos/potrero_1_m.webp',121,132],potrero_2:['assets/trofeos/potrero_2.webp',511,560],potrero_2_m:['assets/trofeos/potrero_2_m.webp',121,132],potrero_3:['assets/trofeos/potrero_3.webp',511,560],potrero_3_m:['assets/trofeos/potrero_3_m.webp',121,132],billetes:['assets/dinero/billetes.webp',372,256],billetes_m:['assets/dinero/billetes_m.webp',104,72],estrella:['assets/dinero/estrella.webp',263,256],estrella_m:['assets/dinero/estrella_m.webp',74,72],fajo:['assets/dinero/fajo.webp',294,256],medalla_1:['assets/dinero/medalla_1.webp',161,256],medalla_2:['assets/dinero/medalla_2.webp',161,256],medalla_3:['assets/dinero/medalla_3.webp',161,256],moneda:['assets/dinero/moneda.webp',248,256],moneda_m:['assets/dinero/moneda_m.webp',72,72],monton:['assets/dinero/monton.webp',244,256]}
const COPAS={potrero:'Copa del Potrero',barrio:'Copa del Barrio',ciudad:'Copa de la Ciudad',nacional:'Copa Nacional'},PUESTOS={1:'campeón',2:'subcampeón',3:'tercer puesto'}
const limpio=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
// Hasta 44 de alto va la versión chica, si existe.
function img(id,alto,clase,alt,chica){
 const k=(chica??alto<=44)&&LISTA[id+'_m']?id+'_m':id,t=LISTA[k];if(!t)return ''
 return `<img src="${t[0]}"${clase?` class="${limpio(clase)}"`:''} width="${Math.round(t[1]*alto/t[2])}" height="${alto}" alt="${limpio(alt||'')}" draggable="false">`
}
const copa=(id,puesto=1,{alto=160,clase='',chica,alt}={})=>{const i=COPAS[id]?id:'potrero',n=PUESTOS[puesto]?+puesto:1;return img(i+'_'+n,alto,clase,alt??COPAS[i]+', '+PUESTOS[n],chica)}
const ico=(nombre,alto=24,clase='')=>img(nombre,alto,clase,'')
return {LISTA,copa,ico}
})()
