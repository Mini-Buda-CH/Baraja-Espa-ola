// La sala: lobby, pausa y cierre comunes. Cada juego pone sus reglas.

import * as brisca from './brisca/partida.js';
import * as conquian from './conquian/partida.js';
import { buscarJuego, textoJugadores } from './catalogo.js';
import { buscar, lados, programar, juegosParaGanar, ESPERA_DESCONECTADO } from './mesa.js';

const MODULOS = {
  brisca,
  conquian,
};

const COLORES = ['verde', 'cielo', 'naranja', 'rojo', 'rosa', 'lila', 'amarillo', 'blanco'];

export const MAX_JUGADORES = 4;

// Al mejor de 1, 3 o 5
export const METAS = [1, 3, 5];

// Textos de error que ve el jugador
export const ERRORES = {
  llena: `La mesa está llena: máximo ${MAX_JUGADORES} jugadores`,
  empezada: 'La partida ya empezó. Espera la siguiente',
  fase: 'Eso no se puede hacer ahora',
  config: 'Opción no válida',
  desconocido: 'Acción desconocida',
};

export function crearPartida(codigo) {
  return {
    codigo,
    fase: 'lobby',
    config: {
      juego: 'brisca',
      modo: 'individual',
      meta: 3,
    },
    jugadores: [],
    turno: null,
    repartidor: null,
    juegos: [],
    objetivo: 0,
    numeroJuego: 0,
    resultado: null,
    historial: [],
    siguienteEn: null,
    duracion: 0,
    pausado: false,
    restante: null,
    terminar: false,
  };
}

function modulo(estado) {
  return MODULOS[estado.config.juego];
}

// Cuántos jugadores admite el juego y modo elegidos
export function jugadoresValidos(config) {
  return buscarJuego(config.juego)?.modos[config.modo] ?? [];
}

export function textoCuantos(config) {
  const juego = buscarJuego(config.juego);
  const modo = config.modo === 'parejas' ? 'en parejas' : 'individual';

  return `${juego.nombre} ${modo}: ${textoJugadores(jugadoresValidos(config))} jugadores`;
}

function limpiarTexto(texto, maximo) {
  return String(texto ?? '').trim().slice(0, maximo);
}

function colorLibre(estado, pedido, id) {
  const ocupados = estado.jugadores
    .filter((jugador) => jugador.id !== id)
    .map((jugador) => jugador.color);

  if (COLORES.includes(pedido) && !ocupados.includes(pedido)) {
    return pedido;
  }

  return COLORES.find((color) => !ocupados.includes(color)) ?? 'blanco';
}

function pausar(estado, pausado, ahora) {
  if (pausado === estado.pausado || estado.fase === 'lobby' || estado.fase === 'fin') {
    return;
  }

  estado.pausado = pausado;

  if (pausado) {
    estado.restante = estado.siguienteEn ? Math.max(0, estado.siguienteEn - ahora) : null;
    estado.siguienteEn = null;
    return;
  }

  estado.siguienteEn = estado.restante === null ? null : ahora + estado.restante;
  estado.restante = null;
}

function terminarPartida(estado) {
  estado.fase = 'fin';
  estado.turno = null;
  estado.siguienteEn = null;
  estado.restante = null;
  estado.pausado = false;
}

function siguiente(estado, ahora, azar) {
  const decidida = estado.juegos.some((ganados) => ganados >= estado.objetivo);

  if (decidida || estado.terminar) {
    terminarPartida(estado);
    return;
  }

  modulo(estado).nuevaMano(estado, ahora, azar);
}

// Acciones de la sala

function unir(estado, accion) {
  const existente = buscar(estado, accion.id);
  const nombre = limpiarTexto(accion.nombre, 20) || 'Jugador';

  if (existente !== -1) {
    estado.jugadores[existente].conectado = true;
    estado.jugadores[existente].nombre = nombre;
    return null;
  }

  if (estado.fase !== 'lobby') {
    return ERRORES.empezada;
  }

  if (estado.jugadores.length >= MAX_JUGADORES) {
    return ERRORES.llena;
  }

  estado.jugadores.push({
    id: accion.id,
    nombre,
    color: colorLibre(estado, accion.color, accion.id),
    conectado: true,
    mano: [],
  });

  return null;
}

function salir(estado, accion, ahora) {
  const indice = buscar(estado, accion.id);

  if (indice === -1) {
    return null;
  }

  if (estado.fase === 'lobby') {
    estado.jugadores.splice(indice, 1);
    return null;
  }

  estado.jugadores[indice].conectado = false;

  // Si era su turno, la mesa no se queda esperando
  if (estado.turno === indice && !estado.pausado) {
    programar(estado, ahora, ESPERA_DESCONECTADO);
  }

  return null;
}

function color(estado, accion) {
  const indice = buscar(estado, accion.id);

  if (indice !== -1) {
    estado.jugadores[indice].color = colorLibre(estado, accion.color, accion.id);
  }

  return null;
}

// Juego, modo y meta; al cambiar de juego se ajusta el modo
function configurar(estado, accion) {
  const config = estado.config;

  if (estado.fase !== 'lobby') {
    return ERRORES.fase;
  }

  if (accion.juego !== undefined) {
    const juego = buscarJuego(accion.juego);

    if (!juego) {
      return ERRORES.config;
    }

    config.juego = juego.clave;

    if (!juego.modos[config.modo]) {
      config.modo = Object.keys(juego.modos)[0];
    }
  }

  if (accion.modo !== undefined && !buscarJuego(config.juego).modos[accion.modo]) {
    return ERRORES.config;
  }

  if (accion.modo !== undefined) {
    config.modo = accion.modo;
  }

  if (accion.meta !== undefined && !METAS.includes(accion.meta)) {
    return ERRORES.config;
  }

  if (accion.meta !== undefined) {
    config.meta = accion.meta;
  }

  return null;
}

