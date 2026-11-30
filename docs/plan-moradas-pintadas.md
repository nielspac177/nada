# Nada: moradas pintadas, regreso a las moradas, música, licencia y repositorio

Estado: **plan, sin construir**. Fecha: 2026-11-29.

## Orden de trabajo (decidido por el dueño, 2026-11-29)

Pedido: "Mejora también la jugabilidad, pero aplica todos estos cambios en el plan, y luego vamos de forma secuencial mejorando cada dwelling."

Se avanza **una morada a la vez, en orden**, y no se pasa a la siguiente hasta cerrar la anterior. Cada morada pasa por los mismos cinco pasos:

1. **Texto.** Leer sus pasajes en `research_notes/Symbols/` y comprobar contra la fuente los que se vayan a usar.
2. **Aspecto.** Darle sus imágenes según el texto (`src/render/looks.ts`, `world.ts`). Lo que no venga del texto se marca como del juego.
3. **Jugabilidad.** Jugarla: que se vea lo bastante para pelear, que se entienda qué pide la puerta, que el ritmo no canse, que los mandos respondan. Arreglar lo que estorbe.
4. **Pruebas.** `npm test`, `npm run build`, capturas en el navegador (abierto con `?mute=1`), inglés y español.
5. **Registro.** Anotar en `CHANGELOG.md` y en `docs/design.md` qué imagen viene de qué pasaje.

| Morada | Estado |
|---|---|
| I | **Cerrada el 2026-11-29**, con límites: recorrida por el navegador en un mapa (semilla 7): sala con seis víboras, lectura de una inscripción y vista de la puerta estrecha. No la ha jugado una persona de principio a fin. |
| II | **Cerrada el 2026-11-29**, con límites: vista en el navegador (semilla 7): sala con ocho víboras y la puerta que no se mueve. El sonido (canto que vuelve, artillería lejana) **no lo ha oído nadie**: yo pruebo en silencio. |
| III y la primera noche | **Cerrada el 2026-11-29**, con límites: vistas en el navegador (semilla 7), una sala de día y una de noche. La guardia de tres minutos no la ha jugado nadie. Queda una pregunta abierta para el dueño: el texto dice que las sabandijas quedan atrás, y el juego pone diez víboras por sala. |
| IV | **Cerrada el 2026-11-30**, con límites: vistas en el navegador (semilla 7) las dos fuentes y el humo, con la quietud puesta a mano desde el depurador. El sonido del agua **no lo ha oído nadie**. Se puede caminar a través de las pilas (no tienen choque). |
| V | **Cerrada el 2026-11-30**, con límites: vistas en el navegador (semilla 7) la entrada, dos salas, el pasillo y el capullo por dentro y por fuera. Nadie la ha jugado. Son unos 35 segundos a pie desde la entrada hasta la puerta, casi sin nada que pase en el camino; puede hacerse largo. |
| VI y la segunda noche | **Cerradas el 2026-11-30**, con límites: vistas en el navegador (semilla 7) la entrada, una sala, el éxtasis completo y cuatro momentos del madero, con los tiempos puestos a mano desde el depurador. Nadie las ha jugado, y la lucha de cinco minutos sigue sin jugarse. Nadie ha oído el canto del éxtasis. |
| VII (el final) | **Cerrada el 2026-11-30**, con límites: vista en el navegador de principio a fin (de la segunda noche a la pieza, al Carmelo, a rezar, a atender al hermano y a la pantalla final), con los tiempos adelantados desde el depurador. Nadie la ha jugado ni ha oído las fieras lejanas. |

Lo que es de todo el juego y no de una morada (volver a las moradas, iluminaciones, éxtasis entre las noches, música y volumen, pincelada, espejos) se hace después de recorrer las siete, salvo que una morada lo necesite antes.

Hecho ya, fuera de las moradas: el aviso de la puerta estrecha, la licencia y el repositorio, y `?mute=1` en la dirección para abrir el juego en silencio.

**Arquitectura y avance (2026-11-30). El dueño dijo: "Sí, con la torre". HECHO: el palacio en el horizonte de las seis moradas, los planos de la I a la IV, y el rastro y la hora en el Carmelo. El plano de la V se hizo después, el mismo día. El plano de la VI se hizo después, el mismo día. El final (VII) se hizo después, el mismo día. Con eso todas las moradas tienen su plano. Lo que sigue es la propuesta tal como se aprobó; la torre terminó siendo un palacio de muchas torres.** "Como se diferencia la arquitectura de cada morada? para dar la sensación de que el jugador va avanzando? y quizá también cambios en el Carmel?"

Antes de este cambio, el plano no cambiaba: `generateDwelling()` no sabía en qué morada está, así que las seis salen con las mismas reglas (hasta siete salas unidas en fila, hasta cuatro laterales, las mismas arcadas). Solo cambian piedra, cristal, luz, cielo, sonido y objetos.

Idea central, de Teresa: las moradas envuelven el centro como las cubiertas de un palmito, y el Rey está en medio. Que en todas se vea a lo lejos **la misma torre del palacio**, más cerca en cada una. Duda: puede leerse como una barra hacia la Unión. Para evitarlo: sin número ni distancia en pantalla, oculta en las noches, y cerca no quiere decir entrar (en VI se cierran las puertas y en VII es el Rey quien mete).

