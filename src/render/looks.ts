// What each place is made of: the colour of its floor, walls and trim.
// Light and fog are in MOODS (stage.ts); this is the stone itself.
//
// The values for the six dwellings must follow what Teresa says of each one.
// Until the passages in research_notes/Symbols/ are checked, every ruin keeps
// the grey it had before, so nothing here claims a meaning it has not earned.

export type RGB = readonly [number, number, number];

export interface Look {
  /** Tint over the floor stone. */
  floor: RGB;
  /** Tint over the wall. */
  wall: RGB;
  /** Which photographed surface the wall uses (a file prefix in public/textures). */
  wallSurface: 'white_rough_plaster' | 'medieval_blocks_05';
  /** Pilasters and arches of the blind arcade. */
  trim: number;
  /** The shadowed niche inside each arch. */
  niche: number;
  /** How rough the stone or crystal is: near 1 is dull and dry, near 0 is polished. */
  wallRoughness: number;
  /** How much of the crystal is covered with pitch, 0 to 1. */
  pitch: number;
  /** How thick the mist is over the mirror, 0 to 1. */
  mist: number;
  /** How clear the crystal is: 0 cannot be seen through, 1 is like still water. */
  clear: number;
  /** The light inside the bare crystal, and how strong it is. */
  crystal: number;
  glow: number;
  /** Everything in its place: walls of one height, no column broken, no rubble on the floor. */
  ordered: boolean;
  /** Which painted sky is over it (render/sky.ts). 0: none, or the Carmel's own. */
  sky: number;
  /** The two fountains of the fourth dwelling. */
  fountains: boolean;
  /** The silk of the fifth dwelling, and the cocoon round its last room. */
  silk: boolean;
  /** The sparks and the soundless flashes of the sixth dwelling, and the log of its night. */
  sparks?: boolean;
  /** The seventh dwelling: no way in or out, and two windows. */
  innermost?: boolean;
  /** Courses of stone in the walls: the least, and how many more there may be. */
  courses: readonly [number, number];
  /** Blocks missing high in the walls, where sound comes in. */
  breaches: boolean;
  /** How far off the King's palace stands, from the middle of the dwelling. */
  palace: number;
  /** The colour of the air between here and there: the fog of this dwelling's mood (stage.ts). */
  air: number;
}

const PLAIN = { wallRoughness: 0.92, mist: 0, pitch: 0, clear: 0, crystal: 0, glow: 0, ordered: false, sky: 0, fountains: false, silk: false, courses: [3, 3] as const, breaches: false, palace: 0, air: 0 };
const CARMEL: Look = { floor: [1.0, 0.84, 0.68], wall: [1.0, 0.9, 0.78], wallSurface: 'white_rough_plaster', trim: 0xd8c4a8, niche: 0x4a3d33, ...PLAIN };
const RUIN: Look = { floor: [0.5, 0.5, 0.58], wall: [0.55, 0.57, 0.66], wallSurface: 'medieval_blocks_05', trim: 0x55586a, niche: 0x0c0d11, ...PLAIN };

// The first dwelling, from Moradas I.2 (checked against the 1910 Navarro Tomás
// text and the Stanbrook English, see research_notes/Symbols/teresa.md):
// - the castle is crystal, and sin lies on it like pitch: "quitar esta pez de
//   este cristal"; "un paño muy negro" laid over a crystal that stands in the sun;
// - the sun at the centre "no pierde su resplandor": the crystal still has its
//   light, the pitch only covers it;
// - "no llega casi nada la luz que sale del palacio donde está el Rey": so
//   little crystal shows, and it is dim.
// The floor is dark earth. That much is the game's, not a quotation.
const FIRST: Look = {
  floor: [0.46, 0.38, 0.3], wall: [0.17, 0.15, 0.14], wallSurface: 'medieval_blocks_05',
  trim: 0x2a2520, niche: 0x070606, wallRoughness: 0.16, pitch: 0.72, mist: 0.95, clear: 0, crystal: 0xffc070, glow: 0.7, ordered: false, sky: 1, fountains: false, silk: false,
  courses: [3, 1], breaches: false, palace: 245, air: 0x3a2718, // "las primeras piezas de las bajas"
};

// The second dwelling, from Moradas II.1 (checked the same way):
// - "como van entrando más cerca de donde está, su Majestad es muy buen
//   vecino": nearer the centre, so more of the crystal is bare. The pitch is
//   still there; these souls only "algún rato" get clear of the vipers.
// What marks this dwelling in the text is hearing, not sight, and that is
// done in sound (main.ts). How much more crystal shows is the game's guess.
// The breaches in its walls, for the sound to come in by, are the game's.
const SECOND: Look = { ...FIRST, pitch: 0.45, mist: 0.6, clear: 0.15, sky: 2, courses: [4, 2], breaches: true, palace: 215, air: 0x2c4a68 };

