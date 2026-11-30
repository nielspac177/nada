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
  /** How rough the wall is: 1 is dull stone, low is wet or tarred. */
  wallRoughness: number;
  /**
   * Pitch over crystal. 0 means the wall is plain. Otherwise a wall block is
   * left bare, as crystal, only where the patchy noise rises above this
   * (so 0.7 leaves roughly one block in seven uncovered).
   */
  pitch: number;
  /** The light inside the bare crystal, and how strong it is. */
  crystal: number;
  glow: number;
}

const PLAIN = { wallRoughness: 0.92, pitch: 0, crystal: 0, glow: 0 };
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
  floor: [0.34, 0.27, 0.2], wall: [0.075, 0.065, 0.06], wallSurface: 'medieval_blocks_05',
  trim: 0x12100e, niche: 0x040404, wallRoughness: 0.32, pitch: 0.7, crystal: 0xffc070, glow: 0.7,
};

// The second dwelling, from Moradas II.1 (checked the same way):
// - "como van entrando más cerca de donde está, su Majestad es muy buen
//   vecino": nearer the centre, so more of the crystal is bare. The pitch is
//   still there; these souls only "algún rato" get clear of the vipers.
// What marks this dwelling in the text is hearing, not sight, and that is
// done in sound (main.ts). How much more crystal shows is the game's guess.
const SECOND: Look = { ...FIRST, pitch: 0.56 };

/** Index 0 is unused; 1 to 6 are the dwellings. The others keep the old grey until their passages are checked. */
const DWELLINGS: Look[] = [RUIN, FIRST, SECOND, RUIN, RUIN, RUIN, RUIN];

export function lookFor(kind: 'carmel' | 'dwelling', depth: number): Look {
  return kind === 'carmel' ? CARMEL : DWELLINGS[depth] ?? RUIN;
}
