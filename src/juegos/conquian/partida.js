// Reglas del Conquián. Funciones puras: el monitor es el único que las aplica.

import { nuevaBaraja, barajar } from '../../nucleo/baraja.js';
import { particion, cabeDirecto, cartaMasAlta } from './reglas.js';
import { CARTAS_INICIALES, CARTAS_PARA_GANAR, TIEMPOS } from './config.js';
import { buscar, darTurno, programar, anotar } from '../mesa.js';

// Textos de error que ve el jugador
export const ERRORES = {
  fase: 'Eso no se puede hacer ahora',
  turno: 'No es tu turno',
  carta: 'Esa carta no está en tu mano',
  pase: 'Ya elegiste la carta para tu vecino',
  combinacion: 'Con esas cartas no se forma una combinación válida',
  forzar: 'Esa carta no cabe directo en sus combinaciones',
};

function bajadas(jugador) {
  return jugador.bajadas.flat().length;
}

function siguienteDe(estado, indice) {
  return (indice + 1) % estado.jugadores.length;
}

export function nuevaMano(estado, ahora, azar) {
  const cuantos = estado.jugadores.length;

  estado.numeroJuego += 1;
  estado.repartidor = estado.repartidor === null ? cuantos - 1 : (estado.repartidor + 1) % cuantos;
  estado.mazo = barajar(nuevaBaraja(), azar);
  estado.central = null;
  estado.origen = null;
  estado.rechazos = 0;
  estado.descartes = [];
  estado.resultado = null;

  for (const jugador of estado.jugadores) {
    jugador.mano = [];
    jugador.bajadas = [];
    jugador.pase = null;
  }

  const salida = siguienteDe(estado, estado.repartidor);

  // Una carta a la vez, empezando por quien sale
  for (let vuelta = 0; vuelta < CARTAS_INICIALES; vuelta++) {
    for (let k = 0; k < cuantos; k++) {
      estado.jugadores[(salida + k) % cuantos].mano.push(estado.mazo.pop());
    }
  }

  estado.fase = 'cambio';
  estado.turno = null;
  programar(estado, ahora, TIEMPOS.cambio);
}

function terminarMano(estado, ganador, ahora) {
  const puntos = estado.jugadores.map(bajadas);

  anotar(estado, ganador, puntos, ahora, TIEMPOS.final);
}

// origen: inicial es la primera carta, propia la que volteó él, previa la que dejó otro
function voltear(estado, indice, origen, ahora) {
  // Sin mazo y sin salida la mano queda en tablas
  if (estado.mazo.length === 0) {
    terminarMano(estado, null, ahora);
    return;
  }

  estado.central = estado.mazo.pop();
  estado.origen = origen;
  estado.fase = 'turno';
  darTurno(estado, indice, ahora, TIEMPOS.turno);
}

function completarCambio(estado, ahora) {
  const jugadores = estado.jugadores;

  // Quien no eligió a tiempo pasa su primera carta
  for (const jugador of jugadores) {
    jugador.pase = jugador.pase ?? jugador.mano.shift();
  }

  jugadores.forEach((jugador, i) => {
    jugadores[siguienteDe(estado, i)].mano.push(jugador.pase);
  });

  for (const jugador of jugadores) {
    jugador.pase = null;
  }

  estado.rechazos = 0;
  voltear(estado, siguienteDe(estado, estado.repartidor), 'inicial', ahora);
}

// Después de tomar: gana con nueve bajadas o descarta para pagar
function despuesDeTomar(estado, indice, ahora) {
  estado.central = null;
  estado.origen = null;

  if (bajadas(estado.jugadores[indice]) === CARTAS_PARA_GANAR) {
    terminarMano(estado, indice, ahora);
    return;
  }

  estado.fase = 'descarte';
  darTurno(estado, indice, ahora, TIEMPOS.turno);
}

// Acciones

function cambioInicial(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);
  const jugador = estado.jugadores[indice];

  if (estado.fase !== 'cambio' || !jugador) {
    return ERRORES.fase;
  }

  if (jugador.pase) {
    return ERRORES.pase;
  }

  const posicion = jugador.mano.indexOf(accion.carta);

  if (posicion === -1) {
    return ERRORES.carta;
  }

  jugador.pase = jugador.mano.splice(posicion, 1)[0];

  // Nadie ve la carta que recibe hasta que todos eligieron
  if (estado.jugadores.every((otro) => otro.pase)) {
    completarCambio(estado, ahora);
  }

  return null;
}

