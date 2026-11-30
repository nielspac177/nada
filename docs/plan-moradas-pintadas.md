# Nada: moradas pintadas, regreso a las moradas, música, licencia y repositorio

Estado: **plan, sin construir**. Fecha: 2026-11-29.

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

### 3. La pincelada, los cielos, el posproceso y los demonios
- Nuevo `src/render/paint.ts` (TSL): pincelada en espacio de mundo que modula color y relieve de muros, suelo y zócalo. Flujo por morada (remolino en VI, horizontal en IV, vertical en II). Fuerza 0 en el Carmelo.
- Cielo pintado por morada, reutilizando la cúpula y `setSky()` de `world.ts`.
- En `stage.ts`, junto al resplandor que ya existe: saturación, contraste, viñeta y grano de lienzo.
- `src/render/demons.ts`: siluetas y paleta según Schongauer y Goya.
- Si no se llega a 60 fps, un ajuste de calidad baja el detalle.

### 4. Volver a las moradas e iluminaciones por morada
- `game.ts`: guardar la semilla de cada morada para que al volver sea el mismo lugar. En la puerta del Carmelo, `X` cambia el destino; `E` entra.
- Al volver: la lección no se repite, hay menos enemigos, y se abre una sala que antes estaba sellada, con hallazgos nuevos (`src/sim/finds.ts`). Citas nuevas solo de pasajes verificados; lo inventado se rotula.
- `g.vision` pasa a ser por morada: una sola vez cada una, al azar, solo si el fraile no la persigue. Sin contador en pantalla.
- Guardado validado en `restore()`; una partida vieja se carga. Español completo en `src/i18n.ts` y `finds.es.ts`.

### 4b. El éxtasis después de la noche
- Pedido tuyo: para los carmelitas, después de la noche hay éxtasis, y el juego debe representarlo.
- Hoy la noche termina en un amanecer (`SUNRISE` en `src/main.ts`) y, tras la segunda, en la película del fuego.
- Propuesta: tras cada noche, al salir el sol, un tiempo breve en que el fraile no hace nada y no puede hacer nada: la pantalla se abre en luz y color (el cielo pintado en movimiento), suena un canto, y los mandos no responden. Se recibe; no se gana, no se repite a voluntad, no da poder.
- Los textos de los santos sobre el éxtasis se toman solo de pasajes comprobados (Teresa, *Moradas* VI y *Vida* 20; Juan, *Noche oscura* y *Llama*). No escribo ninguno de memoria.
- Para un carmelita: si el éxtasis sigue a la noche de este modo, y en cuál de las dos noches.

### 5. Música: sacra y tranquila mezcladas, con volumen
- Pedido tuyo: dejar la sacra, mezclarla con música más tranquila, y permitir bajar el volumen.
- Control de volumen en pantalla (y silencio), guardado entre sesiones.
- Hoy: cuatro cantos gregorianos y "Corruption" (`public/audio/`, `src/audio.ts`).
- Buscar piezas tranquilas con licencia abierta comprobada en la fuente (CC0 o CC BY): instrumentales lentas de vihuela, laúd, arpa o piano, y ambiente. Partir de `research_notes/Open music for Nada`.
- Propuesta: música tranquila en el Carmelo y en las moradas; el canto queda para la oración y el oratorio; las noches conservan su tensión. Cada pista se anota en `CREDITS.md`.
- Tú escuchas y eliges; yo no puedo juzgar si una pieza relaja.

### 6. Otros modelos
- `claudex-loop` / `codex-review`: Codex (ChatGPT) revisa este plan e inspecciona el código al final de cada etapa.
- `agent-bridge`: Gemini Carbon critica las capturas de cada morada y el shader; GLM y Kimi reciben tareas cerradas (pruebas, revisión del español). Grok no está entre los modelos que `agent-bridge` ofrece.
- Reglas: dos agentes nunca escriben los mismos archivos; ningún modelo escribe palabras de los santos de memoria; compruebo cada resultado.

## Límites que se mantienen
Sin barra hacia la Unión, sin final ganado por habilidad, la oración no es una técnica, las visiones no son premios, la ayuda no se invoca (`docs/design.md`). Publicar solo cuando tú lo digas.

## Verificación
- `npm test` (hoy 74 pruebas) y `npm run build` tras cada etapa. Pruebas nuevas: volver da el mismo mapa; la lección no se repite; una iluminación por morada como máximo; volver no sube la probabilidad; una partida vieja se carga.
- Navegador en `http://localhost:5184/?seed=7`: captura de cada morada, del Carmelo y de una noche, en inglés y español; medida de fps.
- Revisión de Codex por etapa. Lo que nadie haya jugado a mano se dice como no verificado.
- Para un carmelita: que el aspecto de cada morada y la idea de la luz desde el centro sean fieles a Teresa.