| Morada | Plano (propuesta) | Imagen del texto |
|---|---|---|
| I | Muchas salas bajas y estrechas, pasillos torcidos | "las primeras piezas de las bajas" |
| II | Como la I, con ventanas rotas por donde llega el sonido | los que ya oyen |
| III | Plano recto y simétrico, salas iguales | la casa bien concertada |
| IV | Menos salas y más anchas, en torno a las fuentes | la pila que se ensancha con el agua (en la lectura, sin comprobar en español) |
| V | Un camino que se enrosca hacia una sala pequeña y cerrada | el capullo, "la casa a donde ha de morir" |
| VI | Espacios altos y muy abiertos, con las demás puertas cerradas | "cerrar las puertas de las Moradas" |
| VII (final) | Una sola pieza, con luz por dos ventanas | "dos ventanas por donde entrase gran luz" |

La columna "Plano" es del juego; solo la imagen es de Teresa.

En el Carmelo, hoy cambian el árbol del jardín (con el riego), las velas del hermano y la mañana al final. Propuesta: **el Carmelo no mejora, cambia lo que se ve en él.** Mismo plano y mismos trabajos. Tras cada morada, la luz cambia y queda un rastro sencillo de lo vivido (por ejemplo, el silencio tras la IV o las velas apagadas en la VI, que ya está). Ningún edificio nuevo como premio. Al final, Marta y María: el mismo patio y el mismo trabajo, con otra luz. Los rastros que no salgan de un pasaje se anotan como del juego.

Cuidado técnico: cambiar el plano toca las reglas (`src/sim/dungeon.ts`) y exige pruebas de que siempre se llega a la puerta, a la salida y a cada sala lateral. El mapa no se guarda con la partida, así que las partidas viejas deberían seguir cargando (hay que comprobarlo).

**Cielos pintados (pedido del 2026-11-30, hecho).** "puedes ponerle cielo a las ruinas? como cielos de pintura, o impresionistas como van gogh o monet". Están en `src/render/sky.ts`: se pintan en el momento, sin imágenes descargadas. I Goya, II Van Gogh, III–V Monet, VI El Greco. Son manera, no contenido: sin sol, luna ni estrellas. La morada VI ya tiene cielo, pero su piedra espera a sus pasajes.

**El cielo del Carmelo (2026-11-30, hecho).** "quiero que carmel tenga el cielo como starry night, excepto durante las noches oscuras, ahi podemos poner algo mas tenebroso". Está en `src/render/sky.ts` (`HOME_SKY`). En casa siempre es una noche clara; el amanecer sale solo después de cada noche oscura y en la última mañana. Pintar los tres cielos tardó unos 0,34 segundos en esta computadora (antes de los últimos retoques), solo la primera vez. `public/sky/dusk.jpg` y `morning.jpg` ya no se usan, pero siguen en el repositorio.

**Todo de cristal (2026-11-30, hecho).** "Se puede hacer que las ruinas parezcan como hechas de cristal en todas las moradas? como dice teresa" y "more like a crystal architecture too, and also, as we progress in the dwellings, a more transparent, like water almost". El material está en `src/render/crystal.ts`. La claridad de cada morada es `clear` en `looks.ts`: 0, 0.15, 0.3, 0.52, 0.72 y 0.9. Medido en esta computadora a 1920×1080, sin el resplandor final: Carmelo 2,3 ms por cuadro, I 2,9, III 3,1 y VI 3,5 (antes de afinar por última vez la forma de los muros). Sin medir en una computadora modesta ni en un teléfono.

## Contexto

Hoy las seis moradas en ruinas comparten la misma piedra gris y solo cambian de niebla y luz (`MOODS.ruin1..6` en `src/render/stage.ts`). El muro y el zócalo tienen el color fijado por un solo interruptor `carmel` (`src/render/world.ts`). No se puede volver a una morada ya pasada: `newDwelling()` en `src/sim/game.ts` siempre va a `cleared + 1` y genera un mapa nuevo. Hay una sola iluminación (`g.vision`). El repositorio es público y no tiene licencia.

Decisiones tuyas, ya tomadas:
- Iluminaciones: **una por morada, nunca buscada**. Volver no aumenta la probabilidad.
- Estilo: **cada morada, su pintor**. El Carmelo sigue sobrio.
- Licencia: **MIT** (código) + **CC BY 4.0** (textos y arte propios).
- Música: **más relajante**, no necesariamente sacra.

## Lo que dijo tu amiga, y qué cambia

| Lo que dijo | Qué hago con ello |
|---|---|
| "At least make the dwellings different!!" | Etapas 2 y 3. |
| "I just kept going in and out of the narrow gate bc I didn't think I was making any progress" | Etapa 0. Es un fallo real: el juego no le dijo por qué la puerta no la dejaba pasar. |
| "It will become harder to render… not a web application" | Presupuesto fijo: 60 fps en un portátil con gráfica integrada, en el navegador. Starry Nightrider demuestra que se puede: es una página web con three.js r187, la misma versión que Nada. |
| "Using original art would make it really interesting" | Las pinturas antiguas se usan como referencia de paleta y pincelada. Lo que se ve en el juego es arte nuevo. |
| "How not to make a cliché ice castle… why is it crystal?" | Ver la sección siguiente. |

## Por qué es de cristal, y cómo evitar el castillo de hielo

