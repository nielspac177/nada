import type { Quote } from './quotes';

// The same lines as quotes.ts, in Spanish. John of the Cross and Teresa of Ávila are
// in their own words, copied from the Spanish text (see research_notes/Spanish quotes.json
// for the page each came from). Lines marked 'trad. propia' had no public-domain Spanish
// edition and are translated here from the game's English. The psalm is Torres Amat's
// version from the Vulgate, with its 1883 accents brought up to date. Check all of these
// against a critical edition before relying on them.
export const QUOTES_ES: Record<string, Quote> = {
  angels: { who: "Salmo 90, 11", text: "Porque él mandó a sus ángeles que cuidasen de ti: los cuales te guardarán en cuantos pasos dieres.", source: "Biblia de Torres Amat" },
  cords: { who: "San Juan de la Cruz", text: "…eso me da que una ave esté asida a un hilo delgado que a uno grueso… si no le quiebra, no volará.", source: "Subida del Monte Carmelo, I.11.4" },
  favours: { who: "San Juan de la Cruz", text: "Muchos no se acaban de hartar de oír consejos y aprender preceptos espirituales y tener y leer muchos libros…", source: "Noche oscura, I.3.1" },
  forcing: { who: "San Juan de la Cruz", text: "…dejen estar el alma en sosiego y quietud, aunque les parezca claro que no hacen nada y que pierden tiempo…", source: "Noche oscura, I.10.4" },
  striking: { who: "San Juan de la Cruz", text: "…que se consuelen perseverando en paciencia, no teniendo pena; confíen en Dios…", source: "Noche oscura, I.10.3" },
  returned: { who: "San Juan de la Cruz", text: "En esta desnudez halla el espiritual su quietud y descanso, porque, no codiciando nada, nada le fatiga hacia arriba y nada le oprime hacia abajo…", source: "Subida del Monte Carmelo, I.13.13" },
  faint: { who: "Santa Teresa de Jesús", text: "…aquí es el representar los demonios estas culebras de las cosas del mundo y el hacer los contentos de él casi eternos…", source: "Moradas del castillo interior, II.1.3" },
  counting: { who: "Santa Teresa de Jesús", text: "…es un poco de poca humildad pensar que por nuestros servicios miserables se ha de alcanzar cosa tan grande…", source: "Moradas del castillo interior, IV.2.9" },
  straining: { who: "La nube del no saber", text: "Por el amor se le puede alcanzar y retener; por el pensamiento, nunca.", source: "capítulo 6 (trad. propia)" },
  quiet: { who: "La nube del no saber", text: "Eleva tu corazón a Dios con un humilde impulso de amor; y búscalo a Él mismo, y no ninguno de sus bienes.", source: "capítulo 3 (trad. propia)" },
  avoiding: { who: "Santa Teresa de Jesús", text: "La más cierta señal que, a mi parecer, hay de si guardamos estas dos cosas, es guardando bien la del amor del prójimo…", source: "Moradas del castillo interior, V.3.8" },
  seeking: { who: "Santa Teresa de Jesús", text: "…jamás le supliquéis ni deseéis que os lleve por este camino… es falta de humildad querer vos se os dé lo que nunca habéis merecido…", source: "Moradas del castillo interior, VI.9.15" },
  fire: { who: "San Juan de la Cruz", text: "…de la misma manera… que se ha el fuego en el madero para transformarle en sí…", source: "Noche oscura, II.10.1" },
  end: { who: "Santa Teresa de Jesús", text: "Para esto es la oración, hijas mías; de esto sirve este matrimonio espiritual: de que nazcan siempre obras, obras.", source: "Moradas del castillo interior, VII.4.6" },
  neglect: { who: "Santa Teresa de Jesús", text: "…si amamos a Dios no se puede saber, aunque hay indicios grandes para entender que le amamos; mas el amor del prójimo, sí.", source: "Moradas del castillo interior, V.3.8" },
  gate: { who: "San Juan de la Cruz", text: "Para venir a poseerlo todo, no quieras poseer algo en nada.", source: "Subida del Monte Carmelo, I.13.11" },
  dawn: { who: "Santa Teresa de Jesús", text: "…estad ciertas que mientras más en éste os viereis aprovechadas, más lo estáis en el amor de Dios…", source: "Moradas del castillo interior, V.3.8" },
  word: { who: "Regla de san Alberto", text: "La espada del Espíritu, que es la palabra de Dios, habite también abundantemente en vuestra boca…", source: "Regla del Carmelo, 19 (trad. propia)" },
  mirrorMist: { who: "Santa Teresa de Jesús", text: "…estar un alma en pecado mortal es cubrirse este espejo de gran niebla y quedar muy negro, y así no se puede representar ni ver este Señor, aunque esté siempre presente dándonos el ser…", source: "Vida, 40.5" },
  mirrorClear: { who: "Santa Teresa de Jesús", text: "…de presto se recogió mi alma, y parecióme ser como un espejo claro toda, sin haber espaldas ni lados ni alto ni bajo que no estuviese toda clara, y en el centro de ella se me representó Cristo nuestro Señor…", source: "Vida, 40.5" },
  mirrorImage: { who: "Santa Teresa de Jesús", text: "…como faltamos en no disponernos y desviarnos de todo lo que puede embarazar esta luz, no nos vemos en este espejo que contemplamos, adonde nuestra imagen está esculpida.", source: "Moradas del castillo interior, VII.2" },
};
