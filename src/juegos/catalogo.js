// Juegos que se pueden elegir en el lobby
// modos: cuántos jugadores admite cada forma de jugar

export const JUEGOS = [
  {
    clave: 'brisca',
    nombre: 'Brisca',
    resumen: 'Bazas con triunfo. De 2 a 4 jugadores, o 4 en parejas.',
    modos: {
      individual: [2, 3, 4],
      parejas: [4],
    },
  },
  {
    clave: 'conquian',
    nombre: 'Conquián',
    resumen: 'Baja nueve cartas en combinaciones. 2 o 3 jugadores.',
    modos: {
      individual: [2, 3],
    },
  },
];

export function buscarJuego(clave) {
  return JUEGOS.find((juego) => juego.clave === clave) ?? null;
}

// 2, 3 o 4
export function textoJugadores(numeros) {
  if (numeros.length === 1) {
    return String(numeros[0]);
  }

  return `${numeros.slice(0, -1).join(', ')} o ${numeros.at(-1)}`;
}
