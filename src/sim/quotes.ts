// Every line a saint speaks in the game is here, as written, with its source.
// Texts are the public-domain translations read during research (Peers for
// John; the Stanbrook Benedictines for the Interior Castle). An ellipsis marks
// where a sentence is cut. Check all of these against the ICS editions before
// any public release.

export interface Quote { who: string; text: string; source: string }

const JOHN = 'St John of the Cross';
const TERESA = 'St Teresa of Ávila';

export const QUOTES = {
  // Shown when help comes unasked. Psalm 90 in the Vulgate numbering (91 in most modern Bibles).
  angels: {
    who: 'Psalm 90:11',
    text: 'For he hath given his angels charge over thee; to keep thee in all thy ways.',
    source: 'Douay-Rheims Bible',
  },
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
  straining: {
    who: 'The Cloud of Unknowing',
    text: 'By love may He be gotten and holden; but by thought never.',
    source: 'chapter 6 (ed. Underhill, 1922)',
  },
  quiet: {
    who: 'The Cloud of Unknowing',
    text: 'Lift up thine heart unto God with a meek stirring of love; and mean Himself, and none of His goods.',
    source: 'chapter 3 (ed. Underhill, 1922)',
  },
  avoiding: {
    who: TERESA,
    text: 'I think the most certain sign that we keep these two commandments is that we have a genuine love for others.',
    source: 'Interior Castle, V.3.8',
  },
  seeking: {
    who: TERESA,
    text: '…never to pray nor desire to be led by this way yourself… it is a want of humility to desire what you have never deserved.',
    source: 'Interior Castle, VI.9',
  },
  fire: {
    who: JOHN,
    text: '…in the same way as fire acts upon a log of wood in order to transform it into itself…',
    source: 'Dark Night of the Soul, II.10.1',
  },
  end: {
    who: TERESA,
    text: 'This is the end and aim of prayer, my daughters; this is the reason of the spiritual marriage whose children are always good works.',
    source: 'Interior Castle, VII.4.10',
  },
  neglect: {
    who: TERESA,
    text: 'We cannot know whether we love God although there may be strong reasons for thinking so, but there can be no doubt about whether we love our neighbour or no.',
    source: 'Interior Castle, V.3.8',
  },
  gate: {
    who: JOHN,
    text: 'In order to arrive at possessing everything, desire to possess nothing.',
    source: 'Ascent of Mount Carmel, I.13.11',
  },
  dawn: {
    who: TERESA,
    text: 'Be sure that in proportion as you advance in fraternal charity, you are increasing in your love of God.',
    source: 'Interior Castle, V.3.8',
  },
  word: {
    who: 'The Rule of St Albert',
    text: 'The sword of the Spirit, too, which is the word of God, is to dwell abundantly in your mouth…',
    source: 'Carmelite Rule, 19',
  },
  // The mirrors. The Life is in David Lewis's English, read at ccel.org. He numbers
  // the paragraphs of chapter 40 differently: 8-9 in his are 5 in the Spanish.
  mirrorMist: {
    who: TERESA,
    text: '…when a soul is in mortal sin, this mirror becomes clouded with a thick vapour, and utterly obscured, so that our Lord is neither visible nor present, though He is always present in the conservation of its being.',
    source: 'Life, 40.9 (Lewis)',
  },
  mirrorClear: {
    who: TERESA,
    text: '…my soul became suddenly recollected, and seemed to me all bright as a mirror, clear behind, sideways, upwards, and downwards; and in the centre of it I saw Christ our Lord…',
    source: 'Life, 40.8 (Lewis)',
  },
  mirrorImage: {
    who: TERESA,
    text: 'It is we who fail by not disposing ourselves fitly, nor removing all that can obstruct this light, so that we do not behold ourselves in this mirror wherein our image is engraved.',
    source: 'Interior Castle, VII.2.11',
  },
} satisfies Record<string, Quote>;

export type QuoteKey = keyof typeof QUOTES;
