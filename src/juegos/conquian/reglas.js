// Combinaciones del Conquián. Funciones puras.

import { INDICES, palo, indice } from '../../nucleo/baraja.js';

// Lugar en el orden as-2-3-4-5-6-7-sota-caballo-rey
export function posicion(id) {
  return INDICES.indexOf(indice(id));
}

export function ordenar(cartas) {
  return [...cartas].sort((a, b) => posicion(a) - posicion(b) || palo(a).localeCompare(palo(b)));
}

// Tercia, cuarteto o corrida de 3 o más del mismo palo, sin dar la vuelta
export function esCombinacion(cartas) {
  if (cartas.length < 3) {
    return false;
  }

  if (new Set(cartas.map(indice)).size === 1) {
    return cartas.length <= 4;
  }

  if (new Set(cartas.map(palo)).size !== 1) {
    return false;
  }

  const orden = cartas.map(posicion).sort((a, b) => a - b);

  return orden.every((lugar, i) => i === 0 || lugar === orden[i - 1] + 1);
}

function subconjuntos(cartas) {
  const todos = [];

  for (let mascara = 1; mascara < 1 << cartas.length; mascara++) {
    todos.push(cartas.filter((_, i) => mascara & (1 << i)));
  }

  return todos;
}

// Reparte todas las cartas en combinaciones válidas, o devuelve null
export function particion(cartas) {
  if (cartas.length === 0) {
    return [];
  }

  const [primera, ...resto] = ordenar(cartas);

  // Solo puede ir con cartas de su rango o de su palo
  const afines = resto.filter((id) => indice(id) === indice(primera) || palo(id) === palo(primera));

  for (const grupo of subconjuntos(afines)) {
    const combinacion = [primera, ...grupo];

    if (!esCombinacion(combinacion)) {
      continue;
    }

    const demas = particion(resto.filter((id) => !grupo.includes(id)));

    if (demas) {
      return [ordenar(combinacion), ...demas];
    }
  }

  return null;
}

// La carta central cabe en lo bajado sin poner cartas de la mano
export function cabeDirecto(bajadas, central) {
  return Boolean(central) && particion([...bajadas.flat(), central]) !== null;
}

// Al acabarse el tiempo se descarta la carta más alta
export function cartaMasAlta(mano) {
  return ordenar(mano).at(-1);
}
