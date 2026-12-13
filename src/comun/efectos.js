// Sonidos y vibración según lo que cambió en la mesa

import { sonar, vibrar } from './sonido.js';
import { bando } from '../juegos/mesa.js';

// Cartas a la vista: en mano, en la baza, bajadas y la central
function cartasEnMesa(estado) {
  const manos = estado.jugadores.reduce((suma, jugador) => suma + jugador.cartas, 0);
  const baza = estado.baza?.length ?? 0;
  const bajadas = estado.bajadas?.flat(2).length ?? 0;

  return `${manos}-${baza}-${bajadas}-${estado.central ?? ''}`;
}

export function efectos(anterior, actual, rol) {
  // El monitor comparte bocinas con el proyector: solo suena uno
  if (!anterior || !actual || rol === 'monitor' || actual.fase === 'lobby') {
    return;
  }

  if (cartasEnMesa(actual) !== cartasEnMesa(anterior)) {
    sonar('carta');
  }

  if (rol === 'jugador' && actual.turno === actual.yo && anterior.turno !== actual.yo) {
    sonar('turno');
    vibrar();
  }

  if (actual.fase !== 'final' || anterior.fase === 'final') {
    return;
  }

  const ganador = actual.resultado.ganador;

  if (rol === 'proyector' || ganador === null) {
    sonar('ficha');
  } else if (ganador === bando(actual, actual.yo)) {
    sonar('gana');
  } else {
    sonar('pierde');
  }
}
