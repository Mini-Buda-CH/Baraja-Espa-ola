// Baraja española de 40 cartas. La identidad de la carta no depende del juego.

export const PALOS = ['oros', 'copas', 'espadas', 'bastos'];

export const INDICES = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

// Nombre de cada índice, como en los archivos de imagen
const NOMBRES = {
  1: 'As',
  2: 'Dos',
  3: 'Tres',
  4: 'Cuatro',
  5: 'Cinco',
  6: 'Seis',
  7: 'Siete',
  10: 'Sota',
  11: 'Caballo',
  12: 'Rey',
};

export const REVERSO = 'assets/cartas/Reverso.webp';

export function crearCarta(palo, indice) {
  return `${palo}-${indice}`;
}

export function palo(id) {
  return id.split('-')[0];
}

export function indice(id) {
  return Number(id.split('-')[1]);
}

export function nuevaBaraja() {
  return PALOS.flatMap((p) => INDICES.map((i) => crearCarta(p, i)));
}

// Fisher-Yates con el azar que se le pase, para poder probarlo
export function barajar(cartas, azar = Math.random) {
  const copia = [...cartas];

  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));

    [copia[i], copia[j]] = [copia[j], copia[i]];
  }

  return copia;
}

export function imagen(id) {
  const nombrePalo = palo(id).charAt(0).toUpperCase() + palo(id).slice(1);

  return `assets/cartas/${nombrePalo}_${NOMBRES[indice(id)]}.webp`;
}

export function nombreCarta(id) {
  return `${NOMBRES[indice(id)]} de ${palo(id)}`;
}
