// Celular del jugador: espera, la mano de brisca y el cierre

import { esc, logo, icono, carta, barraTiempo, pintar, esqueleto, region, colorJugador } from '../../comun/html.js';
import { nombreCarta } from '../../nucleo/baraja.js';
import { bando, enParejas } from '../../juegos/mesa.js';
import { buscarJuego, textoJugadores } from '../../juegos/catalogo.js';
import { jugadoresValidos } from '../../juegos/sala.js';
import { podio, ganadorPartida } from '../../juegos/vistas.js';
import { mazo, baza } from '../../juegos/brisca/vistas.js';
import { VISTAS, listaJugadores } from '../monitor/comun.js';
import { partidaConquian } from './conquian.js';

export function barra(estado) {
  return `
    <header class="barra">
      ${logo()}
      <p class="clave-mini">Sala <strong>${esc(estado.codigo)}</strong></p>
      <button class="fantasma icono-solo" data-accion="ayuda" aria-label="Tabla de jugadas" title="Tabla de jugadas">${icono('ayuda')}</button>
      <button class="fantasma icono-solo" data-accion="salir" aria-label="Salir de la sala" title="Salir">${icono('salir')}</button>
    </header>
    <div data-region="ayuda"></div>
  `;
}

export function quienSoy(estado) {
  const yo = estado.jugadores[estado.yo];

  if (!yo) {
    return '';
  }

  const pareja = enParejas(estado)
    ? `<span class="tenue">Con ${esc(estado.jugadores[(estado.yo + 2) % 4].nombre)}</span>`
    : '';

  return `<p class="quien" ${colorJugador(yo.color)}><span class="ficha-color"></span>${esc(yo.nombre)} ${pareja}</p>`;
}

function espera(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'jugador-espera', `
    <main class="jugador">
      ${barra(estado)}
      <section class="tarjeta espera">
        <h1 class="titulo-carta">Estás en la mesa</h1>
        <p class="cuerpo" data-region="juego"></p>
        <div data-region="quien"></div>
        <div data-region="jugadores"></div>
      </section>
    </main>
  `);

  const juego = buscarJuego(estado.juego).nombre;
  const modo = enParejas(estado) ? 'en parejas' : 'individual';
  const cuantos = textoJugadores(jugadoresValidos(estado.config));

  pintar(region(raiz, 'juego'), `${juego} ${modo}. El anfitrión empieza cuando estén ${cuantos} jugadores.`);
  pintar(region(raiz, 'quien'), quienSoy(estado));
  pintar(region(raiz, 'jugadores'), listaJugadores(estado));
}

function enJuego(estado) {
  return ['baza', 'turno'].includes(estado.fase);
}

function mano(estado) {
  const mia = estado.jugadores[estado.yo]?.mano ?? [];
  const miTurno = enJuego(estado) && estado.turno === estado.yo && !estado.pausado;
  const larga = mia.length > 3;

  const cartas = mia.map((id) => {
    const vale = miTurno;

    return `
      <button class="carta-boton" data-accion="jugar" data-valor="${id}" aria-label="Jugar ${esc(nombreCarta(id))}" ${vale ? '' : 'disabled'}>
        ${carta(id, `mano-${estado.numeroJuego}-${id}`)}
      </button>
    `;
  });

  return `<div class="mano ${larga ? 'mano-larga' : ''} ${miTurno ? 'activa' : ''}" style="--n: ${mia.length}">${cartas.join('')}</div>`;
}

function estadoTurno(estado) {
  if (estado.pausado) {
    return `<p class="en-pausa">${icono('pausa')}En pausa</p>`;
  }

  if (enJuego(estado) && estado.turno === estado.yo) {
    return '<p class="tu-turno" role="status">Tu turno: toca una carta</p>';
  }

  return `<p class="turno-de" role="status">${VISTAS[estado.juego].aviso(estado)}</p>`;
}

// Cambiar el triunfo en la brisca
function extra(estado) {
  if (estado.puedeCambiar) {
    return `<button class="primario grande" data-accion="cambiar">${icono('cambio')}Cambiar triunfo</button>`;
  }

  return '';
}

function partida(raiz, ctx) {
  const { estado } = ctx;
  const vista = VISTAS[estado.juego];

  esqueleto(raiz, `jugador-partida-${estado.juego}`, `
    <main class="jugador en-juego">
      <h1 class="solo-lector">${esc(buscarJuego(estado.juego).nombre)}: tu mano</h1>
      ${barra(estado)}
      <div data-region="marcador"></div>
      <section class="mini-mesa">
        <div data-region="mazo"></div>
        <div data-region="baza"></div>
      </section>
      <section class="zona-mano">
        <div data-region="turno"></div>
        <div data-region="tiempo"></div>
        <div data-region="final"></div>
        <div data-region="cambio"></div>
        <div data-region="mano"></div>
        <div data-region="quien"></div>
      </section>
    </main>
  `);

  const final = estado.fase === 'final' ? vista.resultado(estado) : '';
  const tiempo = estado.turno === estado.yo || estado.fase === 'recoger' ? barraTiempo(estado, ctx.ahora, estado.duracion) : '';

  pintar(region(raiz, 'marcador'), vista.marcador(estado));
  pintar(region(raiz, 'mazo'), mazo(estado));
  pintar(region(raiz, 'baza'), baza(estado));
  pintar(region(raiz, 'turno'), estadoTurno(estado));
  pintar(region(raiz, 'tiempo'), tiempo);
  pintar(region(raiz, 'final'), final);
  pintar(region(raiz, 'cambio'), extra(estado));
  pintar(region(raiz, 'mano'), mano(estado));
  pintar(region(raiz, 'quien'), quienSoy(estado));
}

function cierre(raiz, ctx) {
  const { estado } = ctx;
  const gane = estado.yo !== -1 && ganadorPartida(estado) === bando(estado, estado.yo);

  esqueleto(raiz, 'jugador-cierre', `
    <main class="jugador">
      ${barra(estado)}
      <section class="tarjeta resultado-final">
        <h1 class="titulo" data-region="titulo"></h1>
        <div data-region="podio"></div>
        <p class="tenue">Espera a que el anfitrión arme otra partida.</p>
      </section>
    </main>
  `);

  pintar(region(raiz, 'titulo'), gane ? 'Ganaste' : 'Fin de la partida');
  pintar(region(raiz, 'podio'), podio(estado));
}

// Hoja con la tabla de jugadas del juego elegido; se cierra con la X o tocando fuera
function hojaAyuda(estado) {
  return `
    <div class="hoja-fondo" data-accion="ayuda">
      <section class="hoja-ayuda tarjeta" role="dialog" aria-modal="true" aria-label="Tabla de jugadas">
        <button class="fantasma icono-solo hoja-cerrar" data-accion="ayuda" aria-label="Cerrar" title="Cerrar">${icono('cerrar')}</button>
        ${VISTAS[estado.juego].tabla()}
      </section>
    </div>
  `;
}

export function montarJugador(raiz, ctx) {
  const fase = ctx.estado.fase;

  if (fase === 'lobby') {
    espera(raiz, ctx);
  } else if (fase === 'fin') {
    cierre(raiz, ctx);
  } else if (ctx.estado.juego === 'conquian') {
    partidaConquian(raiz, ctx);
  } else {
    partida(raiz, ctx);
  }

  pintar(region(raiz, 'ayuda'), ctx.ayuda ? hojaAyuda(ctx.estado) : '');
}
