// Celular en el Conquián: elegir cartas para tomar, pasar, descartar o forzar

import { esc, icono, carta, barraTiempo, pintar, esqueleto, region } from '../../comun/html.js';
import { nombreCarta } from '../../nucleo/baraja.js';
import { particion } from '../../juegos/conquian/reglas.js';
import { aviso, marcador, centro, combinaciones, resultado } from '../../juegos/conquian/vistas.js';
import { barra, quienSoy } from './jugador.js';

// Qué hace tocar una carta en cada momento
function accionDeCarta(estado) {
  const miTurno = estado.turno === estado.yo && !estado.pausado;

  if (estado.fase === 'cambio' && !estado.miPase && !estado.pausado) {
    return { accion: 'cambioInicial', texto: 'Pasar al vecino' };
  }

  if (estado.fase === 'turno' && miTurno) {
    return { accion: 'elegir', texto: 'Elegir' };
  }

  if (estado.fase === 'descarte' && miTurno) {
    return { accion: 'descartar', texto: 'Descartar' };
  }

  return null;
}

function mano(estado, seleccion) {
  const mia = estado.jugadores[estado.yo]?.mano ?? [];
  const uso = accionDeCarta(estado);

  const cartas = mia.map((id) => {
    const elegida = seleccion.includes(id);
    const pulsada = uso?.accion === 'elegir' ? `aria-pressed="${elegida}"` : '';

    return `
      <button class="carta-boton ${elegida ? 'elegida' : ''}" ${uso ? `data-accion="${uso.accion}" data-valor="${id}"` : 'disabled'} ${pulsada} aria-label="${uso?.texto ?? 'Carta'}: ${esc(nombreCarta(id))}">
        ${carta(id, `mano-${estado.numeroJuego}-${id}`)}
      </button>
    `;
  });

  return `<div class="mano mano-larga ${uso ? 'activa' : ''}">${cartas.join('')}</div>`;
}

function estadoTurno(estado) {
  const miTurno = estado.turno === estado.yo;

  if (estado.pausado) {
    return `<p class="en-pausa">${icono('pausa')}En pausa</p>`;
  }

  if (estado.fase === 'cambio' && !estado.miPase) {
    return '<p class="tu-turno" role="status">Cambio</p><p class="pista">Toca la carta que le pasas a tu vecino</p>';
  }

  if (estado.fase === 'cambio') {
    return `<p class="turno-de" role="status">Pasas ${esc(nombreCarta(estado.miPase))}. Esperando a los demás</p>`;
  }

  if (estado.fase === 'turno' && miTurno) {
    return '<p class="tu-turno" role="status">Tu turno</p><p class="pista">Toca las cartas con que la combinas y pulsa Tomar, o pásala</p>';
  }

  if (estado.fase === 'descarte' && miTurno) {
    return '<p class="tu-turno" role="status">Descarta</p><p class="pista">Toca la carta que dejas en la mesa</p>';
  }

  return `<p class="turno-de" role="status">${aviso(estado)}</p>`;
}

// Botones de la decisión: tomar, pasar y forzar
function decision(estado, seleccion) {
  if (estado.fase !== 'turno' || estado.pausado || estado.yo === -1) {
    return '';
  }

  const jugadores = estado.jugadores;
  const miTurno = estado.turno === estado.yo;

  if (!miTurno) {
    const obligar = estado.forzables[estado.turno]
      ? `<button class="secundario grande" data-accion="forzar">Obligar a ${esc(jugadores[estado.turno].nombre)} a tomarla</button>`
      : '';

    return obligar ? `<div class="decision">${obligar}</div>` : '';
  }

  const mias = estado.bajadas[estado.yo].flat();
  const valida = particion([...mias, ...seleccion, estado.central]) !== null;
  const texto = seleccion.length === 0 ? 'Tomar' : `Tomar con ${seleccion.length}`;

  const forzar = jugadores
    .map((jugador, i) => (i !== estado.yo && estado.forzables[i]
      ? `<button class="fantasma" data-accion="forzar" data-valor="${i}">Forzar a ${esc(jugador.nombre)}</button>`
      : ''))
    .join('');

  return `
    <div class="decision">
      <button class="primario grande" data-accion="tomar" ${valida ? '' : 'disabled'}>${texto}</button>
      <button class="secundario grande" data-accion="pasar">Pasar</button>
      ${forzar}
    </div>
  `;
}

// Lo bajado por los rivales, en pequeño
function rivales(estado) {
  const filas = estado.jugadores.map((jugador, i) => {
    if (i === estado.yo) {
      return '';
    }

    return `
      <li class="rival ${estado.turno === i ? 'en-turno' : ''}">
        <p class="rival-nombre">${esc(jugador.nombre)} <span class="tenue">${jugador.cartas} en mano</span></p>
        ${combinaciones(estado, i)}
      </li>
    `;
  });

  return `<ul class="rivales">${filas.join('')}</ul>`;
}

export function partidaConquian(raiz, ctx) {
  const { estado, seleccion } = ctx;
  const miTurno = estado.turno === estado.yo;

  esqueleto(raiz, 'jugador-conquian', `
    <main class="jugador en-juego conquian">
      <h1 class="solo-lector">Conquián: tu mano</h1>
      ${barra(estado)}
      <div data-region="marcador"></div>
      <section class="mini-mesa" data-region="centro"></section>
      <section data-region="rivales"></section>
      <section class="zona-mano">
        <div data-region="turno"></div>
        <div data-region="tiempo"></div>
        <div data-region="final"></div>
        <div data-region="decision"></div>
        <div data-region="mias"></div>
        <div data-region="mano"></div>
        <div data-region="quien"></div>
      </section>
    </main>
  `);

  const tiempo = miTurno || estado.fase === 'cambio' ? barraTiempo(estado, ctx.ahora, estado.duracion) : '';
  const mias = estado.yo === -1 ? '' : combinaciones(estado, estado.yo);

  pintar(region(raiz, 'marcador'), marcador(estado));
  pintar(region(raiz, 'centro'), centro(estado));
  pintar(region(raiz, 'rivales'), rivales(estado));
  pintar(region(raiz, 'turno'), estadoTurno(estado));
  pintar(region(raiz, 'tiempo'), tiempo);
  pintar(region(raiz, 'final'), estado.fase === 'final' ? resultado(estado) : '');
  pintar(region(raiz, 'decision'), decision(estado, seleccion));
  pintar(region(raiz, 'mias'), mias);
  pintar(region(raiz, 'mano'), mano(estado, seleccion));
  pintar(region(raiz, 'quien'), quienSoy(estado));
}
