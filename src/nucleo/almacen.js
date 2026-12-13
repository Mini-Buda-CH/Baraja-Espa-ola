// Almacenamiento: si el navegador lo bloquea, el juego sigue sin guardar

export function leer(clave, almacen = localStorage) {
  try {
    return JSON.parse(almacen.getItem(clave));
  } catch {
    return null;
  }
}

export function guardar(clave, valor, almacen = localStorage) {
  try {
    almacen.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento disponible
  }
}

export function borrar(clave, almacen = localStorage) {
  try {
    almacen.removeItem(clave);
  } catch {
    // Sin almacenamiento disponible
  }
}