Teresa lo dice así (ya está en el juego, verificado, *Castillo interior* I.1.2): "I thought of the soul as resembling a castle, formed of a single diamond or a very transparent crystal, and containing many rooms…".

El cristal no es frío ni decoración: es **transparencia a la luz**. El Rey vive en el centro y su luz atraviesa todo el castillo. (Teresa añade que el pecado es como un paño negro sobre el cristal; esto lo digo de memoria y hay que comprobarlo en I.2 antes de escribirlo en el juego.)

Tu propia lectura (de tu conversación con Catherine, 2026-11-29): Dios vive en lo más hondo del castillo; los apegos, el pecado y las distracciones ponen una niebla en todas las moradas; al avanzar hay menos niebla y el alma refleja más la luz de Dios.

Esto ya tiene sitio en el código: cada morada tiene su `density` de niebla en `MOODS` (`src/render/stage.ts`). Hoy esos valores no siguen ningún orden. En la etapa 2 se ordenan: niebla espesa y sucia en la I, cada vez más fina y más clara hacia dentro.

Un cuidado: tú dijiste que la niebla "la despejamos con oración y meditación". En el juego la niebla debe adelgazar por la morada en que se está, no porque el jugador pulse la tecla de orar; si no, la oración se vuelve una técnica que rinde, y `docs/design.md` lo prohíbe.

Propuesta de diseño, mía y sujeta a tu juicio:
- Nada de hielo, azul frío ni picos. El material es piedra en ruinas que **deja pasar luz desde dentro**, cálida, como alabastro o vidrio viejo.
- La luz viene **del centro**, no del cielo. En la morada I los muros son opacos y están cubiertos de barro; en cada morada siguiente son un poco más traslúcidos.
- Esto también responde al "no sentía progreso": el lugar mismo cambia. No es una barra ni un número. Duda honesta: puede rozar la regla "sin barra hacia la Unión". La VI debe seguir siendo oscura y tormentosa para que la luz no se lea como un marcador. Tú decides.

## Lo que aprendí de Starry Nightrider

Lo miré con el navegador; no hizo falta instalar `rea`. Sus técnicas:
1. Un campo de pinceladas calculado en el shader: toques con azar propio, vetas de cerdas, borde iluminado (empaste), puntas afinadas.
2. Un mapa de flujo que da la dirección de la pincelada, sacado del cuadro.
3. El cuadro mismo como cielo, que se mueve a lo largo de ese flujo.
4. Pinceladas más grandes con la distancia.
5. Posproceso: resplandor, contorno, saturación, contraste, viñeta, grano de lienzo.

Tomamos las técnicas, no su código ni sus texturas (no tienen licencia abierta, y `docs/design.md` prohíbe copiar juegos). Ellos usan WebGL con GLSL; Nada usa `three/webgpu` con TSL, así que el shader se escribe de nuevo.

Sobre `rea`: su instalación (`npx rea-agents setup`) ejecuta código de terceros y reescribe la configuración de los agentes. No lo instalo yo, y no hace falta. Si lo quieres, lo instalas tú.

## Etapas (cada una se puede publicar sola)

### 0. Que la puerta estrecha explique por qué no abre
- Revisar en `src/sim/game.ts` (cerca de las líneas 677–700 y la función de objetivo, ~1265) qué ve el jugador cuando la puerta lo rechaza en cada morada.
- Cada rechazo debe dejar una línea clara y distinta en pantalla, y una señal en el mundo (la puerta, la luz), sin decirle la solución como una receta.
- Prueba nueva: tras un rechazo, el objetivo en pantalla cambia.

### 1. Licencia y repositorio
- `LICENSE` (MIT) y `LICENSE-CONTENT.md` (CC BY 4.0 para textos inventados, dibujos, películas y cielos propios). Lo de terceros conserva su licencia según `CREDITS.md` (p. ej. `salve.mp3` es CC BY-SA 3.0).
- `package.json`: `"license": "MIT"`, descripción, autor.
- Con la skill `repo-excellence`: `README.md` (captura, enlace para jugar, controles, cómo correrlo), `CHANGELOG.md`, `CONTRIBUTING.md`, y pruebas en GitHub Actions antes del despliegue.
- `paper-code-repo` no aplica (es para el código de un artículo científico). De ahí tomo solo `CITATION.cff`.

### 2. Cada morada con su identidad
- Nuevo `src/render/looks.ts`: tabla `LOOKS[depth]` con paleta, traslucidez, piezas de escena y parámetros de pincelada. `buildWorld(level, seed, look)` la usa en lugar del interruptor `carmel`. `MOODS` se alinea con la misma tabla.

| Morada | Lo que dice Teresa (se verifica en `research_notes/` antes de escribir) | Tradición pictórica | Escena |
|---|---|---|---|
| I | Casi no entra luz; sabandijas del cerco | Bestiario medieval, El Bosco | Barro, raíces, muros opacos, ocres y negro |
| II | Se oye la llamada | Miniatura gótica, Giotto | Arcos apuntados, azul ultramar, estrellas doradas |
| III | Vida ordenada y seca | Fra Angelico, Zurbarán | Claustro limpio, cal, luz dorada dura |
| IV | Las dos fuentes | Monet (nenúfares) | Agua en el suelo, reflejos, verdes y violetas |
| V | El gusano de seda | Monet (Catedral de Ruan) | Piedra disuelta en luz blanca, hilos, capullos |
| VI | Heridas de amor y grandes trabajos | El Greco (Vista de Toledo), Van Gogh | Cielo de tormenta en remolino, muros alargados |
| Noches | (Juan de la Cruz) | Goya (Pinturas negras), Schongauer, Grünewald | Negro, tierra, figuras sin rostro |
| Carmelo | | Zurbarán, Sánchez Cotán | Como hoy |
| Amanecer | | Monet (Impresión, sol naciente) | El amanecer que ya existe, con esa paleta |

