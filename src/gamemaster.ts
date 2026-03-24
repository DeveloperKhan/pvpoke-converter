const GAMEMASTER_URL =
  'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster/pokemon.json';

const DRACOVIZ_POKEMON_URL = 'https://www.dracoviz.com/pokemon.json';

export interface PokemonStats {
  baseStats: { atk: number; def: number; hp: number };
  defaultIVs: {
    cp500?: [number, number, number, number]; // [level, atk, def, hp]
    cp1500?: [number, number, number, number];
    cp2500?: [number, number, number, number];
    cp500l40?: [number, number, number, number];
    cp1500l40?: [number, number, number, number];
    cp2500l40?: [number, number, number, number];
  };
}

/** Map of speciesId -> PokemonStats */
export type Gamemaster = Record<string, PokemonStats>;

export type League = 'little' | 'great' | 'ultra' | 'master';

const LEAGUE_TO_KEY: Record<League, keyof PokemonStats['defaultIVs'] | null> = {
  little: 'cp500',
  great: 'cp1500',
  ultra: 'cp2500',
  master: null,
};

/**
 * Fetch the PvPoke gamemaster from GitHub and extract baseStats + defaultIVs.
 *
 * ```typescript
 * const gamemaster = await loadGamemaster();
 * const csv = serializePvPokeTeam(team, { league: 'great', gamemaster });
 * ```
 */
export async function loadGamemaster(url?: string): Promise<Gamemaster> {
  const resp = await fetch(url ?? GAMEMASTER_URL);
  const data: Array<{
    speciesId: string;
    baseStats: { atk: number; def: number; hp: number };
    defaultIVs: PokemonStats['defaultIVs'];
  }> = await resp.json();

  const result: Gamemaster = {};
  for (const mon of data) {
    result[mon.speciesId] = {
      baseStats: mon.baseStats,
      defaultIVs: mon.defaultIVs,
    };
  }
  return result;
}

/**
 * Look up the default [level, atkIV, defIV, hpIV] for a pokemon in a given league.
 * Returns undefined if the pokemon or league key is not found.
 *
 * For shadow pokemon, looks up using the `_shadow` suffixed speciesId.
 */
export function getDefaultIVs(
  gamemaster: Gamemaster,
  speciesId: string,
  shadow: boolean,
  league: League,
): [number, number, number, number] | undefined {
  // Shadow pokemon have separate entries in the gamemaster
  const lookupId = shadow ? `${speciesId}_shadow` : speciesId;
  const entry = gamemaster[lookupId];
  if (!entry) return undefined;

  if (league === 'master') {
    // Master league: level 50, perfect IVs
    return [50, 15, 15, 15];
  }

  const key = LEAGUE_TO_KEY[league];
  if (!key) return undefined;
  return entry.defaultIVs[key];
}

/**
 * Get base stats for a pokemon. For shadow pokemon, looks up the `_shadow` entry
 * (base stats are identical but the entry may differ).
 */
export function getBaseStats(
  gamemaster: Gamemaster,
  speciesId: string,
  shadow: boolean,
): { atk: number; def: number; hp: number } | undefined {
  const lookupId = shadow ? `${speciesId}_shadow` : speciesId;
  return gamemaster[lookupId]?.baseStats;
}

// ── Dracoviz Pokemon Data (for sid lookup) ──────────────────────────

/** Map of speciesId -> sid (sprite ID) */
export type PokemonData = Record<string, number>;

/**
 * Fetch the Dracoviz pokemon data and extract a speciesId -> sid mapping.
 *
 * ```typescript
 * const pokemonData = await loadPokemonData();
 * const sid = getSid(pokemonData, 'quagsire'); // 6240
 * ```
 */
export async function loadPokemonData(url?: string): Promise<PokemonData> {
  const resp = await fetch(url ?? DRACOVIZ_POKEMON_URL);
  const data: Record<string, { sid: number }> = await resp.json();

  const result: PokemonData = {};
  for (const [key, mon] of Object.entries(data)) {
    result[key] = mon.sid;
  }
  return result;
}

/**
 * Look up the sid (sprite ID) for a pokemon.
 * For shadow pokemon, tries `speciesId_shadow` first, then falls back to `speciesId`.
 */
export function getSid(
  pokemonData: PokemonData,
  speciesId: string,
  shadow: boolean,
): number | undefined {
  if (shadow) {
    return pokemonData[`${speciesId}_shadow`] ?? pokemonData[speciesId];
  }
  return pokemonData[speciesId];
}