// The third dwelling, from Moradas III.1 (checked the same way, except that
// "muy concertadas" could not be found in the Spanish scan; the English is there):
// - these souls are "well-ordered in their conversation and dress, and those
//   who own a household govern it well": so nothing here is broken or out of place;
// - "las grandes sequedades en la oración": dry, pale, dusty stone, no tar, no damp;
// - the vermin are "de las primeras piezas": the pitch of the first rooms is gone.
// The crystal is bare of pitch here, and dull: dry, like dust on glass. That is the game's.
const THIRD: Look = {
  floor: [0.8, 0.72, 0.58], wall: [0.9, 0.83, 0.7], wallSurface: 'medieval_blocks_05',
  trim: 0xc4b392, niche: 0x4a3f33, wallRoughness: 0.8, pitch: 0, mist: 0, clear: 0.3, crystal: 0xffc070, glow: 0.4, ordered: true, sky: 3, fountains: false, silk: false,
  courses: [4, 1], breaches: false, palace: 185, air: 0x8f7850,
};

// The fourth dwelling, from Moradas IV.1-2 (checked the same way):
// - "As these mansions are nearer the King's dwelling they are very beautiful"
//   (IV.1, Stanbrook; the Spanish was not extracted): more crystal is bare;
// - two basins that fill in different ways. One "viene de más lejos por muchos
//   arcaduces y artificio" and "hace ruido". To the other "viene el agua de su
//   mesmo nacimiento, que es Dios", with "grandísima paz y quietud", and from it
//   "procede un gran arroyo";
// - the brazier whose smoke is felt: "ni se ve la lumbre, ni donde está". So
//   there is smoke, only while the quiet lasts, and no fire anywhere.
// Pale stone, and how much crystal shows, are the game's.
const FOURTH: Look = {
  floor: [0.66, 0.68, 0.66], wall: [0.74, 0.76, 0.74], wallSurface: 'medieval_blocks_05',
  trim: 0xa9b0aa, niche: 0x2c3634, wallRoughness: 0.14, pitch: 0, mist: 0, clear: 0.52, crystal: 0xffd9a8, glow: 0.5, ordered: false, sky: 4, fountains: true, silk: false,
  courses: [5, 1], breaches: false, palace: 155, air: 0x6c7a80,
};

// The fifth dwelling, from Moradas V.2 (checked the same way):
// - the worm "comienza á labrar la seda, y edificar la casa á donde ha de morir.
//   Esta casa querría dar á entender aquí, que es Cristo";
// - "El es la morada".
// So there is silk along the road and a cocoon round the last room. It is whole
// from the start: nothing the player does spins it, or it would be a bar. There
// is no butterfly here. It comes out afterwards ("sale del mesmo capucho"), and
// is seen in the Carmel. Pale stone, and how much crystal shows, are the game's.
const FIFTH: Look = {
  floor: [0.78, 0.75, 0.7], wall: [0.86, 0.84, 0.8], wallSurface: 'medieval_blocks_05',
  trim: 0xcdc6b6, niche: 0x5a554e, wallRoughness: 0.12, pitch: 0, mist: 0, clear: 0.72, crystal: 0xffdcae, glow: 0.4, ordered: false, sky: 5, fountains: false, silk: true,
  courses: [5, 1], breaches: false, palace: 135, air: 0x7c6c68,
};

// The sixth dwelling, from Moradas VI (checked the same way):
// - God wakes the soul "á manera de una cometa que pasa de presto, ó un trueno,
//   anque no se oye ruido" (VI.2): now and then the crystal brightens, with no sound;
// - "en este fuego del brasero encendido, que es mi Dios, saltaba alguna
//   centella" (VI.2): a spark comes, and goes out.
// High walls, the wide rooms and the cold cast are the game's.
const SIXTH: Look = {
  floor: [1, 1, 1], wall: [1, 1, 1], wallSurface: 'medieval_blocks_05', trim: 0xffffff, niche: 0x000000,
  wallRoughness: 0.08, pitch: 0, mist: 0, clear: 0.9, crystal: 0xffd2a0, glow: 0.5, ordered: false, sky: 6, fountains: false, silk: false, sparks: true,
  courses: [6, 1], breaches: false, palace: 118, air: 0x344450,
};

// The seventh dwelling, from Moradas VII (checked the same way):
// - "como si en una pieza estuviesen dos ventanas por donde entrase gran luz;
//   anque entra dividida, se hace todo una luz" (VII.2);
// - "con grandísimo silencio" (VII.3): there is no music.
// The palace is not on the skyline: this is inside it. There is no figure in
// the light. The shape of the room and the colour of the light are the game's.
const SEVENTH: Look = {
  floor: [1, 1, 1], wall: [1, 1, 1], wallSurface: 'medieval_blocks_05', trim: 0xffffff, niche: 0x000000,
  wallRoughness: 0.06, pitch: 0, mist: 0, clear: 0.96, crystal: 0xffe2a8, glow: 0.3, ordered: true, sky: 7, fountains: false, silk: false, innermost: true,
  courses: [5, 1], breaches: false, palace: 0, air: 0xa08a64,
};

/** Index 0 is unused, for a dwelling that does not exist. */
const DWELLINGS: Look[] = [RUIN, FIRST, SECOND, THIRD, FOURTH, FIFTH, SIXTH, SEVENTH];

export function lookFor(kind: 'carmel' | 'dwelling', depth: number): Look {
  return kind === 'carmel' ? CARMEL : DWELLINGS[depth] ?? RUIN;
}
