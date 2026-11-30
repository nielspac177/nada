// Spanish. The rules of the game keep speaking English; this file translates
// each line as it reaches the screen, so saved games and tests do not change.

import { QUOTES } from './sim/quotes';
import { QUOTES_ES } from './sim/quotes.es';
import { FINDS } from './sim/finds';
import { FINDS_ES, THOUGHTS_ES } from './sim/finds.es';

export type Lang = 'en' | 'es';

function pickLang(): Lang {
  try {
    const asked = new URLSearchParams(location.search).get('lang') ?? localStorage.getItem('nada-lang');
    if (asked === 'es' || asked === 'en') return asked;
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  } catch {
    return 'en';
  }
}
export const lang: Lang = typeof document === 'undefined' ? 'en' : pickLang();

const ES: Record<string, string> = {
  // Title and fixed screens
  'Sound': 'Sonido',
  'Sound: off': 'Sonido: apagado',
  'The First Dwelling': 'La Primera Morada',
  'Begin': 'Empezar',
  'Continue': 'Continuar',
  'Start again from the first dwelling': 'Empezar de nuevo desde la primera morada',
  'Copy save code': 'Copiar código de partida',
  'Enter a save code': 'Introducir un código de partida',
  'The book of the Carmel': 'El libro del Carmelo',
  'Close': 'Cerrar',
  'Sign': 'Firmar',
  'Leave a name in the book of the Carmel, if you like.': 'Deja un nombre en el libro del Carmelo, si quieres.',
  'Walk the road again from the first dwelling': 'Recorrer el camino otra vez desde la primera morada',
  'The game ends here. It can only picture the road; no one walks it by playing.': 'El juego termina aquí. Solo puede dibujar el camino; nadie lo recorre jugando.',
  'Skip': 'Saltar',
  'Next': 'Siguiente',
  'Music: Petits Chanteurs de Passy and John Michel (CC BY-SA 3.0), Christian Velascovazquez, Talitha-Cumi Witmer and Leon Jänicke for E-LAUTE (CC BY-SA 4.0), Membeth (public domain), Kevin MacLeod (incompetech.com, CC BY 4.0). Textures: Poly Haven (CC0). Full credits in CREDITS.md.':
    'Música: Petits Chanteurs de Passy y John Michel (CC BY-SA 3.0), Christian Velascovazquez, Talitha-Cumi Witmer y Leon Jänicke para E-LAUTE (CC BY-SA 4.0), Membeth (dominio público), Kevin MacLeod (incompetech.com, CC BY 4.0). Texturas: Poly Haven (CC0). Créditos completos en CREDITS.md.',
  'Left thumb walks. Drag anywhere else to look. The buttons do the rest.': 'El pulgar izquierdo camina. Arrastra en cualquier otro sitio para mirar. Los botones hacen lo demás.',
  // Touch buttons
  'Staff': 'Bastón', 'Word': 'Palabra', 'Act': 'Actuar', 'Still': 'Quieto', 'Lay down': 'Soltar', 'Name': 'Nombre', 'Step': 'Paso', 'Sweep': 'Giro',
  // Save codes and the book
  'Save code copied. Paste it into this game on another device.': 'Código copiado. Pégalo en este juego en otro dispositivo.',
  'Copy this save code:': 'Copia este código de partida:',
  'Paste a save code:': 'Pega un código de partida:',
  'That is not a valid save code.': 'Ese código de partida no es válido.',
  'This browser would not store the save.': 'Este navegador no ha podido guardar la partida.',
  'Reading…': 'Leyendo…',
  'No one has signed yet.': 'Nadie ha firmado todavía.',
  'Those who reached the end, most recent first.': 'Los que llegaron al final, primero los más recientes.',
  'Kept on this device only, most recent first.': 'Guardado solo en este dispositivo, primero los más recientes.',
  'The name is sent to a shared list that anyone can read.': 'El nombre se envía a una lista compartida que cualquiera puede leer.',
  'The name stays on this device.': 'El nombre se queda en este dispositivo.',
  'Written.': 'Escrito.',
  'Use letters and spaces only, up to 24.': 'Usa solo letras y espacios, hasta 24.',
  'The name could not be saved. Try again.': 'No se ha podido guardar el nombre. Inténtalo otra vez.',
  'This browser could not start the 3D renderer.': 'Este navegador no ha podido arrancar los gráficos 3D.',
  // What happens
  'The Carmel, at dusk. The gate is under the bell, to the north.': 'El Carmelo, al anochecer. La puerta está bajo la campana, al norte.',
  'The Carmel.': 'El Carmelo.',
  'You wake in your cell.': 'Despiertas en tu celda.',
  'Your hands are full.': 'Tienes las manos llenas.',
  'You laid it down.': 'Lo has soltado.',
  'A bell rings. Your brother is calling from his cell.': 'Suena una campana. Tu hermano llama desde su celda.',
  'You sat with him a while.': 'Te has sentado un rato con él.',
  'You are steadier on your feet. Shift, or the Step button, side-steps a blow.': 'Pisas con más firmeza. Con Mayús, o el botón Paso, esquivas un golpe.',
  'You have learned to plant your feet. F, or the Sweep button, swings the staff all the way round.': 'Has aprendido a plantar los pies. Con F, o el botón Giro, el bastón da la vuelta entera.',
  "At home they are saying that your prayer is a show. Someone has put out the candles by your brother's bed.": 'En casa dicen que tu oración es puro teatro. Alguien ha apagado las velas junto a la cama de tu hermano.',
  'You gave the count away. The game counts no more.': 'Has entregado la cuenta. El juego ya no cuenta nada.',
  'You draw the water up by hand. It is heavy.': 'Sacas el agua a mano. Pesa.',
  'The garden drinks.': 'El huerto bebe.',
  'You sleep a little.': 'Duermes un poco.',
  'Night has fallen. A bell rings far behind you.': 'Ha caído la noche. Una campana suena lejos, a tu espalda.',
  'Dawn. The night has passed. The fourth dwelling lies beyond the wall.': 'Amanece. La noche ha pasado. La cuarta morada está al otro lado del muro.',
  'Morning in the Carmel. The bell is ringing, and your brother is awake.': 'Mañana en el Carmelo. Suena la campana y tu hermano está despierto.',
  'The friar who walked with you has fallen silent.': 'El fraile que caminaba contigo se ha quedado en silencio.',
  'Seeing it changes nothing that you carry.': 'Verlo no cambia nada de lo que llevas encima.',
  // The brother on the bench
  'He wants water from the well.': 'Quiere agua del pozo.',
  'He says you were slow.': 'Dice que has tardado.',
  'He wants you to sit and listen.': 'Quiere que te sientes y le escuches.',
  'He says you were not listening.': 'Dice que no le escuchabas.',
  'He wants water again.': 'Quiere agua otra vez.',
  'He says it is not cold.': 'Dice que no está fría.',
  // Prompts
  'Press E to give everything to the common store': 'Pulsa E para dejarlo todo en la despensa común',
  'Press E to give your count of good works to the common store': 'Pulsa E para dejar tu cuenta de buenas obras en la despensa común',
  'The common store. Nothing here belongs to one friar.': 'La despensa común. Aquí nada es de un solo fraile.',
  'Hold E to sit with your brother': 'Mantén E para sentarte con tu hermano',
  'Your brother is sleeping.': 'Tu hermano duerme.',
  'You kneel in the oratory.': 'Estás de rodillas en el oratorio.',
  'Press E to kneel and pray': 'Pulsa E para arrodillarte y orar',
  'Your brother has nothing to ask just now.': 'Tu hermano no pide nada ahora.',
  'Press E to give him the water': 'Pulsa E para darle el agua',
  'The lectern. It is too dark to read.': 'El atril. Está demasiado oscuro para leer.',
  'You are carrying water. The garden is by the tree.': 'Llevas agua. El huerto está junto al árbol.',
  'The water has risen to the rim. Hold E to fill the jar': 'El agua ha subido hasta el brocal. Mantén E para llenar el cántaro',
  'Hold E to draw water from the well': 'Mantén E para sacar agua del pozo',
  'Press E to water the garden': 'Pulsa E para regar el huerto',
  'The garden is dry. The well is close by.': 'El huerto está seco. El pozo está cerca.',
  'Your cell. You cannot sleep.': 'Tu celda. No puedes dormir.',
  'Your cell.': 'Tu celda.',
  'Hold E to rest a while': 'Mantén E para descansar un rato',
  'The gate stands open. The work today is here.': 'La puerta está abierta. El trabajo de hoy está aquí.',
  'Press E to go out to the ruins': 'Pulsa E para salir a las ruinas',
  'The gate does not move. The bell of the Carmel is ringing. Go home, pray, and come back.': 'La puerta no se mueve. Suena la campana del Carmelo. Vuelve a casa, ora y regresa.',
  'The gate is shut. There is nothing here for you to do.': 'La puerta está cerrada. Aquí no tienes nada que hacer.',
  'The gate is shut. A brother at home is waiting for you.': 'La puerta está cerrada. En casa te espera un hermano.',
  'The gate is shut. It will open in its own time.': 'La puerta está cerrada. Se abrirá a su tiempo.',
  'Something stands in the gate.': 'Hay algo en la puerta.',
  'Something stands in the gate. It grows when you strike it.': 'Hay algo en la puerta. Crece cuando lo golpeas.',
  'Press E to go through the narrow gate': 'Pulsa E para pasar por la puerta estrecha',
  'Press E to return to the Carmel': 'Pulsa E para volver al Carmelo',
  // What to do next
  'Your brother is awake in his cell, to the north-west.': 'Tu hermano está despierto en su celda, al noroeste.',
  'Nothing here answers. A bell is ringing at home.': 'Aquí nada responde. En casa suena una campana.',
  'Do the work of the day, and kneel a while in the oratory. Either may come first.': 'Haz el trabajo del día y arrodíllate un rato en el oratorio. Puedes empezar por cualquiera de los dos.',
  'Kneel a while in the oratory, in the middle of the court.': 'Arrodíllate un rato en el oratorio, en medio del patio.',
  'Do the work of the day: sit with your brother, or water the garden.': 'Haz el trabajo del día: siéntate con tu hermano o riega el huerto.',
  'Your brother is calling from his cell, in the north-west corner.': 'Tu hermano llama desde su celda, en la esquina noroeste.',
  'A brother is waiting on the bench by the garden.': 'Un hermano espera en el banco junto al huerto.',
  'A brother on the bench by the garden wants water. The well is beside the tree.': 'Un hermano en el banco junto al huerto quiere agua. El pozo está junto al árbol.',
  'Kneel in the oratory, in the middle of the court. Then go back out.': 'Arrodíllate en el oratorio, en medio del patio. Luego vuelve a salir.',
  'Nothing is counted now. Your brother, or the garden, still wants looking after.': 'Ya no se cuenta nada. Tu hermano, o el huerto, siguen necesitando cuidado.',
  'You are keeping a count. The common store, in the north-east, takes whatever a friar holds.': 'Llevas una cuenta. La despensa común, al noreste, recibe todo lo que un fraile tiene.',
  'You may leave what you carry at the common store, in the north-east. The gate out is under the bell.': 'Puedes dejar lo que llevas en la despensa común, al noreste. La puerta de salida está bajo la campana.',
  'There is something new to read at the lectern, in front of the oratory. The gate out is under the bell.': 'Hay algo nuevo que leer en el atril, delante del oratorio. La puerta de salida está bajo la campana.',
  'Go out by the gate under the bell, in the north wall.': 'Sal por la puerta que hay bajo la campana, en el muro norte.',
  'Press E to go out to the ruins · X: go back to another dwelling': 'Pulsa E para salir a las ruinas · X: volver a otra morada',
  'Press E to go back to the first dwelling · X: somewhere else': 'Pulsa E para volver a la primera morada · X: otro lugar',
  'Press E to go back to the second dwelling · X: somewhere else': 'Pulsa E para volver a la segunda morada · X: otro lugar',
  'Press E to go back to the third dwelling · X: somewhere else': 'Pulsa E para volver a la tercera morada · X: otro lugar',
  'Press E to go back to the fourth dwelling · X: somewhere else': 'Pulsa E para volver a la cuarta morada · X: otro lugar',
  'Press E to go back to the fifth dwelling · X: somewhere else': 'Pulsa E para volver a la quinta morada · X: otro lugar',
  'You have already been through this gate. The lit doorway leads home.': 'Ya has pasado por esta puerta. La puerta iluminada lleva a casa.',
  'An arch, walled up. Nothing opens it from here.': 'Un arco tapiado. Desde aquí nada lo abre.',
  'You have been here before. Look about; the lit doorway leads home.': 'Ya has estado aquí. Mira con calma; la puerta iluminada lleva a casa.',
  'You are standing where you were. Your hands are cold.': 'Estás donde estabas. Se te han enfriado las manos.',
  'The first dwelling is behind you. The gate under the bell now opens on the second.': 'La primera morada queda atrás. La puerta bajo la campana se abre ahora a la segunda.',
  'The second dwelling is behind you. The gate under the bell now opens on the third.': 'La segunda morada queda atrás. La puerta bajo la campana se abre ahora a la tercera.',
  'The third dwelling and its night are behind you. The gate under the bell now opens on the fourth.': 'La tercera morada y su noche quedan atrás. La puerta bajo la campana se abre ahora a la cuarta.',
  'The fourth dwelling is behind you. The gate under the bell now opens on the fifth.': 'La cuarta morada queda atrás. La puerta bajo la campana se abre ahora a la quinta.',
  'The fifth dwelling is behind you. The gate under the bell now opens on the sixth.': 'La quinta morada queda atrás. La puerta bajo la campana se abre ahora a la sexta.',
  'The gate opens to empty hands. Press X to lay a relic down.': 'La puerta se abre a las manos vacías. Pulsa X para soltar una reliquia.',
  'Go home by the lit doorway, pray in the oratory, and come back.': 'Vuelve a casa por la puerta iluminada, ora en el oratorio y regresa.',
  'Wait.': 'Espera.',
  'Find the narrow gate, the tall slit of light. Then wait there.': 'Busca la puerta estrecha, la rendija alta de luz. Luego espera allí.',
  'Go home by the lit doorway. A brother is waiting.': 'Vuelve a casa por la puerta iluminada. Un hermano espera.',
  'Find the narrow gate, the tall slit of light.': 'Busca la puerta estrecha, la rendija alta de luz.',
  'The count is gone. Serve someone at home with nothing counted, then come back.': 'La cuenta ya no está. Sirve a alguien en casa sin contar nada y luego regresa.',
  'It feeds on your count. Take the count home to the common store.': 'Se alimenta de tu cuenta. Lleva la cuenta a casa, a la despensa común.',
  'Find the narrow gate, the tall slit of light. The lit doorway behind you leads home.': 'Busca la puerta estrecha, la rendija alta de luz. La puerta iluminada a tu espalda lleva a casa.',
  // Off the road, dusk and the nights
  'A folded leaf lies in the book. Press E to take it up': 'Hay una hoja doblada dentro del libro. Pulsa E para tomarla',
  ' · X: what was brought home': ' · X: lo que se trajo a casa',
  'A niche. There is nothing in it.': 'Una hornacina. No hay nada en ella.',
  'It is too dark to read.': 'Está demasiado oscuro para leer.',
  'Press E to take up the leaf': 'Pulsa E para tomar la hoja',
  'Press E to look closer': 'Pulsa E para mirar de cerca',
  'Press E to read what is cut in the stone': 'Pulsa E para leer lo que está grabado en la piedra',
  'The wick will not take.': 'La mecha no prende.',
  'Press E to light the candle': 'Pulsa E para encender la vela',
  'The gate cannot be found in the dark. Hold out until the bell.': 'La puerta no se encuentra a oscuras. Resiste hasta la campana.',
  'The doorway home is dark.': 'La puerta de casa está a oscuras.',
  'Fight what has teeth. Do not strike the pale ones: they are only thoughts.': 'Lucha contra lo que tiene dientes. No golpees a los pálidos: solo son pensamientos.',
  'Dusk has come down on the ruins. Hold out until the bell.': 'Ha caído el anochecer sobre las ruinas. Resiste hasta la campana.',
  'Night again, and deeper. They are all round you.': 'Otra vez la noche, y más honda. Te rodean por todas partes.',
  'The Word will not come.': 'La Palabra no viene.',
  'The staff passes through them.': 'El bastón los atraviesa.',
  'Your feet are slow.': 'Tus pies van lentos.',
  'You cannot move.': 'No puedes moverte.',
  'The candle takes.': 'La vela prende.',
  'Something old has its nest in this room.': 'Algo viejo tiene su nido en esta sala.',
  'The light is going. They are coming in from outside.': 'Se va la luz. Están entrando desde fuera.',
  'A bell. The dusk lifts, and the gate shows again.': 'Una campana. El anochecer se disipa y la puerta vuelve a verse.',
  'A small flame, low to the ground. It is moving off.': 'Una llama pequeña, a ras de suelo. Se está alejando.',
  'The flame has gone in. It will not be followed by someone still arguing.': 'La llama se ha escondido. No se deja seguir por quien todavía discute.',
  'The flame has stopped at a doorway.': 'La llama se ha detenido en una puerta.',
  'You fall. You come to where the night began.': 'Caes. Vuelves en ti donde empezó la noche.',
  'You let the staff fall. You stop fighting.': 'Dejas caer el bastón. Dejas de luchar.',
  'The dark has come back.': 'La oscuridad ha vuelto.',
  'It has passed.': 'Ha pasado.',
  'This cannot be won. Hold R, be still, and trust.': 'Esto no se puede ganar. Mantén R, quédate quieto y confía.',
  'The dark has come back. It will pass. Do not strike the pale ones.': 'La oscuridad ha vuelto. Pasará. No golpees a los pálidos.',
  'The flame is at the doorway home.': 'La llama está en la puerta de casa.',
  'Follow the small flame. It hides if you strike a thought.': 'Sigue la llama pequeña. Se esconde si golpeas un pensamiento.',
  'The thoughts have followed you home. Your brother is awake in his cell, to the north-west.': 'Los pensamientos te han seguido hasta casa. Tu hermano está despierto en su celda, al noroeste.',
  'On the sill of his cell lay a notebook with five leaves torn out.': 'En el alféizar de su celda había un cuaderno con cinco hojas arrancadas.',
  'It is too dark to see into the mirror.': 'Está demasiado oscuro para ver algo en el espejo.',
  'A mirror. A mist lies over it. Press E to look': 'Un espejo cubierto de niebla. Pulsa E para mirar',
  'A clear mirror, and you are not in it. Press E to look': 'Un espejo claro, y tú no estás en él. Pulsa E para mirar',
  // Map labels
  'gate': 'puerta', 'brother': 'hermano', 'store': 'despensa', 'oratory': 'oratorio', 'lectern': 'atril', 'bench': 'banco', 'well': 'pozo', 'cell': 'celda', 'garden': 'huerto', 'home': 'casa',
  // Readings. The same titles as in the Spanish films.
  'The Rule': 'La Regla', 'A friendship': 'Una amistad', 'Nothing': 'Nada', "A neighbour's voice": 'La voz de un vecino',
  'The castle': 'El castillo', 'The guest': 'El huésped', 'The knock': 'La llamada', 'By love': 'Por amor',
  'Four waters': 'Cuatro aguas', 'The young man': 'El joven', 'The little way': 'El caminito', 'Two fountains': 'Dos fuentes',
  'Living water': 'Agua viva', 'Two clouds': 'Dos nubes', 'The silkworm': 'El gusano de seda', 'The grain of wheat': 'El grano de trigo',
  'One short word': 'Una palabra breve', 'By night': 'De noche', 'Martha and Mary': 'Marta y María', 'The vine': 'La vid', 'The kitchen': 'La cocina',
};