- Todos son de dominio público. Las reproducciones se toman solo de Wikimedia Commons o de museos con acceso abierto; se comprueba la licencia de cada archivo y se anota en `CREDITS.md`.
- **Tu parte:** tú eliges los cinco colores de la morada IV en `looks.ts`; yo dejo el sitio preparado y explico qué hace cada uno.

### 2 revisada (2026-11-29): lo que Teresa dice de cada morada

La tabla de arriba la escribí antes de leer el texto y queda **sustituida** por esta. Fuente: `research_notes/Symbols/teresa.md`. Yo comprobé contra CCEL (inglés, Stanbrook) y contra el escaneo de la edición de Navarro Tomás de 1910 (español) los pasajes de la morada I marcados con ✔; el resto está en el archivo y falta mi comprobación.

**Tres hallazgos que cambian el diseño:**

1. **Teresa no habla de niebla.** En las *Moradas* en español no aparecen "niebla", "neblina" ni "bruma" (solo "tinieblas"). Lo que oscurece el cristal es: un **paño muy negro** puesto sobre un cristal que está al sol ✔, **pez** (brea) sobre el cristal ✔, **agua negrísima** y de mal olor, y **tierra en los ojos** de quien entra en una pieza llena de sol ✔. La niebla que adelgaza de morada en morada no es suya; la niebla del juego queda como atmósfera, sin significado. **Corregido el 2026-11-30:** eso vale para las *Moradas*. En la *Vida* 40.5 sí aparece: el pecado mortal cubre de «gran niebla» el espejo del alma.
2. **El sol no se apaga nunca.** "Aquel sol resplandeciente que está en el centro del alma, no pierde su resplandor y hermosura, que siempre está dentro de ella" ✔. La traducción inglesa dice "totally eclipsed" ✔, y ahí se aparta del original. La pieza está clara; lo tapado es el alma, o los ojos.
3. **Teresa casi no nombra colores, ni gradúa la luz morada por morada.** Nombra negro, blanco y oro. De la luz habla solo en la I ("no llega casi nada la luz que sale del palacio donde está el Rey" ✔), la da a entender en la IV, y en la VII el Sol alumbra desde el centro hacia fuera. No hay base en el texto para dar un color a cada morada. Lo que distingue a cada una son sus **imágenes**.

Además, el castillo **no es una fila de salas**: las moradas envuelven el centro "como un palmito", con piezas arriba, abajo y a los lados.

| Morada | Imágenes de Teresa (lugar) | Cómo se vería en el juego (propuesta) |
|---|---|---|
| I | Cristal con pez y paño negro; casi no llega la luz; tierra en los ojos; sabandijas, culebras y víboras en la ronda y las primeras piezas bajas (I.2) | Muros de cristal manchados de brea negra, con luz debajo. La sala no está oscura: lo que estorba es polvo en los ojos, sobre la pantalla. |
| II | Los sordomudos que empiezan a oír; las "voces" son sermones, libros, gente buena, enfermedades; artillería; la cruz como arma (II) | Es una morada de oído más que de vista: la campana, voces lejanas, estruendo. La brea empieza a faltar en algunos muros. |
| III | La casa bien ordenada; el joven rico; sequedad; un camino de un año con ventas, nieve, ríos crecidos y serpientes; pajarillos que aprenden a volar (III) | Todo en su sitio, limpio y seco. Sin agua en ninguna parte. |
| IV | Las dos fuentes: una con arcaduces y ruido, otra en el mismo nacimiento, que se llena sin ruido; un brasero que no se ve, con perfumes; el silbo del pastor; el erizo o la tortuga (IV.2–3) | Dos pilas de agua, una ruidosa y una callada. Humo de perfume sin fuego a la vista. Casi ninguna sabandija. |
| V | El gusano de seda, el capullo, la mariposica blanca; la cera y el sello; la bodega del vino; solo "lagartijillas" (V.1–2) | Capullos e hilos de seda; mariposas blancas pequeñas. |
| VI | El cometa y el trueno sin ruido; la herida sabrosa; la centella del brasero; la paja y el ámbar; la ola grande y la navecica; la joya en un relicario de oro cerrado; el sol tras un velo delgado como diamante (VI) | Luz que cae de golpe; chispas; oro cerrado. Los trabajos acaban "como si no hubiera habido nublado". |
| VII | Una nube de grandísima claridad; la lluvia que cae en un río; una luz que entra por dos ventanas y se hace una; el Rey en su palacio mientras fuera se oye la guerra; Marta y María juntas (VII) | Claridad y silencio. Las fieras se oyen fuera y ninguna entra. |

**No están en el Castillo** (según la lectura): niebla, foso, puente levadizo, escalera, colores por morada, el ángel del dardo (ese está en la *Vida* XXIX). Los sapos están en la *Vida* (XIII, XXII), no en las *Moradas*; hoy el juego los pone en las moradas.

