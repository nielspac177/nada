// The finds of finds.ts, in Spanish.
// Teresa and John are in their own Spanish, taken from the passages already checked for
// the films (research_notes/films/es/notes_a.json gives the page each came from). An
// ellipsis joins parts of one passage. The Cloud is translated here from the game's
// English ('trad. propia'). The leaves, the marks and the thoughts are invented in
// English and translated here. Check the saints' lines against a critical edition.
export interface FindEs { title: string; who: string; text: string; source: string }

const TERESA = 'Santa Teresa de Jesús', JOHN = 'San Juan de la Cruz', CLOUD = 'La nube del no saber';
const HIS = { who: 'Una hoja de un cuaderno', source: 'tinta parda, letra de hombre' };
const HERS = { who: 'Una hoja de una carta', source: 'tinta negra, letra de mujer' };
const MARK = { who: 'En la piedra', source: 'raspado con un cuchillo' };

export const FINDS_ES: Record<string, FindEs> = {
  castle: { title: 'El castillo de cristal', who: TERESA, source: 'Moradas, I.1.1',
    text: '…un castillo todo de un diamante o muy claro cristal, adonde hay muchos aposentos…' },
  door: { title: 'La puerta', who: TERESA, source: 'Moradas, I.1.7',
    text: '…la puerta para entrar en este castillo es la oración y consideración…' },
  bird: { title: 'Un ave asida a un hilo', who: JOHN, source: 'Subida del Monte Carmelo, I.11.4',
    text: '…eso me da que una ave esté asida a un hilo delgado que a uno grueso… si no le quiebra, no volará.' },
  brother1: { title: 'Su primera hoja', ...HIS,
    text: 'Salí por la puerta que hay bajo la campana con un bastón y buenas intenciones. En la tercera sala ya tenía las manos llenas. Conté lo que llevaba y lo llamé progreso. La puerta del final no estuvo de acuerdo.' },
  sister1: { title: 'Su primera carta', ...HERS,
    text: 'Hermano, me escribes que en la tercera sala ya tenías las manos llenas. Yo también. Lo dejé todo en un montón junto a la puerta y me sentí muy bien por ello, que fue una cosa más que cargar.' },
  mark1: { title: 'Un nombre raspado', ...MARK,
    text: 'Aquí hubo escrito un nombre. Alguien lo ha quitado con cuidado, letra por letra.' },

  friendship: { title: 'Tratar de amistad', who: TERESA, source: 'Vida, 8',
    text: '…no es otra cosa oración mental, a mi parecer, sino tratar de amistad, estando muchas veces tratando a solas con quien sabemos nos ama.' },
  wheel: { title: 'Una noria', who: TERESA, source: 'Vida, 11',
    text: '…se puede regar de cuatro maneras… con sacar el agua de un pozo, que es a nuestro gran trabajo… o con llover mucho, que lo riega el Señor sin trabajo ninguno nuestro.' },
  brother2: { title: 'Su segunda hoja', ...HIS,
    text: 'Hoy oí la campana desde aquí dentro, fina, detrás del ruido. Me dije que era para otro. No era para otro.' },
  sister2: { title: 'Su segunda carta', ...HERS,
    text: 'La campana es para ti. También fue para mí. Vuelve cuando suene, aunque estés en las salas del fondo, aunque vayas ganando.' },
  mark2: { title: 'El mismo cuchillo', ...MARK,
    text: 'El mismo nombre, raspado otra vez. El mismo cuchillo, a juzgar por los trazos.' },

  window: { title: 'Una vidriera', who: JOHN, source: 'Subida del Monte Carmelo, II.5.6',
    text: '…parecerá el mismo rayo… tiene su naturaleza distinta del mismo rayo.' },
  nothing: { title: 'No ser nada', who: JOHN, source: 'Subida del Monte Carmelo, I.13.11',
    text: 'Para venir a serlo todo, no quieras ser algo en nada.' },
  brother3: { title: 'Su tercera hoja', ...HIS,
    text: 'Las cosas van bien. Guardo las horas, guardo la calma, llevo una cuenta. El fraile viejo de la celda del rincón toca pidiendo agua y me alegra llevársela, porque me alegra que me vean llevársela.' },
  sister3: { title: 'Su tercera carta', ...HERS,
    text: 'Llevas una cuenta. Yo llevé una durante once años y todavía puedo decirte el total. Dásela a la casa, y llévale su agua al viejo de todos modos.' },
  mark3: { title: 'Raspado otra vez', ...MARK,
    text: 'Aquí también. Quien fuera no quería que se le recordase en este lugar.' },

  basins: { title: 'Dos pilas', who: TERESA, source: 'Moradas, IV.2',
    text: '…está hecho en el mismo nacimiento del agua y vase hinchendo sin ningún ruido…' },
  dart: { title: 'Un dardo afilado', who: CLOUD, source: 'capítulo 6 (trad. propia)',
    text: '…golpea esa espesa nube del no saber con un dardo afilado de amor anhelante; y no te apartes de allí, pase lo que pase.' },
  brother4: { title: 'Su cuarta hoja', ...HIS,
    text: 'Estuve una hora sentado junto a la pila seca intentando que se llenara. Luego dejé de intentarlo, más que nada por cansancio. No sé decir qué pasó después, salvo que no fue cosa mía.' },
  sister4: { title: 'Su cuarta carta', ...HERS,
    text: 'No te sientes junto a la pila a esperar verla llenarse. Yo lo hice. Barre el suelo. Se llena a tu espalda.' },
  mark4: { title: 'Más leve', ...MARK,
    text: 'También aquí está raspado el nombre, pero con menos fuerza, como por una mano con menos prisa.' },

  cocoon: { title: 'Un capullo', who: TERESA, source: 'Moradas, V.2',
    text: '…y acaba este gusano que es grande y feo, y sale del mismo capucho una mariposica blanca, muy graciosa.' },
  love: { title: 'El amor con que se hacen', who: TERESA, source: 'Moradas, VII.4.15',
    text: '…no mira tanto la grandeza de las obras como el amor con que se hacen.' },
  brother5: { title: 'Su última hoja', ...HIS,
    text: 'Mis piernas ya no están para caminos. Me han dado la celda del rincón, al noroeste, y una campana. Esperaba llegar al final andando. Parece que van a tener que llevarme. Quien encuentre esto: cuando suene la campana, soy solo yo.' },
  sister5: { title: 'Su última carta', ...HERS,
    text: 'No volveré a escribir. Aquí hay una hermana que no me soporta y hay que subirle la comida. Creo que el camino ahora es este. No busques mi nombre en esas paredes. Lo he raspado.' },

  rooms: { title: 'En lo alto, en bajo y a los lados', who: TERESA, source: 'Moradas, I.1',
    text: '…este castillo tiene… muchas moradas, unas en lo alto, otras en bajo, otras a los lados; y en el centro y mitad de todas éstas tiene la más principal, que es adonde pasan las cosas de mucho secreto entre Dios y el alma.' },
  cross: { title: 'Las armas', who: TERESA, source: 'Moradas, II.1',
    text: '…no hay mejores armas que las de la cruz.' },
  sisterback2: { title: 'Una carta tras el muro', ...HERS,
    text: 'Has vuelto. Yo también volví. Las salas no se habían movido. La que había cambiado era yo, aunque menos de lo que esperaba.' },
  ointment: { title: 'El ungüento', who: TERESA, source: 'Moradas, III.2',
    text: '…humildad, que es el ungüento de nuestras heridas…' },
  brazier: { title: 'Un brasero', who: TERESA, source: 'Moradas, IV.2',
    text: '…como si en aquel hondón interior estuviese un brasero adonde se echasen olorosos perfumes; ni se ve la lumbre, ni dónde está…' },
  sisterback4: { title: 'Otra carta tras el muro', ...HERS,
    text: 'Volví a la sala de la quietud para tener otra vez la quietud. Había una sala.' },
  die: { title: 'Como el gusano', who: TERESA, source: 'Moradas, V.2',
    text: 'Muera, muera este gusano, como lo hace en acabando de hacer para lo que fue criado…' },
  sister6: { title: 'Una hoja doblada en el libro', ...HERS,
    text: 'Para quien se siente con él al final. Nunca fue rápido, y decía que yo era dura con él. No toques la campana por nada. Ve cuando la toque él. Eso es todo lo que encontré allí dentro.' },
};

export const THOUGHTS_ES: Record<string, string> = {
  'You pray to a wall.': 'Rezas a una pared.',
  'You were never called.': 'Nunca te llamaron.',
  'All this is an illusion.': 'Todo esto es una ilusión.',
  'There was never any sweetness. You made it up.': 'Nunca hubo dulzura. Te la inventaste.',
  'Ten years. For what?': 'Diez años. ¿Para qué?',
  'The others only pretend, too.': 'Los demás también fingen.',
  'Go home. Your real home.': 'Vete a casa. A tu casa de verdad.',
  'Unloved.': 'Nadie te quiere.',
  'You are not worth the bread you eat.': 'No vales el pan que comes.',
  'He has turned His face away.': 'Ha apartado de ti su rostro.',
  'Even your brother is tired of you.': 'Hasta tu hermano está cansado de ti.',
  'Nothing you did was for Him.': 'Nada de lo que hiciste fue por Él.',
  'No one is coming.': 'No viene nadie.',
};
