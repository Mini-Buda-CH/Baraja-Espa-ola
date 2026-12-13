// Piezas del lobby que comparten monitor y proyector

import { esc, colorJugador, icono } from '../../comun/html.js';
import { silenciado } from '../../comun/sonido.js';
import { bando, enParejas } from '../../juegos/mesa.js';
import * as brisca from '../../juegos/brisca/vistas.js';
import * as conquian from '../../juegos/conquian/vistas.js';

// Piezas de mesa de cada juego
export const VISTAS = {
  brisca,
  conquian,
};

export function botonSonido() {
  const [nombre, texto] = silenciado() ? ['silencio', 'Activar sonido'] : ['sonido', 'Silenciar'];

  return `<button class="fantasma icono-solo" data-accion="sonido" aria-label="${texto}" title="${texto}">${icono(nombre)}</button>`;
}

// Con mover, el anfitrión puede subir o bajar cada asiento
export function listaJugadores(estado, mover = false) {
  if (estado.jugadores.length === 0) {
    return '<p class="tenue">Esperando jugadores.</p>';
  }

  const parejas = enParejas(estado);
  const ultimo = estado.jugadores.length - 1;

  const filas = estado.jugadores.map((jugador, i) => {
    const clase = jugador.conectado ? '' : 'desconectado';
    const pareja = parejas ? `<span class="etiqueta-mini pareja" data-lado="${bando(estado, i)}">Pareja ${bando(estado, i) + 1}</span>` : '';
    const subir = `<button class="fantasma icono-solo" data-accion="asiento" data-indice="${i}" data-mover="-1" aria-label="Subir a ${esc(jugador.nombre)}" ${i === 0 ? 'disabled' : ''}>${icono('arriba')}</button>`;
    const bajar = `<button class="fantasma icono-solo" data-accion="asiento" data-indice="${i}" data-mover="1" aria-label="Bajar a ${esc(jugador.nombre)}" ${i === ultimo ? 'disabled' : ''}>${icono('abajo')}</button>`;
    const botones = mover ? `<span class="mover">${subir}${bajar}</span>` : '';

    return `
      <li class="${clase}" ${colorJugador(jugador.color)}>
        <span class="ficha-color"></span>
        <span class="nombre" title="${esc(jugador.nombre)}">${esc(jugador.nombre)}</span>
        ${pareja}
        ${botones}
      </li>
    `;
  });

  return `<ul class="jugadores">${filas.join('')}</ul>`;
}
