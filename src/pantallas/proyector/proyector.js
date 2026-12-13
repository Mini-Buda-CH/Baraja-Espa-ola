// Pantalla grande para el público: la mesa completa, sin botones

import { esc, logo, icono, barraTiempo, pintar, esqueleto, region } from '../../comun/html.js';
import { buscarJuego } from '../../juegos/catalogo.js';
import { podio } from '../../juegos/vistas.js';
import { VISTAS, listaJugadores } from '../monitor/comun.js';

function marca(estado, extra = '') {
  return `
    <header class="marca">
      ${logo()}
      <p class="marca-nombre">${esc(buscarJuego(estado.juego).nombre)}</p>
      ${extra}
    </header>
  `;
}

function sala(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, `proyector-sala-${estado.juego}`, `
    <main class="proyectar">
      ${marca(estado)}
      <div class="qr" data-region="qr"></div>
      <section class="proyectar-texto">
        <h1 class="titulo">Siéntate a la mesa</h1>
        <p class="cuerpo">Escanea el código o escribe la clave en tu celular.</p>
        <p class="proyectar-url">${esc(ctx.urlUnirse)}</p>
        <p class="proyectar-clave">${esc(estado.codigo)}</p>
        <div data-region="jugadores"></div>
      </section>
    </main>
  `);

  pintar(region(raiz, 'qr'), ctx.qr);
  pintar(region(raiz, 'jugadores'), listaJugadores(estado));
}

function mesa(raiz, ctx) {
  const { estado } = ctx;
  const vista = VISTAS[estado.juego];
  const pausa = estado.pausado ? `<p class="en-pausa">${icono('pausa')}En pausa</p>` : '';
  const final = estado.fase === 'final' ? vista.resultado(estado) : '';

  esqueleto(raiz, `proyector-mesa-${estado.juego}-${estado.jugadores.length}`, `
    <main class="proyector-mesa" data-asientos="${estado.jugadores.length}" data-juego="${estado.juego}">
      <div class="proyector-cabeza">
        ${marca(estado, '<p class="marca-sala" data-region="sala"></p>')}
        <div data-region="marcador"></div>
      </div>
      <section class="pano">
        <ul class="asientos-pano" data-region="asientos"></ul>
        <div class="pano-centro" data-region="centro"></div>
        <div class="pano-aviso">
          <h1 class="titulo-carta" data-region="aviso"></h1>
          <p class="pano-reglas" data-region="juego"></p>
          <div data-region="tiempo"></div>
          <div data-region="final"></div>
        </div>
      </section>
    </main>
  `);

  const asientos = estado.jugadores.map((_, i) => vista.asiento(estado, i));

  pintar(region(raiz, 'sala'), `Sala ${esc(estado.codigo)}`);
  pintar(region(raiz, 'marcador'), vista.marcador(estado));
  pintar(region(raiz, 'asientos'), asientos.join(''));
  pintar(region(raiz, 'centro'), vista.centro(estado));
  pintar(region(raiz, 'aviso'), vista.aviso(estado));
  pintar(region(raiz, 'juego'), vista.textoJuego(estado));
  pintar(region(raiz, 'tiempo'), barraTiempo(estado, ctx.ahora, estado.duracion));
  pintar(region(raiz, 'final'), `${pausa}${final}`);
}

function cierre(raiz, ctx) {
  esqueleto(raiz, 'proyector-cierre', `
    <main class="proyectar cierre">
      ${marca(ctx.estado)}
      <section class="tarjeta resultado-final">
        <h1 class="titulo">Fin de la partida</h1>
        <div data-region="podio"></div>
      </section>
    </main>
  `);

  pintar(region(raiz, 'podio'), podio(ctx.estado));
}

export function montarProyector(raiz, ctx) {
  const fase = ctx.estado.fase;

  if (fase === 'lobby') {
    sala(raiz, ctx);
  } else if (fase === 'fin') {
    cierre(raiz, ctx);
  } else {
    mesa(raiz, ctx);
  }
}
