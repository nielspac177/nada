// What lies off the road in the ruins. None of it makes the friar stronger and
// none of it is counted on screen. What he finds is kept at the lectern, where
// it belongs to the house.
//
// Three kinds of words are here, and they must not be confused:
// - Inscriptions and emblems carry the teachers' own words, as written, with
//   book and chapter. They come from the checked passages in research_notes/
//   (Stanbrook for the Interior Castle, Lewis for the Life, Peers for John,
//   Underhill for the Cloud). Check them against the ICS editions before any
//   public release.
// - Leaves are INVENTED. They are from the notebooks of a friar and a nun who
//   went this way first. Neither is a saint and neither is named.
// - Marks are plain description by the game.

export type FindKind = 'inscription' | 'emblem' | 'leaf' | 'mark' | 'niche';
export type Shape = 'bird' | 'wheel' | 'window' | 'basins' | 'cocoon';
export interface FindText {
  id: string; kind: FindKind;
  /** The dwelling it lies in. 0 means it is not in the ruins at all. */
  depth: number;
  /** Lies behind the walled-up arch, and so is found only on coming back. */
  again?: boolean;
  shape?: Shape; hand?: 'brother' | 'sister';
  title: string; who: string; text: string; source: string;
}

const TERESA = 'St Teresa of Ávila', JOHN = 'St John of the Cross', CLOUD = 'The Cloud of Unknowing';
const HIS = { who: 'A leaf from a notebook', source: "brown ink, a man's hand" };
const HERS = { who: 'A leaf from a letter', source: "black ink, a woman's hand" };
const MARK = { who: 'On the stone', source: 'cut away with a knife' };

