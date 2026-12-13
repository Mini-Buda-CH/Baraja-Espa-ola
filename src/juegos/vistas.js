// Piezas de mesa que comparten todos los juegos: bandos, marcador y podio

import { esc, COLORES } from '../comun/html.js';
import { bando, enParejas } from './mesa.js';

export function nombreBando(estado, lado) {
  return estado.jugadores
    .filter((_, i) => bando(estado, i) === lado)
    .map((jugador) => jugador.nombre)
    .join(' y ');
}

export function verbo(estado) {
  return enParejas(estado) ? 'ganan' : 'gana';
}

// En parejas, color de la pareja; en individual, el color de cada jugador
export function estiloLado(estado, lado) {
  if (enParejas(estado)) {
    return `data-lado="${lado}"`;
  }

  const pedido = estado.jugadores[lado]?.color;
  const color = COLORES.includes(pedido) ? pedido : 'blanco';

  return `style="--color-lado: var(--jugador-${color})"`;
}

function ladosDe(estado) {
  return estado.juegos.map((_, lado) => lado);
}

// detalle: texto pequeño de cada lado, como las bazas
export function marcador(estado, detalle) {
  const meta = estado.objetivo;

  const lados = ladosDe(estado).map((lado) => `
    <li class="marcador-lado" ${estiloLado(estado, lado)}>
      <span class="marcador-nombre">${esc(nombreBando(estado, lado))}</span>
      <span class="marcador-juegos">${estado.juegos[lado]}<small>/${meta}</small></span>
      <span class="marcador-bazas">${detalle(lado)}</span>
    </li>
  `);

  return `<ul class="marcador" aria-label="Marcador">${lados.join('')}</ul>`;
}

export function resultado(estado, etiqueta) {
  if (!estado.resultado) {
    return '';
  }

  const filas = estado.resultado.puntos.map((puntos, lado) => `
    <li ${estiloLado(estado, lado)} class="${estado.resultado.ganador === lado ? 'gana' : ''}">
      <span>${esc(nombreBando(estado, lado))}</span>
      <strong>${puntos}</strong>
    </li>
  `);

  return `<ul class="puntos-juego" aria-label="${etiqueta}">${filas.join('')}</ul>`;
}

// El lado con más juegos, o null si hay empate arriba
export function ganadorPartida(estado) {
  const mayor = Math.max(...estado.juegos);
  const primeros = estado.juegos.filter((ganados) => ganados === mayor);

  return primeros.length === 1 ? estado.juegos.indexOf(mayor) : null;
}

// En la brisca cada reparto es un juego; en el Conquián, una mano
const UNIDADES = {
  brisca: ['juego', 'juegos'],
  conquian: ['mano', 'manos'],
};

export function unidad(estado, cuantos) {
  const [una, varias] = UNIDADES[estado.juego];

  return `${cuantos} ${cuantos === 1 ? una : varias}`;
}

export function podio(estado) {
  const ganador = ganadorPartida(estado);
  const orden = ladosDe(estado).sort((a, b) => estado.juegos[b] - estado.juegos[a]);

  const filas = orden.map((lado, puesto) => `
    <li class="podio-lado ${lado === ganador ? 'gana' : ''}" ${estiloLado(estado, lado)}>
      <span class="podio-puesto">${ganador === null ? '' : puesto + 1}</span>
      <span class="podio-nombre">${esc(nombreBando(estado, lado))}</span>
      <span class="podio-juegos">${unidad(estado, estado.juegos[lado])}</span>
    </li>
  `);

  const titular = ganador === null
    ? 'Empate'
    : `${esc(nombreBando(estado, ganador))} ${verbo(estado)}`;

  return `
    <p class="podio-titular">${titular}</p>
    <ol class="podio">${filas.join('')}</ol>
  `;
}

// Texto de la serie pactada
export function textoSerie(estado) {
  const meta = estado.config.meta;

  return meta === 1 ? 'Una sola mano' : `Al mejor de ${meta}`;
}
