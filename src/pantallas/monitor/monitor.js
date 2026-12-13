// Panel del anfitrión: lobby, partida y cierre. No ve las manos.

import { esc, logo, icono, barraTiempo, pintar, esqueleto, region } from '../../comun/html.js';
import { JUEGOS, buscarJuego, textoJugadores } from '../../juegos/catalogo.js';
import { METAS, MAX_JUGADORES, jugadoresValidos } from '../../juegos/sala.js';
import { podio, unidad } from '../../juegos/vistas.js';
import { VISTAS, botonSonido, listaJugadores } from './comun.js';

// Textos de los ajustes del lobby
const TEXTOS_META = {
  1: 'Una mano',
  3: 'Mejor de 3',
  5: 'Mejor de 5',
};

const TEXTOS_MODO = {
  individual: 'Individual',
  parejas: 'Parejas',
};

// Los juegos se eligen tocando su tarjeta; el elegido va primero
function menuJuegos(estado) {
  const orden = [...JUEGOS].sort((a, b) => (b.clave === estado.juego) - (a.clave === estado.juego));

  const tarjetas = orden.map((juego) => {
    const elegido = juego.clave === estado.juego;
    const clases = `juego ${elegido ? 'elegido' : ''}`;

    return `
      <li class="${clases}">
        <button class="juego-elegir" data-accion="configurar" data-campo="juego" data-valor="${juego.clave}" aria-pressed="${elegido}">
          <span class="juego-nombre">${esc(juego.nombre)}</span>
          <span class="juego-resumen">${esc(juego.resumen)}</span>
        </button>
      </li>
    `;
  });

  return `<ul class="juegos" aria-label="Juegos">${tarjetas.join('')}</ul>`;
}

function grupo(titulo, campo, opciones) {
  const botones = opciones.map(({ valor, texto, activo, apagado }) => `
    <button class="opcion" data-accion="configurar" data-campo="${campo}" data-valor="${valor}" aria-pressed="${activo}" ${apagado ? 'disabled' : ''}>${texto}</button>
  `);

  return `
    <div class="ajuste">
      <p class="etiqueta">${titulo}</p>
      <div class="grupo" role="group" aria-label="${titulo}">${botones.join('')}</div>
    </div>
  `;
}

// Parejas se apaga si el juego no lo admite
function ajustes(config) {
  const juego = buscarJuego(config.juego);
  const modos = juego.modos;

  const modo = Object.keys(TEXTOS_MODO).map((valor) => ({
    valor,
    texto: TEXTOS_MODO[valor],
    activo: config.modo === valor,
    apagado: !modos[valor],
  }));

  const meta = METAS.map((valor) => ({
    valor,
    texto: TEXTOS_META[valor],
    activo: config.meta === valor,
  }));

  return `${grupo('Modo', 'modo', modo)}${grupo('Partida', 'meta', meta)}`;
}

function botonIniciar(estado) {
  const validos = jugadoresValidos(estado.config);
  const listo = validos.includes(estado.jugadores.length);
  const texto = listo ? 'Empezar' : `Se necesitan ${textoJugadores(validos)}`;

  return `
    <button class="fantasma grande" data-accion="abrirProyector" title="Abrir el proyector en otra ventana">${icono('proyector')}Proyector</button>
    <button class="primario grande" data-accion="iniciar" ${listo ? '' : 'disabled'}>${texto}</button>
  `;
}

function barra() {
  return `
    <header class="barra">
      ${logo()}
      <p class="clave-mini" data-region="clave"></p>
      <div class="mandos" data-region="mandos"></div>
    </header>
  `;
}

function mandos(estado) {
  if (estado.fase === 'lobby') {
    return `${botonSonido()}<button class="fantasma" data-accion="salir">${icono('salir')}Salir</button>`;
  }

  const [nombre, texto] = estado.pausado ? ['seguir', 'Reanudar'] : ['pausa', 'Pausar'];
  const fin = estado.fase === 'fin';
  const pausa = fin ? '' : `<button class="secundario" data-accion="pausa">${icono(nombre)}${texto}</button>`;
  const terminar = fin || estado.terminar ? '' : `<button class="fantasma" data-accion="terminar">${icono('fin')}Terminar</button>`;

  return `
    ${botonSonido()}
    <button class="fantasma" data-accion="abrirProyector" title="Abrir el proyector en otra ventana">${icono('proyector')}Proyector</button>
    ${terminar}
    ${pausa}
  `;
}

