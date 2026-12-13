# Requerimientos

## Roles

| Rol | Dispositivo | Qué hace |
|-----|-------------|----------|
| Monitor | Laptop del anfitrión | Crea la sala, elige el juego, el modo, el orden de los asientos y la meta. En la partida es un panel privado: la mesa, el marcador, cartas de cada asiento (solo cuántas), pausa y fin. Es el anfitrión: aplica todas las reglas. |
| Proyector | Ventana que abre el monitor, en la TV o proyector | La mesa para el público: QR, clave y jugadores al inicio; después el paño con los asientos alrededor, la mesa del juego y el marcador, sin botones. Lee la mesa que guarda el monitor en el mismo navegador. |
| Jugador | Celular | Ve su mano y hace sus jugadas: en brisca juega y cambia el triunfo; en Conquián pasa, toma, descarta y fuerza. Con el botón ? abre la tabla de jugadas del juego. |

El monitor no ve ninguna mano, así que el anfitrión también puede jugar desde su celular.

## Sala

1. Se entra con el QR o con la clave de 5 letras. Ya empezada la partida no entra nadie nuevo.
2. Menú con dos juegos, Brisca y Conquián, que se eligen tocando su tarjeta.
3. Modo individual o parejas. El botón Parejas se apaga si el juego no lo admite.

   | Juego | Individual | Parejas |
   |-------|------------|---------|
   | Brisca | 2, 3 o 4 | 4 |
   | Conquián | 2 o 3 | No |

4. En parejas, los asientos 1 y 3 juegan contra 2 y 4. El anfitrión mueve asientos con flechas en el lobby. No hay bots.
5. Meta: una mano, al mejor de 3 o al mejor de 5.

## Partida

1. Reglas en [reglas-brisca.md](reglas-brisca.md) y [reglas-conquian.md](reglas-conquian.md).
2. Brisca: turno de 20 segundos. Si se acaba, se juega la carta que menos se pierde: primero no triunfo, luego menos puntos, luego menos fuerza.
3. Brisca: pausa de 3 segundos tras cada baza para ver quién la ganó; 6 si el ganador puede cambiar el triunfo.
4. Conquián: 20 segundos para el cambio inicial y 30 por decisión. Si se acaba, se pasa la carta central o se descarta la carta más alta.
5. Si el jugador en turno está desconectado, se juega por él a los 3 segundos.
6. Resultado de la mano durante 9 segundos y sigue la siguiente, hasta llegar a la meta.
7. El anfitrión puede pausar en cualquier momento. Terminar espera a que se cierre la mano en curso.
8. Otra partida vuelve al lobby con los mismos jugadores.

## Información oculta

El orden del mazo, las capturas, las manos ajenas, la carta que cada quien pasa en el cambio inicial y los identificadores de los jugadores nunca salen del monitor. Cada celular recibe solo su mano. El proyector y el monitor solo ven cuántas cartas tiene cada quien. En el Conquián las combinaciones bajadas y la carta central son públicas.

## Extras

- Tabla de jugadas en el celular (botón ?), con cartas de ejemplo: el orden y los puntos en la Brisca, las combinaciones en el Conquián. Se cierra con la X, tocando fuera o con Escape.
- Animación de reparto. Respeta el movimiento reducido.
- Sonidos cortos generados en el navegador, con botón de silencio.
- Vibración en el celular cuando llega tu turno.
- Si alguien recarga, vuelve a su asiento. Si el monitor recarga, la mesa se reanuda con la misma clave.

## Fuera de alcance

- Otros juegos del manual: tute, chinchón, cinquillo, mus, escoba, siete y media y truco. El tute, el chinchón, el cinquillo y el mus se hicieron y se quitaron; siguen en el historial de git.
- Variantes del Conquián: nueve para bajar diez, diez para bajar once, sin cambio inicial y dos de oros como comodín.
- Bots.
- Cuentas de usuario o salas persistentes en servidor.