// El anfitrión mueve un asiento para armar las parejas o el orden
function moverAsiento(estado, accion) {
  const desde = Number(accion.indice);
  const hasta = desde + Number(accion.mover);
  const jugadores = estado.jugadores;

  if (estado.fase !== 'lobby') {
    return ERRORES.fase;
  }

  if (!jugadores[desde] || !jugadores[hasta]) {
    return ERRORES.config;
  }

  [jugadores[desde], jugadores[hasta]] = [jugadores[hasta], jugadores[desde]];

  return null;
}

function iniciar(estado, ahora, azar) {
  if (estado.fase !== 'lobby') {
    return ERRORES.fase;
  }

  if (!jugadoresValidos(estado.config).includes(estado.jugadores.length)) {
    return textoCuantos(estado.config);
  }

  estado.juegos = Array(lados(estado)).fill(0);
  estado.objetivo = juegosParaGanar(estado.config.meta);
  estado.historial = [];
  estado.numeroJuego = 0;
  estado.repartidor = null;
  estado.terminar = false;
  modulo(estado).nuevaMano(estado, ahora, azar);

  return null;
}

function tiempo(estado, ahora, azar) {
  if (estado.pausado || !estado.siguienteEn || ahora < estado.siguienteEn) {
    return null;
  }

  if (estado.fase === 'final') {
    siguiente(estado, ahora, azar);
    return null;
  }

  return modulo(estado).tiempo(estado, ahora, azar);
}

// Terminar espera a que se cierre la mano en curso
function terminar(estado) {
  if (estado.fase === 'lobby' || estado.fase === 'fin') {
    return;
  }

  estado.terminar = true;

  if (estado.fase === 'final') {
    terminarPartida(estado);
  }
}

function otraPartida(estado) {
  if (estado.fase !== 'fin') {
    return ERRORES.fase;
  }

  const sala = crearPartida(estado.codigo);

  sala.config = estado.config;
  sala.jugadores = estado.jugadores
    .filter((jugador) => jugador.conectado)
    .map((jugador) => ({ ...jugador, mano: [] }));

  // Lo propio de cada juego se borra
  for (const clave of Object.keys(estado)) {
    delete estado[clave];
  }

  Object.assign(estado, sala);

  return null;
}

// Acciones de juego: solo durante la partida y sin pausa
function deJuego(estado, accion, ahora, azar) {
  const regla = estado.fase === 'lobby' || estado.fase === 'fin' ? null : modulo(estado).acciones[accion.tipo];

  if (!regla) {
    return ERRORES.desconocido;
  }

  if (estado.pausado) {
    return ERRORES.fase;
  }

  return regla(estado, accion, ahora, azar);
}

export function aplicar(estado, accion, ahora = Date.now(), azar = Math.random) {
  const copia = structuredClone(estado);
  let error = null;

  if (accion.tipo === 'unir') {
    error = unir(copia, accion);
  } else if (accion.tipo === 'salir') {
    error = salir(copia, accion, ahora);
  } else if (accion.tipo === 'color') {
    error = color(copia, accion);
  } else if (accion.tipo === 'configurar') {
    error = configurar(copia, accion);
  } else if (accion.tipo === 'asiento') {
    error = moverAsiento(copia, accion);
  } else if (accion.tipo === 'iniciar') {
    error = iniciar(copia, ahora, azar);
  } else if (accion.tipo === 'tiempo') {
    error = tiempo(copia, ahora, azar);
  } else if (accion.tipo === 'pausa') {
    pausar(copia, Boolean(accion.pausado), ahora);
  } else if (accion.tipo === 'terminar') {
    terminar(copia);
  } else if (accion.tipo === 'otraPartida') {
    error = otraPartida(copia);
  } else {
    error = deJuego(copia, accion, ahora, azar);
  }

  return error ? { estado, error } : { estado: copia, error: null };
}

// Lo que ve cada pantalla: ids y manos ajenas no salen del monitor
export function publico(estado, id = null) {
  const yo = buscar(estado, id);
  const propio = estado.fase === 'lobby' ? {} : modulo(estado).publico(estado, yo);

  return {
    codigo: estado.codigo,
    juego: estado.config.juego,
    fase: estado.fase,
    config: { ...estado.config },
    yo,
    jugadores: estado.jugadores.map((jugador, i) => ({
      nombre: jugador.nombre,
      color: jugador.color,
      conectado: jugador.conectado,
      cartas: jugador.mano.length,
      mano: i === yo ? [...jugador.mano] : null,
    })),
    turno: estado.turno,
    repartidor: estado.repartidor,
    juegos: [...estado.juegos],
    objetivo: estado.objetivo,
    numeroJuego: estado.numeroJuego,
    resultado: structuredClone(estado.resultado),
    historial: structuredClone(estado.historial),
    siguienteEn: estado.siguienteEn,
    duracion: estado.duracion,
    pausado: estado.pausado,
    terminar: estado.terminar,
    ...propio,
  };
}