function lobby(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'monitor-lobby', `
    <main class="monitor lobby">
      ${barra()}
      <section class="lobby-sala">
        <h1 class="titulo">Baraja española</h1>
        <p class="cuerpo">Escanea el código o entra con la clave de sala.</p>
        <div class="lobby-codigo">
          <div class="qr" data-region="qr"></div>
          <p class="clave" data-region="codigo"></p>
        </div>
      </section>
      <section class="lobby-panel">
        <h2 class="subtitulo">Juego</h2>
        <div data-region="juegos"></div>
        <h2 class="subtitulo" data-region="titulo-jugadores"></h2>
        <p class="tenue" data-region="ayuda"></p>
        <div data-region="jugadores"></div>
        <div class="ajustes" data-region="ajustes"></div>
        <div class="acciones" data-region="iniciar"></div>
      </section>
    </main>
  `);

  const ayuda = estado.config.modo === 'parejas'
    ? 'Asientos 1 y 3 contra 2 y 4. Usa las flechas para armar las parejas.'
    : `Cada quien juega solo, con ${textoJugadores(jugadoresValidos(estado.config))} jugadores. Las flechas cambian el orden de la mesa.`;

  pintar(region(raiz, 'mandos'), mandos(estado));
  pintar(region(raiz, 'qr'), ctx.qr);
  pintar(region(raiz, 'codigo'), `<span>${esc(estado.codigo)}</span><small>${esc(ctx.urlUnirse)}</small>`);
  pintar(region(raiz, 'juegos'), menuJuegos(estado));
  pintar(region(raiz, 'titulo-jugadores'), `Jugadores (${estado.jugadores.length}/${MAX_JUGADORES})`);
  pintar(region(raiz, 'ayuda'), ayuda);
  pintar(region(raiz, 'jugadores'), listaJugadores(estado, true));
  pintar(region(raiz, 'ajustes'), ajustes(estado.config));
  pintar(region(raiz, 'iniciar'), botonIniciar(estado));
}

function partida(raiz, ctx) {
  const { estado } = ctx;
  const vista = VISTAS[estado.juego];
  const pausa = estado.pausado ? `<p class="en-pausa">${icono('pausa')}En pausa</p>` : '';
  const cierre = estado.terminar ? '<p class="tenue">La partida termina al cerrar esta mano.</p>' : '';

  esqueleto(raiz, 'monitor-partida', `
    <main class="monitor anfitrion" data-juego="${estado.juego}">
      ${barra()}
      <section class="tarjeta anfitrion-mesa">
        <div class="anfitrion-fase">
          <h1 class="titulo-carta" data-region="aviso"></h1>
          <p class="tenue" data-region="juego"></p>
          <div data-region="tiempo"></div>
          <div data-region="estado"></div>
        </div>
        <div class="anfitrion-centro" data-region="centro"></div>
        <div data-region="resultado"></div>
      </section>
      <aside class="anfitrion-lado">
        <div data-region="marcador"></div>
        <ul class="asientos-lista" data-region="asientos"></ul>
      </aside>
    </main>
  `);

  const asientos = estado.jugadores.map((_, i) => vista.asiento(estado, i));

  pintar(region(raiz, 'clave'), `Sala <strong>${esc(estado.codigo)}</strong>`);
  pintar(region(raiz, 'mandos'), mandos(estado));
  pintar(region(raiz, 'aviso'), vista.aviso(estado));
  pintar(region(raiz, 'juego'), vista.textoJuego(estado));
  pintar(region(raiz, 'tiempo'), barraTiempo(estado, ctx.ahora, estado.duracion));
  pintar(region(raiz, 'estado'), `${pausa}${cierre}`);
  pintar(region(raiz, 'centro'), vista.centro(estado));
  pintar(region(raiz, 'resultado'), estado.fase === 'final' ? vista.resultado(estado) : '');
  pintar(region(raiz, 'marcador'), vista.marcador(estado));
  pintar(region(raiz, 'asientos'), asientos.join(''));
}

function cierre(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'monitor-cierre', `
    <main class="monitor anfitrion">
      ${barra()}
      <section class="tarjeta resultado-final">
        <h1 class="titulo">Fin de la partida</h1>
        <p class="cuerpo" data-region="juegos"></p>
        <div data-region="podio"></div>
        <div class="acciones fila">
          <button class="fantasma grande" data-accion="salir">${icono('salir')}Cerrar mesa</button>
          <button class="primario grande" data-accion="otraPartida">Otra partida</button>
        </div>
      </section>
    </main>
  `);

  const jugados = estado.historial.length;

  pintar(region(raiz, 'clave'), `Sala <strong>${esc(estado.codigo)}</strong>`);
  pintar(region(raiz, 'mandos'), mandos(estado));
  pintar(region(raiz, 'juegos'), `${buscarJuego(estado.juego).nombre}: ${unidad(estado, jugados)} en total.`);
  pintar(region(raiz, 'podio'), podio(estado));
}

export function montarMonitor(raiz, ctx) {
  const fase = ctx.estado.fase;

  if (fase === 'lobby') {
    lobby(raiz, ctx);
  } else if (fase === 'fin') {
    cierre(raiz, ctx);
  } else {
    partida(raiz, ctx);
  }
}
