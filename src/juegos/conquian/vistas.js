// Piezas de la mesa del Conquián que comparten monitor, proyector y jugador

import { esc, carta, cartaFija, colorJugador } from '../../comun/html.js';
import { REVERSO } from '../../nucleo/baraja.js';
import * as comun from '../vistas.js';

function bajadas(estado, i) {
  return estado.bajadas[i].flat().length;
}

// Titular de lo que pasa en la mesa
export function aviso(estado) {
  const jugadores = estado.jugadores;
  const nombre = esc(jugadores[estado.turno]?.nombre);

  if (estado.fase === 'cambio') {
    return 'Cambio inicial: una carta para el vecino';
  }

  if (estado.fase === 'turno') {
    return `Turno de ${nombre}`;
  }

  if (estado.fase === 'descarte') {
    return `${nombre} descarta`;
  }

  if (estado.fase === 'final' && estado.resultado.ganador === null) {
    return 'Tablas: se acabó el mazo';
  }

  if (estado.fase === 'final') {
    return `${esc(jugadores[estado.resultado.ganador].nombre)} baja nueve y gana`;
  }

  return 'Fin de la partida';
}

export function textoJuego(estado) {
  return `Mano ${estado.numeroJuego} · ${comun.textoSerie(estado)} · Gana quien baja 9`;
}

export function marcador(estado) {
  return comun.marcador(estado, (lado) => `${bajadas(estado, lado)} bajadas`);
}

export function resultado(estado) {
  return comun.resultado(estado, 'Cartas bajadas');
}

// Combinaciones bajadas de un jugador
export function combinaciones(estado, i) {
  const grupos = estado.bajadas[i].map((grupo) => {
    const cartas = grupo.map((id) => carta(id, `bajada-${estado.numeroJuego}-${id}`));

    return `<div class="combinacion">${cartas.join('')}</div>`;
  });

  return `<div class="bajadas" aria-label="Combinaciones bajadas">${grupos.join('')}</div>`;
}

// Mazo boca abajo y la carta que se ofrece
export function centro(estado) {
  const pila = estado.mazo > 0
    ? `<img class="carta pila" src="${REVERSO}" alt="" />`
    : '<p class="sin-triunfo">Sin mazo</p>';

  const central = estado.central
    ? carta(estado.central, `central-${estado.numeroJuego}-${estado.central}-${estado.mazo}`, 'central')
    : '<div class="carta hueco" aria-hidden="true"></div>';

  return `
    <div class="mazo conquian" aria-label="Quedan ${estado.mazo} cartas en el mazo">
      ${pila}
      <p class="mazo-cuenta">${estado.mazo}</p>
    </div>
    <figure class="jugada">
      ${central}
      <figcaption>${estado.central ? 'En juego' : ''}</figcaption>
    </figure>
  `;
}

export function asiento(estado, i) {
  const jugador = estado.jugadores[i];
  const turno = estado.turno === i;
  const reversos = Array.from({ length: jugador.cartas }, () => `<img class="carta" src="${REVERSO}" alt="" />`);
  const clases = ['asiento', 'asiento-conquian', turno ? 'en-turno' : '', jugador.conectado ? '' : 'desconectado'];
  const reparte = estado.repartidor === i ? '<span class="etiqueta-mini">Reparte</span>' : '';
  const eligio = estado.fase === 'cambio' && estado.eligieron[i] ? '<span class="etiqueta-mini">Ya eligió</span>' : '';

  return `
    <li class="${clases.join(' ')}" data-asiento="${i}" ${colorJugador(jugador.color)}>
      <p class="asiento-nombre"><span class="ficha-color"></span>${esc(jugador.nombre)}</p>
      <div class="dorso" aria-label="${jugador.cartas} cartas en mano">${reversos.join('')}</div>
      ${combinaciones(estado, i)}
      <p class="asiento-etiquetas">${eligio}${reparte}</p>
    </li>
  `;
}

export const JUGADAS = [
  {
    nombre: 'Tercia',
    regla: 'Tres del mismo número',
    ejemplo: ['oros-7', 'copas-7', 'espadas-7'],
  },
  {
    nombre: 'Cuarteto',
    regla: 'Los cuatro de un número',
    ejemplo: ['oros-12', 'copas-12', 'espadas-12', 'bastos-12'],
  },
  {
    nombre: 'Corrida',
    regla: 'Tres o más seguidas del mismo palo',
    ejemplo: ['copas-6', 'copas-7', 'copas-10', 'copas-11'],
  },
];

// Tabla de jugadas: las combinaciones que se pueden bajar
export function tabla() {
  const filas = JUGADAS.map(({ nombre, regla, ejemplo }) => `
    <tr>
      <td><div class="ejemplo-jugada">${ejemplo.map(cartaFija).join('')}</div></td>
      <th scope="row">${nombre}<span class="regla-jugada">${regla}</span></th>
    </tr>
  `);

  return `
    <h2 class="titulo-carta">Conquián</h2>
    <p class="tenue">Gana quien baja nueve cartas en combinaciones.</p>
    <table class="tabla-jugadas tabla-puntos">
      <tbody>${filas.join('')}</tbody>
    </table>
    <ul class="notas-jugadas">
      <li>Orden: as, 2 a 7, sota, caballo y rey. Después del 7 va la sota y no da la vuelta.</li>
      <li>Solo tomas la carta del centro si la bajas en una combinación.</li>
    </ul>
  `;
}