**Los pintores** quedan como manera de pintar, no como contenido (regla 4 de `docs/design.md`).

**Orden de construcción propuesto:** la morada I primero (brea sobre cristal, polvo en los ojos), porque es la que el texto describe con más detalle y la que todo jugador ve. Luego la IV y la V, que tienen las imágenes más claras.

### Idea de Catherine, guardada para cuando sigamos (2026-11-29)

Sus palabras: "So maybe make the castle out of mist and fog and mirrors and then it becomes transparent and more like crystal as you move on" y "I think the mirrors are important".

Cómo queda frente a los textos:
- **Volverse más transparente, más cristal, al avanzar:** va con Teresa. El cristal es suyo, y la luz del centro llega más cuanto más adentro.
- **Los espejos:** tienen base en Juan. El *Cántico*, canción 12, habla de la "cristalina fuente" y de sus "semblantes plateados" donde se quieren ver reflejados los ojos deseados (ya citado en `research_notes/Carmelite readings and Rumi/notes.md`, trad. Lewis). Falta buscar si Teresa usa el espejo; creo recordar que sí en la *Vida*, pero **no lo he comprobado** y no se usa hasta comprobarlo.
- **Niebla y bruma:** no son de Teresa (ver arriba). Pueden servir de atmósfera, sin darles sentido.

**Hecho el 2026-11-30.** Se buscó y se leyó, y Catherine tenía razón: el espejo y la niebla están juntos en *Vida* 40.5. La fuente de Juan es la fe, así que no es uno de estos espejos. Pasajes y decisiones: «The mirrors» en `docs/design.md`.
- `findMirrors` (`dungeon.ts`) elige el lugar sin usar el azar, así que los mapas no cambian; las pruebas miran 60 semillas de cada morada de la I a la VI, y la VII. `src/render/mirror.ts` dibuja un reflejo real (`reflector` de three.js): no se dibuja al fraile hasta la VII y las sombras no se vuelven a calcular en ese momento. Su sombra sí puede verse en el espejo.
- Coste en este Mac (WebGPU, 2,79 millones de píxeles, mediana de 14): III, 4,7 ms con los dos espejos y 3,2 sin ellos; VII, 5,3 y 4,4. En pantallas táctiles el reflejo es más pequeño. **No se ha medido en un teléfono.**
- Visto en el navegador: I (con niebla y con iluminación), II, III, VI y VII con WebGPU; III también con WebGL2 y en español. **Sin ver:** los de la IV y la V, los espejos de noche y la pantalla de un teléfono.

### 3. La pincelada, los cielos, el posproceso y los demonios
- Nuevo `src/render/paint.ts` (TSL): pincelada en espacio de mundo que modula color y relieve de muros, suelo y zócalo. Flujo por morada (remolino en VI, horizontal en IV, vertical en II). Fuerza 0 en el Carmelo.
- Cielo pintado por morada, reutilizando la cúpula y `setSky()` de `world.ts`.
- En `stage.ts`, junto al resplandor que ya existe: saturación, contraste, viñeta y grano de lienzo.
- Demonios según Schongauer y Goya: **hecho el 2026-11-30** en `src/render/etch.ts`. `demons.ts` solo tiene las figuras que se ven mientras cargan los modelos, así que el cambio está en los modelos que ve el jugador. Las líneas de tinta van fijas al cuerpo y, si son demasiado finas, pasan a ser un tono uniforme. Las púas de la gula y la soberbia se colocan según la forma del modelo.
- **Error que ya estaba publicado:** ninguna criatura palidecía antes de golpear. Las mallas se dibujaban antes de tener colores propios, y el material se creaba sin ellos. Se comprobó en el sitio publicado y en la versión corregida con la misma escena. Ahora se llama a `setColorAt` al crear cada malla, y el tono es más claro. **No hay prueba automática**, porque es dibujo. Nadie ha jugado un combate completo con este cambio: ahora puede ser más fácil.
- Si no se llega a 60 fps, un ajuste de calidad baja el detalle.

### 4. Volver a las moradas e iluminaciones por morada

**Hecho el 2026-11-30.** `X` en la puerta del Carmelo. La semilla de cada morada se guarda en `places`, y lo decidido sobre cada iluminación en `fates`. Una partida antigua se carga, y la morada se crea y se guarda la primera vez que se vuelve. Las pruebas revisan 600 mapas con arco tapiado, y también que en 240 partidas volver cinco veces más dé exactamente las mismas iluminaciones. En el navegador se vio la morada I (semilla 7): arco tapiado, iluminación, regreso y lectura en la sala nueva. **No se vieron en el navegador los arcos ni las iluminaciones de la II a la V**, y nadie lo ha jugado. No se puede volver después de la segunda noche. Lo que sigue es el plan original.

- `game.ts`: guardar la semilla de cada morada para que al volver sea el mismo lugar. En la puerta del Carmelo, `X` cambia el destino; `E` entra.
- Al volver: la lección no se repite, hay menos enemigos, y se abre una sala que antes estaba sellada, con hallazgos nuevos (`src/sim/finds.ts`). Citas nuevas solo de pasajes verificados; lo inventado se rotula.
- `g.vision` pasa a ser por morada: una sola vez cada una, al azar, solo si el fraile no la persigue. Sin contador en pantalla.
- Guardado validado en `restore()`; una partida vieja se carga. Español completo en `src/i18n.ts` y `finds.es.ts`.

