// Every line a saint speaks in the game is here, as written, with its source.
// Texts are the public-domain translations read during research (Peers for
// John; the Stanbrook Benedictines for the Interior Castle). An ellipsis marks
// where a sentence is cut. Check all of these against the ICS editions before
// any public release.

export interface Quote { who: string; text: string; source: string }

const JOHN = 'St John of the Cross';
const TERESA = 'St Teresa of Ávila';

export const QUOTES = {
  cords: {
    who: JOHN,
    text: '…it comes to the same thing whether a bird be held by a slender cord or by a stout one… the bird will not fly away if it be not broken.',
    source: 'Ascent of Mount Carmel, I.11.4',
  },
  favours: {
    who: JOHN,
    text: 'Many can never have enough of listening to counsels and learning spiritual precepts, and of possessing and reading many books.',
    source: 'Dark Night of the Soul, I.3',
  },
  forcing: {
    who: JOHN,
    text: '…allow the soul to remain in peace and quietness, although it may seem clear to them that they are doing nothing and are wasting their time…',
    source: 'Dark Night of the Soul, I.10.4',
  },
  striking: {
    who: JOHN,
    text: '…take comfort, to persevere in patience and to be in no wise afflicted. Let them trust in God…',
    source: 'Dark Night of the Soul, I.10.3',
  },
  returned: {
    who: JOHN,
    text: 'In this detachment the spiritual soul finds its quiet and repose; for, since it covets nothing, nothing wearies it when it is lifted up, and nothing oppresses it when it is cast down…',
    source: 'Ascent of Mount Carmel, I.13.13',
  },
  faint: {
    who: TERESA,
    text: '…now the devils set on us the reptiles, that is to say, thoughts about the world and its joys which they picture as unending…',
    source: 'Interior Castle, II.1',
  },
  counting: {
    who: TERESA,
    text: '…it is a slight lack of humility to think that our wretched services can win so great a reward…',
    source: 'Interior Castle, IV.2.8',
  },
  gate: {
    who: JOHN,
    text: 'In order to arrive at possessing everything, desire to possess nothing.',
    source: 'Ascent of Mount Carmel, I.13.11',
  },
  dawn: {
    who: TERESA,
    text: 'I think the most certain sign that we keep these two commandments is that we have a genuine love for others.',
    source: 'Interior Castle, V.3.8',
  },
  word: {
    who: 'The Rule of St Albert',
    text: 'The sword of the Spirit, too, which is the word of God, is to dwell abundantly in your mouth…',
    source: 'Carmelite Rule, 19',
  },
} satisfies Record<string, Quote>;

export type QuoteKey = keyof typeof QUOTES;
