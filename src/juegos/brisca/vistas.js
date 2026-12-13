// Piezas de la mesa de brisca que comparten monitor, proyector y jugador

import { esc, carta, cartaFija, colorJugador } from '../../comun/html.js';
import { REVERSO, nombreCarta } from '../../nucleo/baraja.js';
import { ORDEN, puntos } from './reglas.js';
import { bando, enParejas } from '../mesa.js';
import * as comun from '../vistas.js';

// Nombre de cada palo para mostrar
export const PALOS = {
  oros: 'Oros',
  copas: 'Copas',
  espadas: 'Espadas',
  bastos: 'Bastos',
};

// Titular de lo que pasa en la mesa
export function aviso(estado) {
  const jugadores = estado.jugadores;

  if (estado.fase === 'baza') {
    return `Turno de ${esc(jugadores[estado.turno].nombre)}`;
  }

  if (estado.fase === 'recoger') {
    return `${esc(jugadores[estado.ganadorBaza].nombre)} gana la baza`;
  }

  if (estado.fase === 'final' && estado.resultado.ganador === null) {
    return `Empate a ${Math.max(...estado.resultado.puntos)}: juego nulo`;
  }

  if (estado.fase === 'final') {
    return `${esc(comun.nombreBando(estado, estado.resultado.ganador))} ${comun.verbo(estado)} el juego`;
  }

  return 'Fin de la partida';
}

export function textoJuego(estado) {
  return `Juego ${estado.numeroJuego} · ${comun.textoSerie(estado)} · Triunfo ${PALOS[estado.paloTriunfo] ?? ''}`;
}

export function marcador(estado) {
  return comun.marcador(estado, (lado) => `${estado.bazas[lado]} ${estado.bazas[lado] === 1 ? 'baza' : 'bazas'}`);
}

export function resultado(estado) {
  return comun.resultado(estado, 'Puntos del juego');
}

// El triunfo va cruzado debajo del mazo, como en la mesa real
export function mazo(estado) {
  const quedan = estado.mazo + (estado.triunfo ? 1 : 0);

  const triunfo = estado.triunfo
    ? carta(estado.triunfo, `triunfo-${estado.numeroJuego}-${estado.triunfo}`, 'triunfo')
    : `<p class="sin-triunfo">Triunfo<br />${PALOS[estado.paloTriunfo]}</p>`;

  const pila = estado.mazo > 0
    ? `<img class="carta pila" src="${REVERSO}" alt="" />`
    : '';

  const cuenta = quedan > 0
    ? `<p class="mazo-cuenta">${quedan}</p>`
    : '';

  return `
    <div class="mazo" aria-label="Quedan ${quedan} cartas por robar">
      ${triunfo}
      ${pila}
      ${cuenta}
    </div>
  `;
}

export function baza(estado) {
  if (estado.baza.length === 0) {
    return '<div class="baza vacia"></div>';
  }

  const cartas = estado.baza.map((jugada) => {
    const jugador = estado.jugadores[jugada.jugador];
    const gana = estado.ganadorBaza === jugada.jugador;
    const clave = `baza-${estado.numeroJuego}-${jugada.carta}`;

    return `
      <figure class="jugada ${gana ? 'gana' : ''}" ${colorJugador(jugador.color)}>
        ${carta(jugada.carta, clave)}
        <figcaption>${esc(jugador.nombre)}</figcaption>
      </figure>
    `;
  });

  return `<div class="baza">${cartas.join('')}</div>`;
}

export function centro(estado) {
  return `${mazo(estado)}${baza(estado)}`;
}

export function asiento(estado, i) {
  const jugador = estado.jugadores[i];
  const turno = estado.turno === i;
  const reversos = Array.from({ length: jugador.cartas }, () => `<img class="carta" src="${REVERSO}" alt="" />`);
  const clases = ['asiento', turno ? 'en-turno' : '', jugador.conectado ? '' : 'desconectado'];
  const reparte = estado.repartidor === i ? '<span class="etiqueta-mini">Reparte</span>' : '';
  const pareja = enParejas(estado) ? `<span class="etiqueta-mini pareja" data-lado="${bando(estado, i)}">Pareja ${bando(estado, i) + 1}</span>` : '';

  return `
    <li class="${clases.join(' ')}" data-asiento="${i}" ${colorJugador(jugador.color)}>
      <p class="asiento-nombre"><span class="ficha-color"></span>${esc(jugador.nombre)}</p>
      <div class="dorso" aria-label="${jugador.cartas} cartas en mano">${reversos.join('')}</div>
      <p class="asiento-etiquetas">${pareja}${reparte}</p>
    </li>
  `;
}

function nombreNumero(id) {
  return nombreCarta(id).split(' de ')[0];
}

// Tabla de jugadas: las cartas con puntos una por fila y las demás juntas en la última
export function tabla() {
  const ids = ORDEN.map((numero) => `oros-${numero}`);
  const conPuntos = ids.filter((id) => puntos(id) > 0);
  const sinPuntos = ids.filter((id) => puntos(id) === 0);

  const filas = conPuntos.map((id) => `
    <tr>
      <td>${cartaFija(id)}</td>
      <th scope="row">${nombreNumero(id)}</th>
      <td>${puntos(id)} puntos</td>
    </tr>
  `);

  const nombres = sinPuntos.map((id) => nombreNumero(id).toLowerCase());

  filas.push(`
    <tr>
      <td><div class="ejemplo-jugada">${sinPuntos.map(cartaFija).join('')}</div></td>
      <th scope="row">${nombreNumero(sinPuntos[0])} a ${nombres.at(-1)}</th>
      <td>Sin puntos</td>
    </tr>
  `);

  return `
    <h2 class="titulo-carta">Brisca</h2>
    <p class="tenue">De la carta más fuerte a la más débil, en cualquier palo.</p>
    <table class="tabla-jugadas tabla-puntos">
      <tbody>${filas.join('')}</tbody>
    </table>
    <ul class="notas-jugadas">
      <li>Gana la baza el triunfo más alto. Si nadie echa triunfo, la carta más alta del palo de salida.</li>
      <li>El juego reparte 120 puntos: gana quien pasa de 60.</li>
      <li>Tras ganar una baza puedes cambiar el 7 de triunfo por la carta de triunfo, o el 2 si esa carta es un 7 o menor.</li>
    </ul>
  `;
}