export const FINDS: FindText[] = [
  // Dwelling I
  { id: 'castle', kind: 'inscription', depth: 1, title: 'The castle of crystal', who: TERESA,
    text: 'I thought of the soul as resembling a castle, formed of a single diamond or a very transparent crystal, and containing many rooms…',
    source: 'Interior Castle, I.1.2' },
  { id: 'door', kind: 'inscription', depth: 1, title: 'The door', who: TERESA,
    text: '…the gate by which to enter this castle is prayer and meditation.',
    source: 'Interior Castle, I.1.9' },
  { id: 'bird', kind: 'emblem', shape: 'bird', depth: 1, title: 'A bird on a thread', who: JOHN,
    text: '…it comes to the same thing whether a bird be held by a slender cord or by a stout one… the bird will not fly away if it be not broken.',
    source: 'Ascent of Mount Carmel, I.11.4' },
  { id: 'brother1', kind: 'leaf', hand: 'brother', depth: 1, title: 'His first leaf', ...HIS,
    text: 'I came out by the gate under the bell with a staff and good intentions. By the third room my hands were full. I counted what I carried and called it progress. The gate at the end did not agree.' },
  { id: 'sister1', kind: 'leaf', hand: 'sister', depth: 1, title: 'Her first letter', ...HERS,
    text: 'Brother, you write that your hands were full by the third room. Mine were too. I left it all in a heap by the gate and felt very fine about that, which was one more thing to carry.' },
  { id: 'mark1', kind: 'mark', depth: 1, title: 'A name cut away', ...MARK,
    text: 'A name was written here once. Someone has cut it out, carefully, letter by letter.' },

  // Dwelling II
  { id: 'friendship', kind: 'inscription', depth: 2, title: 'On terms of friendship', who: TERESA,
    text: '…mental prayer is nothing else, in my opinion, but being on terms of friendship with God, frequently conversing in secret with Him Who, we know, loves us.',
    source: 'Life, 8' },
  { id: 'wheel', kind: 'emblem', shape: 'wheel', depth: 2, title: 'A water wheel', who: TERESA,
    text: '…the garden may be watered in four ways: by water taken out of a well, which is very laborious… or by showers of rain, when our Lord Himself waters it, without labour on our part.',
    source: 'Life, 11' },
  { id: 'brother2', kind: 'leaf', hand: 'brother', depth: 2, title: 'His second leaf', ...HIS,
    text: 'I heard the bell from in here today, thin, behind the noise. I told myself it was for someone else. It was not for someone else.' },
  { id: 'sister2', kind: 'leaf', hand: 'sister', depth: 2, title: 'Her second letter', ...HERS,
    text: 'The bell is for you. It was for me as well. Go back when it rings, even from the far rooms, even when you are winning.' },
  { id: 'mark2', kind: 'mark', depth: 2, title: 'The same knife', ...MARK,
    text: 'The same name, cut out again. The same knife, by the look of the strokes.' },

  // Dwelling III
  { id: 'window', kind: 'emblem', shape: 'window', depth: 3, title: 'A window', who: JOHN,
    text: '…will itself seem to be a ray… the window has a nature distinct from that of the ray.',
    source: 'Ascent of Mount Carmel, II.5.6' },
  { id: 'nothing', kind: 'inscription', depth: 3, title: 'To be nothing', who: JOHN,
    text: 'In order to arrive at being everything, desire to be nothing.',
    source: 'Ascent of Mount Carmel, I.13.11' },
  { id: 'brother3', kind: 'leaf', hand: 'brother', depth: 3, title: 'His third leaf', ...HIS,
    text: 'Things go well. I keep the hours, I keep my temper, I keep a count. The old friar in the corner cell rings for water and I am glad to bring it, because I am glad to be seen bringing it.' },
  { id: 'sister3', kind: 'leaf', hand: 'sister', depth: 3, title: 'Her third letter', ...HERS,
    text: 'You keep a count. I kept one for eleven years and I can still tell you the total. Give it to the house, and bring the old man his water anyway.' },
  { id: 'mark3', kind: 'mark', depth: 3, title: 'Cut away again', ...MARK,
    text: 'Here too. Whoever it was did not want to be remembered in this place.' },

  // Dwelling IV
  { id: 'basins', kind: 'emblem', shape: 'basins', depth: 4, title: 'Two basins', who: TERESA,
    text: '…the other basin is built near the source of the spring itself and fills quite noiselessly…',
    source: 'Interior Castle, IV.2.3' },
  { id: 'dart', kind: 'inscription', depth: 4, title: 'A sharp dart', who: CLOUD,
    text: '…smite upon that thick cloud of unknowing with a sharp dart of longing love; and go not thence for thing that befalleth.',
    source: 'chapter 6 (ed. Underhill, 1922)' },
  { id: 'brother4', kind: 'leaf', hand: 'brother', depth: 4, title: 'His fourth leaf', ...HIS,
    text: 'I sat by the dry basin for an hour and tried to make it fill. Then I stopped trying, mostly from tiredness. I cannot say what happened after that, except that it was not my doing.' },
  { id: 'sister4', kind: 'leaf', hand: 'sister', depth: 4, title: 'Her fourth letter', ...HERS,
    text: 'Do not sit by the basin waiting to see it fill. I did that. Sweep the floor. It fills behind your back.' },
  { id: 'mark4', kind: 'mark', depth: 4, title: 'Fainter', ...MARK,
    text: 'The name is cut out here as well, but more lightly, as if by a hand in less of a hurry.' },

  // Dwelling V
  { id: 'cocoon', kind: 'emblem', shape: 'cocoon', depth: 5, title: 'A cocoon', who: TERESA,
    text: 'Then this large and ugly worm leaves the cocoon as a lovely little white butterfly.',
    source: 'Interior Castle, V.2.2' },
  { id: 'love', kind: 'inscription', depth: 5, title: 'The love with which', who: TERESA,
    text: '…our Lord does not care so much for the importance of our works as for the love with which they are done.',
    source: 'Interior Castle, VII.4.23' },
  { id: 'brother5', kind: 'leaf', hand: 'brother', depth: 5, title: 'His last leaf', ...HIS,
    text: 'My legs are done with roads. They have given me the corner cell, north-west, and a bell. I had hoped to reach the end by walking. It seems I am to be carried there. Whoever finds these: when the bell rings, it is only me.' },
  { id: 'sister5', kind: 'leaf', hand: 'sister', depth: 5, title: 'Her last letter', ...HERS,
    text: 'I will not write again. There is a sister here who cannot stand me, and she needs her meals carried up. I think this is the road now. Do not look for my name on those walls. I have cut it out.' },

  // Behind the walled-up arches, for whoever comes back. Teresa says of the one who
  // prays: "déjela andar por estas Moradas" (I.2). The five inscriptions were checked
  // on 2026-11-30 in the 1910 Spanish text and in the Stanbrook English. The two
  // letters are INVENTED, like the others.
  { id: 'rooms', kind: 'inscription', depth: 1, again: true, title: 'Above, below and at the side', who: TERESA,
    text: '…there are many rooms in this castle, of which some are above, some below, others at the side; in the centre, in the very midst of them all, is the principal chamber in which God and the soul hold their most secret intercourse.',
    source: 'Interior Castle, I.1.4' },
  { id: 'cross', kind: 'inscription', depth: 2, again: true, title: 'The weapon', who: TERESA,
    text: '…there is no better weapon than the cross.',
    source: 'Interior Castle, II.1.13' },
  { id: 'sisterback2', kind: 'leaf', hand: 'sister', depth: 2, again: true, title: 'A letter from behind the wall', ...HERS,
    text: 'You came back. So did I. The rooms had not moved. I was the one who had changed, though less than I had hoped.' },
  { id: 'ointment', kind: 'inscription', depth: 3, again: true, title: 'Ointment', who: TERESA,
    text: 'Humility is the ointment for our wounds; if we have it, although perhaps He may defer His coming for a time, God, Who is our Physician, will come and heal us.',
    source: 'Interior Castle, III.2.8' },
  { id: 'brazier', kind: 'inscription', depth: 4, again: true, title: 'A brazier', who: TERESA,
    text: '…as if within its inmost depths were a brazier sprinkled with sweet perfumes.',
    source: 'Interior Castle, IV.2.6' },
  { id: 'sisterback4', kind: 'leaf', hand: 'sister', depth: 4, again: true, title: 'Another letter from behind the wall', ...HERS,
    text: 'I went back to the quiet room to have the quiet again. There was a room.' },
  { id: 'die', kind: 'inscription', depth: 5, again: true, title: 'As the silkworm does', who: TERESA,
    text: 'Die! die as the silkworm does when it has fulfilled the office of its creation…',
    source: 'Interior Castle, V.2.5' },

  // Dwelling VI holds nothing. The side rooms are there, and their niches are empty.
  { id: 'niche', kind: 'niche', depth: 6, title: '', who: '', text: '', source: '' },

  // At home, after the second night, folded into the book on the lectern.
  { id: 'sister6', kind: 'leaf', hand: 'sister', depth: 0, title: 'A leaf folded in the book', ...HERS,
    text: 'For whoever sits with him at the end. He was never quick, and he said I was hard on him. Ring for nothing. Come when he rings. That is all I found in there.' },
];

export const FIND_BY_ID = new Map(FINDS.map((f) => [f.id, f]));
/** His five leaves. Whoever has read them all knows whose notebook it was. */
export const HIS_LEAVES = FINDS.filter((f) => f.hand === 'brother').map((f) => f.id);

// What the ghosts of the nights say. INVENTED: these are the friar's own painful
// thoughts, not anyone's teaching. The first night is dryness, the second is
// abandonment (Dark Night I.8-10 and II.5-7 describe both; none of this quotes them).
export const THOUGHTS_DRY = [
  'You pray to a wall.',
  'You were never called.',
  'All this is an illusion.',
  'There was never any sweetness. You made it up.',
  'Ten years. For what?',
  'The others only pretend, too.',
  'Go home. Your real home.',
];
export const THOUGHTS_ABANDONED = [
  'Unloved.',
  'You are not worth the bread you eat.',
  'He has turned His face away.',
  'Even your brother is tired of you.',
  'Nothing you did was for Him.',
  'No one is coming.',
];