### 4b. El éxtasis después de la noche
- Pedido tuyo: para los carmelitas, después de la noche hay éxtasis, y el juego debe representarlo.
- Hoy la noche termina en un amanecer (`SUNRISE` en `src/main.ts`) y, tras la segunda, en la película del fuego.
- **Lo que dice Juan (comprobado en CCEL, trad. Peers, 2026-11-29).** Los éxtasis pertenecen a la etapa **entre** las dos noches, no a después de la segunda: "Hence arise the raptures and trances and dislocations of the bones which always happen when the communications are not purely spiritual… as are those of the perfect who are purified by the second night of the spirit, and in whom these raptures and torments of the body no longer exist" (*Noche oscura* II.1.2). El *Cántico* dice lo mismo (XIII.7, según `research_notes/Symbols/john.md`; este no lo comprobé yo). Tras la segunda noche lo que hay es paz, toques de unión y la llama que no da pena.
- **Consecuencia para el juego.** El éxtasis va después de la **primera** noche y durante las moradas IV a VI. Después de la segunda noche no hay éxtasis: hay quietud y unión. Poner un éxtasis tras la segunda noche iría contra el texto.
- Propuesta original (ahora solo para después de la primera noche): al salir el sol, un tiempo breve en que el fraile no hace nada y no puede hacer nada: la pantalla se abre en luz y color (el cielo pintado en movimiento), suena un canto, y los mandos no responden. Se recibe; no se gana, no se repite a voluntad, no da poder.
- Los textos de los santos sobre el éxtasis se toman solo de pasajes comprobados (Teresa, *Moradas* VI y *Vida* 20; Juan, *Noche oscura* y *Llama*). No escribo ninguno de memoria.
- Para un carmelita: si el éxtasis sigue a la noche de este modo, y en cuál de las dos noches.

### 5. Música: sacra y tranquila mezcladas, con volumen

**Volumen: hecho el 2026-11-30.** Control en la pantalla inicial, teclas `N`, `-` y `=`, y un botón en el teléfono. Se guarda en `nada-volume`. Toda la música pasa ahora por el mezclador del navegador (`src/audio.ts`), porque los iPhone no dejan cambiar el volumen de un elemento de audio. **Nadie lo ha oído**, y no se ha probado en un iPhone. Desde la revisión con otros modelos, las películas pasan por el mismo mezclador (antes el volumen se ponía en el propio vídeo). Se midió en el navegador de escritorio sin altavoces: al bajar del 80 % al 20 %, la salida pasa de 0,57 a 0,04, y al 0 % es cero.

**Música: hecha el 2026-11-30.** El dueño aprobó las cuatro primeras de la tabla ("Sí, descarga esas"). Se comprobó la suma de verificación de cada archivo. Sonoridad medida con `ebur128` (LUFS): las cuatro nuevas -23,4 a -23,5 después de igualarlas; `salve` -20,7, `dies` -24,4, `ecce` -18,8, `veni` -17,8 y `corruption` -14,3. Esta última bajó de 0,16 a 0,10 en el juego. Las listas están en `MUSIC` (`src/audio.ts`). En el navegador se vio que el laúd empieza solo después de la *Salve*; **nadie ha oído la mezcla**. Pesan unos 8 MB más, y cada pieza se carga cuando le toca.

**Vídeos (pedido del 2026-11-30, hecho).** "que se skippen los videos, o se pase al siguiente video cuando estamos viendos los videos cerca a lecter". `E` o "Saltar" a partir del primer segundo; en el atril, `X` o "Siguiente". El fuego del final de la segunda noche sigue sin poder saltarse, porque allí el diseño quita el control al jugador; queda a decisión del dueño.

Candidatas que se revisaron, con la licencia leída en su ficha:

| Pieza | Intérprete | Licencia | Ficha |
|---|---|---|---|
| *Adieu mes amours*, laúd, 1536 | Christian Velascovazquez (E-LAUTE) | CC BY-SA 4.0 | https://researchdata.tuwien.ac.at/records/fhdqa-5zq12 |
| *Elslein*, laúd, 1533 | Talitha-Cumi Witmer (E-LAUTE) | CC BY-SA 4.0 | https://researchdata.tuwien.ac.at/records/mtf97-p8r03 |
| *Das erst Priamell*, laúd, 1523 | Leon Jänicke (E-LAUTE) | CC BY-SA 4.0 | https://researchdata.tuwien.ac.at/records/q84xc-z1g93 |
| Bach, zarabanda de la suite n.º 1, violonchelo | John Michel | CC BY-SA 3.0, con permiso confirmado en Commons | https://commons.wikimedia.org/wiki/File:JOHN_MICHEL_CELLO-J_S_BACH_CELLO_SUITE_1_in_G_Sarabande.ogg |
| Tárrega, *Recuerdos de la Alhambra*, guitarra | Carlo Alberto Boni | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Recuerdos_de_la_Alhambra.ogg |
| Satie, *Gymnopédie* n.º 1 | Kevin MacLeod | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_Erik_Satie_Gymnopedie_No_1.ogg |

Descartadas: la zarabanda de Casals (viene de un CD restaurado en 2000 y solo consta como dominio público en la UE); la *Gymnopédie* de Alciatore (la ficha justifica el dominio público de la obra, no el de la grabación); y la de Laucke (la ficha mezcla dominio público y CC BY-SA 4.0; habría que aclararlo antes de usarla).

