// Reglas de la brisca. Funciones puras: el monitor es el único que las aplica.

import { nuevaBaraja, barajar, palo } from '../../nucleo/baraja.js';
import { ganadorBaza, cartaDeCambio, cartaMasBaja, sumar } from './reglas.js';
import { CARTAS_EN_MANO, CARTA_QUITADA_CON_TRES, TIEMPOS } from './config.js';
import { buscar, bando, lados, darTurno, programar, anotar, unicoMayor } from '../mesa.js';

// Textos de error que ve el jugador
export const ERRORES = {
  fase: 'Eso no se puede hacer ahora',
  turno: 'No es tu turno',
  carta: 'Esa carta no está en tu mano',
  cambio: 'Ahora no puedes cambiar el triunfo',
};

function turnoDeBaza(estado, indice, ahora) {
  estado.fase = 'baza';
  darTurno(estado, indice, ahora, TIEMPOS.turno);
}

function baraja(cuantos) {
  const cartas = nuevaBaraja();

  return cuantos === 3 ? cartas.filter((id) => id !== CARTA_QUITADA_CON_TRES) : cartas;
}

// Un reparto completo de la baraja
export function nuevaMano(estado, ahora, azar) {
  const cuantos = estado.jugadores.length;
  const bandos = lados(estado);

  estado.numeroJuego += 1;
  estado.repartidor = estado.repartidor === null ? cuantos - 1 : (estado.repartidor + 1) % cuantos;
  estado.mazo = barajar(baraja(cuantos), azar);
  estado.capturas = Array.from({ length: bandos }, () => []);
  estado.bazas = Array(bandos).fill(0);
  estado.baza = [];
  estado.ganadorBaza = null;
  estado.resultado = null;

  for (const jugador of estado.jugadores) {
    jugador.mano = [];
  }

  const salida = (estado.repartidor + 1) % cuantos;

  // Una carta a la vez, empezando por quien sale
  for (let vuelta = 0; vuelta < CARTAS_EN_MANO; vuelta++) {
    for (let k = 0; k < cuantos; k++) {
      estado.jugadores[(salida + k) % cuantos].mano.push(estado.mazo.pop());
    }
  }

  estado.triunfo = estado.mazo.pop();
  estado.paloTriunfo = palo(estado.triunfo);
  turnoDeBaza(estado, salida, ahora);
}

function cerrarBaza(estado, ahora) {
  const cartas = estado.baza.map((jugada) => jugada.carta);
  const ganador = estado.baza[ganadorBaza(cartas, estado.paloTriunfo)].jugador;
  const lado = bando(estado, ganador);
  const puedeCambiar = cartaDeCambio(estado.jugadores[ganador].mano, estado.triunfo);

  estado.capturas[lado].push(...cartas);
  estado.bazas[lado] += 1;
  estado.ganadorBaza = ganador;
  estado.fase = 'recoger';
  estado.turno = null;
  programar(estado, ahora, puedeCambiar ? TIEMPOS.recogerCambio : TIEMPOS.recoger);
}

// Roba primero el ganador; la carta de triunfo es la última del mazo
function robar(estado) {
  const cuantos = estado.jugadores.length;

  if (estado.mazo.length === 0 && !estado.triunfo) {
    return;
  }

  for (let k = 0; k < cuantos; k++) {
    const jugador = estado.jugadores[(estado.ganadorBaza + k) % cuantos];

    if (estado.mazo.length > 0) {
      jugador.mano.push(estado.mazo.pop());
    } else {
      jugador.mano.push(estado.triunfo);
      estado.triunfo = null;
    }
  }
}

function recoger(estado, ahora) {
  const ganador = estado.ganadorBaza;

  robar(estado);
  estado.baza = [];
  estado.ganadorBaza = null;

  if (estado.jugadores.every((jugador) => jugador.mano.length === 0)) {
    const puntos = estado.capturas.map(sumar);

    // Empate en el primer lugar anula el juego
    anotar(estado, unicoMayor(puntos), puntos, ahora, TIEMPOS.final);
    return;
  }

  turnoDeBaza(estado, ganador, ahora);
}

function jugar(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);

  if (estado.fase !== 'baza') {
    return ERRORES.fase;
  }

  if (indice !== estado.turno) {
    return ERRORES.turno;
  }

  const mano = estado.jugadores[indice].mano;
  const posicion = mano.indexOf(accion.carta);

  if (posicion === -1) {
    return ERRORES.carta;
  }

  mano.splice(posicion, 1);
  estado.baza.push({ jugador: indice, carta: accion.carta });

  if (estado.baza.length === estado.jugadores.length) {
    cerrarBaza(estado, ahora);
    return null;
  }

  turnoDeBaza(estado, (indice + 1) % estado.jugadores.length, ahora);

  return null;
}

function cambiar(estado, accion) {
  const indice = buscar(estado, accion.id);

  if (estado.fase !== 'recoger' || indice !== estado.ganadorBaza) {
    return ERRORES.cambio;
  }

  const mano = estado.jugadores[indice].mano;
  const carta = cartaDeCambio(mano, estado.triunfo);

  if (!carta) {
    return ERRORES.cambio;
  }

  mano[mano.indexOf(carta)] = estado.triunfo;
  estado.triunfo = carta;

  return null;
}

export const acciones = {
  jugar,
  cambiar,
};

export function tiempo(estado, ahora) {
  if (estado.fase === 'baza') {
    const jugador = estado.jugadores[estado.turno];
    const carta = cartaMasBaja(jugador.mano, estado.paloTriunfo);

    return jugar(estado, { id: jugador.id, carta }, ahora);
  }

  if (estado.fase === 'recoger') {
    recoger(estado, ahora);
  }

  return null;
}

// Mazo y capturas no salen del monitor: solo cuántas quedan
export function publico(estado, yo) {
  const ganoBaza = estado.fase === 'recoger' && yo !== -1 && yo === estado.ganadorBaza;
  const puedeCambiar = ganoBaza && Boolean(cartaDeCambio(estado.jugadores[yo].mano, estado.triunfo));

  return {
    mazo: estado.mazo.length,
    triunfo: estado.triunfo,
    paloTriunfo: estado.paloTriunfo,
    baza: structuredClone(estado.baza),
    ganadorBaza: estado.ganadorBaza,
    bazas: [...estado.bazas],
    puedeCambiar,
  };
}
