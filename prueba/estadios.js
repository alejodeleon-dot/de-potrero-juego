'use strict'
// Catálogo de estadios de la ciudad clásica. Elegir un modelo es solo estético: pide obras ya hechas, no cobra y no cambia lugares, público ni monedas.
// Estadios.LISTA: [{id,nombre,texto,lujo,pide}]. Estadios.de(club): {id,nombre,capacidad,lujo,texto} del que se ve hoy. Estadios.puede(club,id): si ya alcanzan las obras.
// Los dibujos salen de arte/ciudad2/estadios2.py (capa estadio_<id>); 'clasico' es el de siempre, que crece por etapas.
const Estadios=(()=>{
const LISTA=Object.freeze([
 {id:'clasico',nombre:'El de siempre',corto:'El de siempre',texto:'Crece con cada obra del club.',lujo:0,pide:0},
 {id:'argentino',nombre:'Estadio Argentino',corto:'Argentino',texto:'Hormigón, popular parada y trapos.',lujo:2,pide:7},
 {id:'radial',nombre:'Arena Radial',corto:'Radial',texto:'Costillas de acero sobre un óvalo.',lujo:3,pide:10},
 {id:'retractil',nombre:'Techo Corredizo',corto:'Corredizo',texto:'Dos arcos y un techo que se abre.',lujo:4,pide:13},
 {id:'envolvente',nombre:'Arena Envolvente',corto:'Envolvente',texto:'Una sola piel de paños inflados.',lujo:4,pide:15},
 {id:'coliseo',nombre:'El Coliseo',corto:'Coliseo',texto:'Tres bandejas entre cuatro torres.',lujo:4,pide:17},
 {id:'cristal',nombre:'Estadio de Cristal',corto:'Cristal',texto:'Vidrio facetado que brilla de lejos.',lujo:5,pide:19},
 {id:'internacional',nombre:'Gran Internacional',corto:'Internacional',texto:'Una corona de carpas y mástiles.',lujo:5,pide:21}])
const por=id=>LISTA.find(m=>m.id===id)
const hechas=c=>Object.keys(Barrio.PARTS).reduce((n,k)=>n+Math.min(Barrio.PARTS[k],c?.ground?.[k]|0),0),total=()=>Object.values(Barrio.PARTS).reduce((a,b)=>a+b,0)
const puede=(c,id)=>{const m=por(id);return!!m&&hechas(c)>=m.pide},faltan=(c,id)=>Math.max(0,(por(id)?.pide??99)-hechas(c))
// Si el guardado trae un modelo desconocido o que todavía no corresponde, se ve el de siempre.
const modelo=c=>{const id=c?.estadio?.modelo;return id&&puede(c,id)?id:'clasico'}
// Cada modelo tiene su lujo; el de siempre va de 0 a 3 con las obras. Es un dato de vidriera: la economía no lo lee.
const lujo=(c,id)=>por(id)?.lujo||Math.floor(hechas(c)/total()*3+1e-9)
const ETAPA=[['El Potrero','La canchita donde empezó todo.'],['Estadio del Barrio','La casa del club, cada vez más grande.'],['Estadio del Club','El orgullo de todo el barrio.']]
function de(c,id=modelo(c)){const m=por(id)||LISTA[0],e=ETAPA[Clasico.etapa(c?.ground||{})],s=m.id==='clasico';return{id:m.id,nombre:s?e[0]:m.nombre,capacidad:Barrio.lugares(c?.ground||{}),lujo:lujo(c,m.id),texto:s?e[1]:m.texto}}
// Devuelve una copia del club con el modelo elegido, o null si no se puede. 'clasico' no ocupa lugar en el guardado.
function elegir(c,id){if(!c||!puede(c,id))return null;const q={...c};if(id==='clasico')delete q.estadio;else q.estadio={modelo:id};return q}
const limpia=x=>{const id=x&&typeof x==='object'&&typeof x.modelo==='string'&&x.modelo;return id&&id!=='clasico'&&por(id)?{modelo:id}:null}
// Nombre de la capa y miniatura. Sin dibujo de ese modelo devuelve el de la etapa.
const capa=c=>{const id=modelo(c);return id==='clasico'?'estadio_'+Clasico.etapa(c?.ground||{}):'estadio_'+id}
const foto=(c,modo='v')=>typeof Ciudad2Arte==='undefined'?'':Ciudad2Arte['35c_'+modo+'_'+capa(c)]||Ciudad2Arte['35c_'+modo+'_estadio_'+Clasico.etapa(c?.ground||{})]||''
return Object.freeze({LISTA,por,puede,faltan,modelo,lujo,de,elegir,limpia,capa,foto,hechas})
})()