const DWELLING: Record<string, string> = { First: 'Primera', Second: 'Segunda', Third: 'Tercera', Fourth: 'Cuarta', Fifth: 'Quinta', Sixth: 'Sexta', Seventh: 'Séptima' };
const BASE: Record<string, string> = {
  'Iron Gauntlet': 'Guantelete de hierro', "Merchant's Ring": 'Anillo de mercader', "Captain's Blade": 'Espada de capitán',
  'Fur-lined Cloak': 'Capa forrada de piel', 'Purse of Reales': 'Bolsa de reales', 'Sweetness in Prayer': 'Dulzura en la oración',
  'Tears of Devotion': 'Lágrimas de devoción', 'A Name for Holiness': 'Fama de santidad', 'Shelf of Spiritual Books': 'Estante de libros espirituales',
  'A Sign Asked For': 'Una señal pedida',
};
const STAT: Record<string, string> = { staff: 'bastón', Word: 'Palabra', health: 'vida', pace: 'paso', recollection: 'recogimiento' };

const relic = (name: string) => {
  const m = /^(Splendid |Fine )?(.+)$/.exec(name)!;
  const base = BASE[m[2]] ?? m[2];
  return m[1] === 'Splendid ' ? `${base} (de gran valor)` : m[1] === 'Fine ' ? `${base} (de calidad)` : base;
};
const labels = (s: string) => s.split(', ').map((l) => l.replace(/^(\+\d+%?) (\w+)$/, (_, n: string, w: string) => `${n} ${STAT[w] ?? w}`)).join(', ');
const cords = (n: string) => (n === '1' || n === 'one' ? '1 cordel' : `${n} cordeles`);
const dwelling = (s: string) => s.replace(/^The (\w+) Dwelling$/, (_, n: string) => `La ${DWELLING[n] ?? n} Morada`);

