import {topos} from './topos.js';
import {entropy} from './entropia.js';
import {structures} from './estructuras.js';
import {strategies} from './estrategias.js';
export const catalogue={...topos,...entropy,...structures,...strategies};

// Cada caso fija todos los controles. Siempre se puede volver al estado del artículo.
const presets={
 kernel:[['Rango dos',12],['Colapso',0],['Inversión',-12]],
 glue:[['Por encima',6],['Coincidencia',0],['Por debajo',-6]],
 cycle:[['Exceso',1],['Cierre',-1],['Déficit',-3]],
 binary:[['Certeza',0],['Sesgo',31],['Equilibrio',50],['Simetría',69]],
 channel:[['Copia',0],['Ruido',18],['Independencia',50],['Inversión',100]],
 markov:[['Sin salto',0],['Convergencia',16],['Filas iguales',75],['Oscilación',100]],
 qubit:[['Ejes alineados',100,0],['Ejes a 90°',100,90],['Estado mixto',81,57],['Centro',0,90]],
 bell:[['Producto',0],['Entrelazado',20],['Bell',50],['Otro producto',100]],
 conditional:[['Grupo sin masa',0,50],['Dos mitades',50,50],['Reparto desigual',64,37],['Un solo grupo',100,50]],
 blocktrace:[['Mismo estado',60,100],['A dividido',60,50],['Bloque sin masa',0,50]],
 primitive:[['Bloques puros',45,100,100],['Mezclas',45,16,50],['Máxima entropía',50,50,50],['Solo A',100,50,50]],
 strategy:[['A poco probable',60],['Empate',100],['Salida temprana',150],['A segura',300]]
};
for(const [name,series] of Object.entries(presets)){
 catalogue[name].cases=series.map(([label,...values])=>({label,values}));
}
