// Reglas puras de la brisca: fuerza, puntos, baza y cambio de triunfo

import { palo, indice } from '../../nucleo/baraja.js';

// De mayor a menor fuerza
export const ORDEN = [1, 3, 12, 11, 10, 7, 6, 5, 4, 2];

// Puntos de las cartas que valen algo; el resto vale cero
const PUNTOS = {
  1: 11,
  3: 10,
  12: 4,
  11: 3,
  10: 2,
};

// Triunfos que se pueden tomar con el siete
const ALTOS = [1, 3, 12, 11, 10];

// Triunfos que se pueden tomar con el dos
const BAJOS = [4, 5, 6, 7];

export function puntos(id) {
  return PUNTOS[indice(id)] ?? 0;
}

export function fuerza(id) {
  return ORDEN.length - ORDEN.indexOf(indice(id));
}

export function sumar(cartas) {
  return cartas.reduce((suma, id) => suma + puntos(id), 0);
}

// Devuelve la posición, dentro de la baza, de la carta que gana
export function ganadorBaza(cartas, paloTriunfo) {
  const salida = palo(cartas[0]);
  const hayTriunfo = cartas.some((id) => palo(id) === paloTriunfo);
  const paloGanador = hayTriunfo ? paloTriunfo : salida;
  let mejor = -1;

  cartas.forEach((id, i) => {
    if (palo(id) !== paloGanador) {
      return;
    }

    if (mejor === -1 || fuerza(id) > fuerza(cartas[mejor])) {
      mejor = i;
    }
  });

  return mejor;
}

// Carta de la mano que se cambia por el triunfo descubierto, o null
export function cartaDeCambio(mano, triunfo) {
  if (!triunfo) {
    return null;
  }

  const paloTriunfo = palo(triunfo);
  const descubierta = indice(triunfo);
  const siete = mano.find((id) => palo(id) === paloTriunfo && indice(id) === 7);
  const dos = mano.find((id) => palo(id) === paloTriunfo && indice(id) === 2);

  if (siete && ALTOS.includes(descubierta)) {
    return siete;
  }

  if (dos && BAJOS.includes(descubierta)) {
    return dos;
  }

  return null;
}

// La que menos se pierde: no triunfo, menos puntos, menos fuerza
export function cartaMasBaja(mano, paloTriunfo) {
  const costo = (id) => [palo(id) === paloTriunfo ? 1 : 0, puntos(id), fuerza(id)];

  return [...mano].sort((a, b) => {
    const [x, y] = [costo(a), costo(b)];

    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  })[0];
}