/** Lines with changing parts. Each rule gives back the Spanish, built from the pieces. */
const RULES: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^Press E to take up (.+) \((.+); (\d+) cords?\)$/, (m) => `Pulsa E para tomar ${relic(m[1])} (${labels(m[2])}; ${cords(m[3])})`],
  [/^The narrow gate stays shut while you carry (\d+) cords?\. Press X to lay one relic down\.$/, (m) => `La puerta estrecha sigue cerrada mientras lleves ${cords(m[1])}. Pulsa X para soltar una reliquia.`],
  [/^Your brother on the bench\. (.+?)( Hold E to stay\.)?$/, (m) => `Tu hermano en el banco. ${tr(m[1])}${m[2] ? ' Mantén E para quedarte.' : ''}`],
  [/^Press E to read: (.+?)( \(new\))?( · X: what was brought home)?$/, (m) => `Pulsa E para leer: ${tr(m[1])}${m[2] ? ' (nuevo)' : ''}${m[3] ? ' · X: lo que se trajo a casa' : ''}`],
  [/^Good works: (\d+)$/, (m) => `Buenas obras: ${m[1]}`],
  [/^A good work\. The count stands at (\d+)\.$/, (m) => `Una buena obra. La cuenta va por ${m[1]}.`],
  [/^(The \w+ Dwelling)(, in the night)?\.$/, (m) => `${dwelling(m[1])}${m[2] ? ', de noche' : ''}.`],
  [/^You pass through the narrow gate\. (The \w+ Dwelling) lies beyond the wall\.$/, (m) => `Pasas por la puerta estrecha. ${dwelling(m[1])} está al otro lado del muro.`],
  [/^(.+): (one|\d+) cords? tied\.$/, (m) => `${relic(m[1])}: ${cords(m[2])} ${m[2] === 'one' ? 'atado' : 'atados'}.`],
  [/^You sat with your brother (once|(\d+) times)\. The game kept no other record\.$/, (m) => `Te sentaste con tu hermano ${m[2] === undefined ? 'una vez' : `${m[2]} veces`}. El juego no guardó ningún otro registro.`],
  [/^Sound: (\d+)%$/, (m) => `Sonido: ${m[1]} %`],
  [/^(\d+) cords?$/, (m) => cords(m[1])],
  [/^(.+) · (\+.+)$/, (m) => `${relic(m[1])} · ${labels(m[2])}`],
  [/^(.+) …$/, (m) => `${tr(m[1])} …`],
];