- Pedido tuyo: dejar la sacra, mezclarla con música más tranquila, y permitir bajar el volumen.
- Control de volumen en pantalla (y silencio), guardado entre sesiones.
- Hoy: cuatro cantos gregorianos y "Corruption" (`public/audio/`, `src/audio.ts`).
- Buscar piezas tranquilas con licencia abierta comprobada en la fuente (CC0 o CC BY): instrumentales lentas de vihuela, laúd, arpa o piano, y ambiente. Partir de `research_notes/Open music for Nada`.
- Propuesta: música tranquila en el Carmelo y en las moradas; el canto queda para la oración y el oratorio; las noches conservan su tensión. Cada pista se anota en `CREDITS.md`.
- Tú escuchas y eliges; yo no puedo juzgar si una pieza relaja.

### 6. Otros modelos
- `claudex-loop` / `codex-review`: Codex (ChatGPT) revisa este plan e inspecciona el código al final de cada etapa.
- `agent-bridge`: Gemini Carbon critica las capturas de cada morada y el shader; GLM y Kimi reciben tareas cerradas (pruebas, revisión del español). Grok está en `agent-bridge` a través de Cursor: pide confiar en la carpeta y puede cobrarse aparte, así que no se usa sin el permiso del dueño.
- Reglas: dos agentes nunca escriben los mismos archivos; ningún modelo escribe palabras de los santos de memoria; compruebo cada resultado.

**Revisión del 2026-11-30** (todo lo hecho desde `72aeac3` hasta `8bfa00d`; solo lectura; ningún modelo cambió el proyecto):

| Modelo | Encargo | Resultado |
|---|---|---|
| Codex (gpt-6.1-sol) | El código | Pidió cambios: 4 hallazgos, los 4 válidos. No ejecutó el juego ni las pruebas. |
| Kimi | El español | Pidió cambios: 8 hallazgos. |
| GLM | Las pruebas | Dos intentos **no cuentan**: gastó en razonar el límite de 32 000 tokens de respuesta (`finish=length`). Dividido en tres encargos pequeños sobre `bc309c0`: aprobó uno con 3 hallazgos leves y pidió cambios en los otros dos, 8 hallazgos en total. |
| Gemini Carbon | Las capturas y el shader | El primer intento **no cuenta**: no puede listar carpetas y no tenía los nombres de las capturas. No le faltaba ningún permiso para el juego; solo se le negó un archivo ajeno. Con la lista de nombres y los mismos permisos vio las 28 y pidió cambios: 7 hallazgos. Se compararon cinco de sus descripciones con las imágenes y coinciden. |

- **R001 (alta), corregido.** Si la primera noche empezaba durante una iluminación, las criaturas no atacaban en toda la noche. En el Carmelo, donde las criaturas solo se mueven de noche o cuando vuelve la oscuridad, pasaba lo mismo si el fraile llegaba durante una iluminación. La quietud de la IV tenía ese mismo fallo al volver a casa, y Codex no lo había visto. `endLights` termina ambas en `travel` y en `beginNight`.
- **R002 (media), corregido.** Con la puerta de la II a la espera, tras pasar por la I aparecía el mapa de la I, y tras recargar, uno nuevo. `built` guarda qué morada está construida de verdad. Si hay que rehacer la II, las velas se apagan, vuelve la criatura vieja y el crepúsculo no se repite.
- **R003 (media), corregido.** El volumen de las películas. No se ha probado en un iPhone.
- **R004 (baja), corregido.** El rastro del Carmelo al amanecer. Se vio en el navegador que el Carmelo se vuelve a construir; no hay prueba automática.
- **Kimi, aceptado:** cuatro títulos de lecturas y el banco del mapa, y cuatro frases propias mejoradas (dos con otra redacción). Para *A neighbour's voice* se usa «La voz de un vecino», el título de la película, y no «La voz del prójimo». La prueba del español no miraba palabras sueltas ni títulos; ahora hay otra que comprueba todos los títulos y las etiquetas del mapa.
- **Kimi, rechazado:** quitar el espacio de «80 %». La norma del español lo pide.
- **Kimi, pendiente:** la cita del ave y el hilo le parece dudosa, aunque coincide con la fuente en línea. No se toca de memoria. Hay que compararla con una edición crítica, como todas las citas en español.