function tomar(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);
  const cartas = Array.isArray(accion.cartas) ? accion.cartas : [];

  if (estado.fase !== 'turno') {
    return ERRORES.fase;
  }

  if (indice !== estado.turno) {
    return ERRORES.turno;
  }

  const jugador = estado.jugadores[indice];

  if (new Set(cartas).size !== cartas.length || cartas.some((id) => !jugador.mano.includes(id))) {
    return ERRORES.carta;
  }

  // La central se usa ya y todo lo bajado sigue siendo válido
  const nuevas = particion([...jugador.bajadas.flat(), ...cartas, estado.central]);

  if (!nuevas) {
    return ERRORES.combinacion;
  }

  jugador.bajadas = nuevas;
  jugador.mano = jugador.mano.filter((id) => !cartas.includes(id));
  despuesDeTomar(estado, indice, ahora);

  return null;
}

function pasar(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);
  const siguiente = siguienteDe(estado, indice);

  if (estado.fase !== 'turno') {
    return ERRORES.fase;
  }

  if (indice !== estado.turno) {
    return ERRORES.turno;
  }

  // La primera carta se ofrece a todos; si nadie la quiere, voltea el repartidor
  if (estado.origen === 'inicial') {
    estado.rechazos += 1;

    if (estado.rechazos < estado.jugadores.length) {
      darTurno(estado, siguiente, ahora, TIEMPOS.turno);
      return null;
    }

    estado.descartes.push(estado.central);
    voltear(estado, indice, 'propia', ahora);
    return null;
  }

  // La que volteó él queda para el siguiente
  if (estado.origen === 'propia') {
    estado.origen = 'previa';
    darTurno(estado, siguiente, ahora, TIEMPOS.turno);
    return null;
  }

  estado.descartes.push(estado.central);
  voltear(estado, indice, 'propia', ahora);

  return null;
}

function descartar(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);

  if (estado.fase !== 'descarte') {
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

  estado.central = mano.splice(posicion, 1)[0];
  estado.origen = 'previa';
  estado.fase = 'turno';
  darTurno(estado, siguienteDe(estado, indice), ahora, TIEMPOS.turno);

  return null;
}

// Quien está en turno fuerza a un rival; un rival solo puede forzar a quien está en turno
function forzar(estado, accion, ahora) {
  const quien = buscar(estado, accion.id);
  const destino = quien === estado.turno ? Number(accion.a) : estado.turno;
  const receptor = estado.jugadores[destino];

  if (estado.fase !== 'turno' || quien === -1) {
    return ERRORES.fase;
  }

  if (!receptor || destino === quien || !cabeDirecto(receptor.bajadas, estado.central)) {
    return ERRORES.forzar;
  }

  receptor.bajadas = particion([...receptor.bajadas.flat(), estado.central]);
  despuesDeTomar(estado, destino, ahora);

  return null;
}

export const acciones = {
  cambioInicial,
  tomar,
  pasar,
  descartar,
  forzar,
};

export function tiempo(estado, ahora) {
  const jugador = estado.jugadores[estado.turno];

  if (estado.fase === 'cambio') {
    completarCambio(estado, ahora);
    return null;
  }

  if (estado.fase === 'turno') {
    return pasar(estado, { id: jugador.id }, ahora);
  }

  if (estado.fase === 'descarte') {
    return descartar(estado, { id: jugador.id, carta: cartaMasAlta(jugador.mano) }, ahora);
  }

  return null;
}

// Lo bajado y la carta central son públicos; el mazo solo como número
export function publico(estado, yo) {
  const jugadores = estado.jugadores;

  return {
    mazo: estado.mazo.length,
    central: estado.central,
    origen: estado.origen,
    descartes: estado.descartes.length,
    bajadas: jugadores.map((jugador) => structuredClone(jugador.bajadas)),
    eligieron: jugadores.map((jugador) => Boolean(jugador.pase)),
    miPase: yo === -1 ? null : jugadores[yo].pase,
    forzables: jugadores.map((jugador) => estado.fase === 'turno' && cabeDirecto(jugador.bajadas, estado.central)),
  };
}