// The saints' words, in the language they were written in where that is Spanish.
for (const [key, es] of Object.entries(QUOTES_ES)) {
  const en = (QUOTES as Record<string, { who: string; text: string; source: string }>)[key];
  if (!en) continue;
  ES[`“${en.text}”`] = `“${es.text}”`;
  ES[`${en.who}, ${en.source}`] = `${es.who}, ${es.source}`;
  ES[en.source] = es.source;
}

// What is found off the road, and what the pale ones say.
for (const f of FINDS) {
  const es = FINDS_ES[f.id];
  if (!es) continue;
  ES[`“${f.text}”`] = `“${es.text}”`;
  ES[`${f.who}, ${f.source}`] = `${es.who}, ${es.source}`;
}
Object.assign(ES, THOUGHTS_ES);

/** The Spanish for a line, or the line itself when there is none. */
export function tr(text: string): string {
  if (lang !== 'es') return text;
  const hit = ES[text];
  if (hit !== undefined) return hit;
  for (const [rule, build] of RULES) {
    const m = rule.exec(text);
    if (m) return build(m);
  }
  return text;
}

const HOW_ES = `
  <li>Eres un fraile. Sal por la puerta que hay bajo la campana y cruza las ruinas hasta la puerta estrecha.</li>
  <li>Usa el bastón de cerca y la Palabra de lejos. Una criatura palidece antes de golpear: muévete. Quédate quieto para recobrar fuerzas.</li>
  <li>Las reliquias te hacen más fuerte y te atan un cordel. La puerta solo se abre a las manos vacías.</li>
  <li>Cuando suene la campana, ve con tu hermano.</li>`;