- **GLM, corregido:** `worked` y `prayed` se guardan (última mañana); `restore` amuebla la III en la primera noche. Se reforzaron las pruebas de la habitación tapiada (al sacar los textos de ella a propósito, falla), del camino siguiente y del final (recarga entre trabajo y oración, y riego del huerto).
- **GLM, rechazado:** la iluminación de la III tras recargar de noche (de noche no llega, y `newDwelling` la prepara al volver) y la quietud al caer la noche (solo hay quietud en la IV, donde no empieza ninguna noche).
- **GLM, decisión del dueño:** al recargar en la primera noche se salta lo que quede de la vigilia. El código lo hace a propósito.
- **Carbon, corregido:** durante una iluminación, el relieve y el brillo del cristal siguen ahora a lo que se ve (`coat`) y no a la pez; visto en la I en el navegador, con WebGPU. Dos `smoothstep` tenían los límites al revés, y eso no está definido en WebGL2; **no se ha probado en WebGL2**.
- **Carbon, confirmado y pendiente de que elija el dueño:** el modo retro viene activado (420 píxeles en el lado corto); la luna sale con forma de huevo; los remolinos del cielo no se corrigen por la altura de la cúpula; la pez es una mancha negra sin relieve; el palacio es liso y opaco; el cielo de la VII es apagado; la luz de la puerta de vuelta solo se ve por delante; en `carmelo-noche-oscura.jpg` se pisan los pensamientos, y en `cristal-6.jpg` el nombre de la morada casi no se lee sobre la torre.
- **Carbon, ya conocido:** a través de un muro no se ven otros muros (está anotado en `crystal.ts`). Su arreglo puede hacer el cristal menos transparente, y el dueño lo pidió casi como agua: hay que probarlo antes.
- **Carbon, sin comprobar:** los demás cambios de aspecto que propone (brillo, ondas del suelo, pinceladas, color de la II y la V) y sus estimaciones de rendimiento.
- **Límite de la revisión de Carbon:** 13 de las 28 capturas son de antes del cristal (`cielo-*`, `palacio-*`, `morada-1-*`, `morada-4-*`, `morada-5-*`). Lo que dice de sus muros y bloques puede no valer ya, y no se le avisó.

**Cambios de aspecto (pedidos del 2026-11-30, hechos).** El dueño pidió arreglar los seis puntos confirmados: «Y luego arregla todo esto».

1. **Modo retro:** apagado al abrir; `P` lo activa. Límite: 3 millones de píxeles en el ordenador y 1,2 en pantallas táctiles (`src/render/pace.ts`). Si la media de 90 fotogramas pasa de 25 ms, baja la resolución (85, 70 y 55 %). Si en la más baja no mejora al menos un 10 %, vuelve al 100 %. No vuelve a subir si el juego solo fue lento un rato.
2. **Textos:** `clearSpot` (`src/place.ts`) busca el sitio libre más cercano. En el navegador, a 740×941 y 375×812, cinco pensamientos no se pisaron ni taparon otros textos en seis comprobaciones mientras subían. El caso con una cita en pantalla solo está en la prueba automática. Si no queda sitio, el texto se pone donde tocaba. Los botones del teléfono no se tienen en cuenta.
3. **Luna y remolinos:** las distancias se miden sobre la cúpula (`onDome`, `away`, `round` en `sky.ts`). Cambia las pinceladas de todos los cielos. En lo más alto todavía se juntan los trazos. El centro de la cúpula está 40 m por debajo del suelo, y puede quedar una deformación leve.
4. **Pez:** refleja un poco el cielo cuando se mira de lado; casi nada de noche. Ese brillo es del juego, no de Teresa.
5. **Palacio:** `farCrystalMaterial`. Muestra el cielo desviado por cada cara; no es una transparencia real.
6. **VII y puerta:** paleta nueva y `sky` de 0,34 a 0,5. El velo de la puerta es muy tenue porque, al llegar, la cámara mira al fraile a través de ella.

**Medido en este Mac** (WebGPU, 2,79 millones de píxeles, con resplandor, mediana de 14 fotogramas hasta que la GPU termina): I 4,8 ms, III 6,0 y VI 4,2. Con la resolución del modo retro (0,22 millones): 2,1 en las tres. Para que three.js vuelva a dibujar la escena en cada medida hay que avanzar `nodeFrame`; la primera prueba no lo hizo y no vale.

**Comprobado:** en el navegador, I, II, III, VI y VII, y los tres cielos del Carmelo; la II y la VI también con WebGL2 (`?webgl=1`). **Sin comprobar:** el rendimiento con WebGL2, un teléfono de verdad y un equipo modesto. **Sin cambiar:** la transparencia entre muros y las demás propuestas de Carbon.

**La IV, la V y las noches, vistas el 2026-11-30** en el navegador con WebGPU, sin errores. La IV (las dos fuentes, el humo de la quietud y el palacio) y la segunda noche (el tronco con agua) están bien. En la primera noche, el cielo se miró antes de terminar de oscurecerse. **La V se veía blanca y gris, como un castillo de hielo**, lo que había dicho Carbon: se cambió la paleta del cielo (oro, rosa y azul, a la manera de las catedrales de Monet), el aire (`air` y `fog` tienen que ser del mismo color), la luz y el brillo del cristal. Los colores son del juego, no de Teresa. La puerta de vuelta sigue muy brillante. `morada-5-dentro.jpg` y las demás capturas antiguas que no se han cambiado siguen siendo de antes.

## Límites que se mantienen
Sin barra hacia la Unión, sin final ganado por habilidad, la oración no es una técnica, las visiones no son premios, la ayuda no se invoca (`docs/design.md`). Publicar solo cuando tú lo digas.

## Verificación
- `npm test` (hoy 74 pruebas) y `npm run build` tras cada etapa. Pruebas nuevas: volver da el mismo mapa; la lección no se repite; una iluminación por morada como máximo; volver no sube la probabilidad; una partida vieja se carga.
- Navegador en `http://localhost:5184/?seed=7`: captura de cada morada, del Carmelo y de una noche, en inglés y español; medida de fps.
- Revisión de Codex por etapa. Lo que nadie haya jugado a mano se dice como no verificado.
- Para un carmelita: que el aspecto de cada morada y la idea de la luz desde el centro sean fieles a Teresa.
