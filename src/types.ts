/**
 * Unified intermediate representation for a Pokemon.
 * All conversions go through this type to prevent data loss.
 * `speciesId` never contains "_shadow" — shadow status is tracked by the `shadow` boolean.
 */
export interface UnifiedPokemon {
  /** Base species ID without shadow suffix (e.g., "quagsire", "ninetales_alolan") */
  speciesId: string;
  /** Whether this is a shadow Pokemon */
  shadow: boolean;
  /** Fast move ID (e.g., "MUD_SHOT") */
  fastMove?: string;
  /** Charged move IDs (e.g., ["AQUA_TAIL", "STONE_EDGE"]) */
  chargedMoves?: [string, string];
  /** Pokemon level (e.g., 28.5). PvPoke field. */
  level?: number;
  /** Attack IV (0-15). PvPoke field. */
  attackIv?: number;
  /** Defense IV (0-15). PvPoke field. */
  defenseIv?: number;
  /** HP IV (0-15). PvPoke field. */
  hpIv?: number;
  /** Combat Power. Dracoviz field. */
  cp?: number;
  /** Hit Points. Dracoviz session field. */
  hp?: number;
  /** Best buddy status */
  bestBuddy?: boolean;
  /** Purified status */
  purified?: boolean;
  /** Sprite ID for image delivery. Dracoviz field. */
  sid?: number;
  /** Custom nickname. Dracoviz session field. */
  nickname?: string;
  /** Substitute pokemon. GBL field. */
  subs?: UnifiedPokemon[];
}

/**
 * Pokemon as stored in dracoviz tournament/session format.
 * Mirrors the Mongoose schema from player.js / session.js.
 */
export interface DracovizSessionPokemon {
  sid?: number;
  /** Species identifier. MAY include "_shadow" suffix for shadow pokemon. */
  speciesName: string;
  cp?: number;
  hp?: number;
  chargedMoves: [string, string];
  fastMove: string;
  best_buddy: boolean;
  shadow: boolean;
  purified: boolean;
  nickname?: string;
}

/**
 * Sub-pokemon in GBL team format (same shape as GBL pokemon, minus subs).
 */
export interface DracovizGblSubPokemon {
  sid?: number;
  /** Species identifier. Does NOT include "_shadow" suffix. */
  speciesId: string;
  chargedMoves: [string, string];
  fastMove: string;
  best_buddy: boolean;
  shadow: boolean;
}

/**
 * Pokemon as stored in dracoviz GBL team format.
 * Mirrors the Mongoose schema from gblTeam.js.
 */
export interface DracovizGblPokemon {
  sid?: number;
  /** Species identifier. Does NOT include "_shadow" suffix. */
  speciesId: string;
  chargedMoves: [string, string];
  fastMove: string;
  best_buddy: boolean;
  shadow: boolean;
  /** Substitute pokemon options */
  subs?: DracovizGblSubPokemon[];
}

/**
 * Options for serializing to PvPoke CSV format.
 */
export interface PvPokeSerializeOptions {
  /** Whether to include extended fields (cp, bestBuddy, purified). Default: true */
  includeExtended?: boolean;
  /**
   * PvPoke gamemaster data (loaded via `loadGamemaster()`).
   * When provided along with `league`, missing level/IVs will be filled
   * from PvPoke's per-pokemon defaults, and CP will be calculated automatically.
   */
  gamemaster?: import('./gamemaster').Gamemaster;
  /**
   * League to use for looking up default IVs.
   * Only used when `gamemaster` is also provided.
   */
  league?: import('./gamemaster').League;
}