const KEYS_ES = `
  <b>W A S D</b> caminar · <b>ratón</b> o <b>flechas</b> mirar · <b>rueda</b> acercar o alejar<br />
  <b>clic</b> o <b>J</b> bastón, tres golpes seguidos · <b>clic derecho</b> o <b>K</b> la Palabra<br />
  <b>Q</b> invocar el Nombre, a tu alrededor · <b>Mayús</b> esquivar y <b>F</b> giro, cuando los tengas<br />
  <b>E</b> actuar · <b>R</b> quedarte quieto · <b>X</b> soltar una reliquia · <b>M</b> mapa · <b>P</b> retro<br />
  <b>N</b> sonido sí o no · <b>-</b> y <b>=</b> más bajo y más alto`;

/** Puts the page into the chosen language and keeps it there as the game writes new lines. */
export function startLanguage(): void {
  const other = document.getElementById('lang');
  if (other) {
    other.textContent = lang === 'es' ? 'English' : 'Español';
    other.addEventListener('click', () => {
      try { localStorage.setItem('nada-lang', lang === 'es' ? 'en' : 'es'); } catch { /* it will ask again next time */ }
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      location.replace(url);
    });
  }
  if (lang !== 'es') return;
  document.documentElement.lang = 'es';
  document.title = 'Nada: La Primera Morada';
  const how = document.querySelector('.how'), keys = document.querySelector('.keys.desk-only');
  if (how) how.innerHTML = HOW_ES;
  if (keys) keys.innerHTML = KEYS_ES;
  const skip = (n: Node) => !!n.parentElement?.closest('#book-list, script, style');
  const fix = (n: Node) => {
    if (n.nodeType !== Node.TEXT_NODE || skip(n)) return;
    const raw = n.nodeValue ?? '', core = raw.trim();
    if (!core) return;
    const es = tr(core);
    if (es !== core) n.nodeValue = raw.replace(core, es);
  };
  const walk = (root: Node) => {
    if (root.nodeType === Node.TEXT_NODE) { fix(root); return; }
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = it.nextNode(); n; n = it.nextNode()) fix(n);
  };
  walk(document.body);
  new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'characterData') fix(c.target);
      else c.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
