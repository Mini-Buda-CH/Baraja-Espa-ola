# Baraja española

Juegos de baraja española multijugador por salas. La mesa va en la pantalla grande y cada celular es un asiento con sus cartas. Funciona entre navegadores con P2P (WebRTC por PeerJS), sin servidor propio.

Juegos activos:

- **Brisca**: individual con 2, 3 o 4 jugadores, o 4 en parejas.
- **Conquián**: individual con 2 o 3 jugadores.

En el celular, el botón **?** abre la tabla de jugadas del juego, como la tabla de manos del póker: en la Brisca, las cartas de la más fuerte a la más débil con sus puntos; en el Conquián, tercia, cuarteto y corrida con cartas de ejemplo.

## Cómo se juega

1. En la laptop: **Crear sala**. Aparece un QR y una clave de 5 letras.
2. **Proyector** abre otra ventana para la TV o proyector. Tócala una vez para pantalla completa y sonido. La ventana del monitor queda como panel del anfitrión.
3. Cada persona escanea el QR (o escribe la clave), pone su nombre y elige color.
4. El anfitrión elige el juego, el modo (individual o parejas) y la meta (una mano, al mejor de 3 o de 5). Con las flechas ordena los asientos o arma las parejas.
5. Brisca: cada quien juega su carta en 20 segundos y quien gana la baza puede cambiar el triunfo cuando la regla lo permite.
6. Conquián: cada quien pasa una carta a su vecino y luego, por turnos, toma la carta central combinándola o la pasa, hasta que alguien baja nueve.
7. Al llegar a la meta, podio.

Detalle completo en [docs/requerimientos.md](docs/requerimientos.md). Reglas en [docs/reglas-brisca.md](docs/reglas-brisca.md) y [docs/reglas-conquian.md](docs/reglas-conquian.md).

## Tecnologías

- HTML, CSS y JavaScript con módulos nativos. Sin compilación.
- [PeerJS](https://peerjs.com/) para la conexión P2P y [qrcode](https://www.npmjs.com/package/qrcode) para el QR, cargados desde jsDelivr con el import map de `index.html`.
- Sonidos con Web Audio, sin archivos.

## Estructura

```
index.html                   página única
manifest.webmanifest         instalación como app
sw.js                        caché sin conexión
assets/cartas/               40 cartas y el reverso
assets/logo/                 logo e íconos
src/
  main.js                    une red, juego y pantallas
  nucleo/baraja.js           baraja de 40: palo, índice, imagen
  nucleo/red.js              conexión P2P
  nucleo/almacen.js          guardar y leer sin romper si no hay almacenamiento
  comun/                     HTML, sonido y efectos compartidos
  juegos/catalogo.js         los juegos que se pueden elegir y sus modos
  juegos/sala.js             lobby, pausa, meta y cierre comunes (funciones puras)
  juegos/mesa.js             ayudas compartidas: bandos, tiempo y resultado
  juegos/vistas.js           marcador y podio para cualquier número de lados
  juegos/brisca/             config, reglas, partida y vistas de la brisca
  juegos/conquian/           config, reglas, partida y vistas del Conquián
  pantallas/                 inicio, monitor, proyector y jugador
  estilos/                   tokens, base, componentes y mesa
docs/                        requerimientos y reglas
```

Los tiempos de cada juego están en su `config.js`. Un juego nuevo va en su propia carpeta dentro de `src/juegos/` con `partida.js` (exporta `nuevaMano`, `acciones`, `tiempo` y `publico`) y `vistas.js` (incluye `tabla()`, la tabla de jugadas del celular). Se agrega a `catalogo.js` con sus modos y se registra en `sala.js` y en `pantallas/monitor/comun.js`.

## Licencia

MIT. Ver [LICENSE](LICENSE).
