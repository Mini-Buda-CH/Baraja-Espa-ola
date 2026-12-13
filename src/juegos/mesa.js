// Ayudas que comparten la sala y todos los juegos

// Segundos de espera cuando el jugador en turno no está conectado
export const ESPERA_DESCONECTADO = 3;

export function buscar(estado, id) {
  return estado.jugadores.findIndex((jugador) => jugador.id === id);
}

export function enParejas(estado) {
  return estado.config.modo === 'parejas';
}

// En parejas, asientos 1 y 3 contra 2 y 4; en individual cada quien es su bando
export function bando(estado, indice) {
  return enParejas(estado) ? indice % 2 : indice;
}

export function lados(estado) {
  return enParejas(estado) ? 2 : estado.jugadores.length;
}

// Al mejor de 1, 3 o 5
export function juegosParaGanar(meta) {
  return Math.ceil(meta / 2);
}

export function programar(estado, ahora, segundos) {
  estado.duracion = segundos * 1000;

  if (estado.pausado) {
    estado.siguienteEn = null;
    estado.restante = segundos * 1000;
    return;
  }

  estado.siguienteEn = ahora + segundos * 1000;
}

// Da el turno con su tiempo; si no está conectado se espera poco
export function darTurno(estado, indice, ahora, segundos) {
  const conectado = estado.jugadores[indice].conectado;

  estado.turno = indice;
  programar(estado, ahora, conectado ? segundos : ESPERA_DESCONECTADO);
}

// Cierra una mano: ganador null es empate o tablas y no suma
export function anotar(estado, ganador, puntos, ahora, segundos, valor = 1) {
  if (ganador !== null) {
    estado.juegos[ganador] += valor;
  }

  estado.resultado = { puntos, ganador, valor };
  estado.historial.push(estado.resultado);
  estado.fase = 'final';
  estado.turno = null;
  programar(estado, ahora, segundos);
}

// Índice del único máximo, o null si hay empate en el primer lugar
export function unicoMayor(valores) {
  const mayor = Math.max(...valores);
  const primeros = valores.filter((valor) => valor === mayor);

  return primeros.length === 1 ? valores.indexOf(mayor) : null;
}
