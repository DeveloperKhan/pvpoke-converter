import type { DracovizSessionPokemon, DracovizGblPokemon, PvPokeSerializeOptions } from './types';
import type { Gamemaster, PokemonData } from './gamemaster';
import { parsePvPokeTeam } from './pvpoke/parser';
import { serializePvPokeTeam } from './pvpoke/serializer';
import { sessionTeamToUnified, unifiedToSessionTeam } from './dracoviz/session';
import { gblTeamToUnified, unifiedToGblTeam } from './dracoviz/gbl';

// ── Session <-> PvPoke ──────────────────────────────────────────────

/** Convert a dracoviz session/tournament team to a PvPoke CSV string. */
export function sessionTeamToPvPoke(
  team: DracovizSessionPokemon[],
  options?: PvPokeSerializeOptions,
): string {
  return serializePvPokeTeam(sessionTeamToUnified(team), options);
}

/**
 * Parse a PvPoke CSV string into a dracoviz session/tournament team.
 * When `gamemaster` is provided, CP is auto-calculated from level/IVs.
 * When `pokemonData` is provided, `sid` is looked up automatically.
 */
export function pvpokeToSessionTeam(
  pvpokeString: string,
  gamemaster?: Gamemaster,
  pokemonData?: PokemonData,
): DracovizSessionPokemon[] {
  return unifiedToSessionTeam(parsePvPokeTeam(pvpokeString, gamemaster), pokemonData);
}

// ── GBL <-> PvPoke ──────────────────────────────────────────────────

/** Convert a dracoviz GBL team to a PvPoke CSV string. */
export function gblTeamToPvPoke(
  team: DracovizGblPokemon[],
  options?: PvPokeSerializeOptions,
): string {
  return serializePvPokeTeam(gblTeamToUnified(team), options);
}

/**
 * Parse a PvPoke CSV string into a dracoviz GBL team.
 * When `gamemaster` is provided, CP is auto-calculated from level/IVs.
 * When `pokemonData` is provided, `sid` is looked up automatically.
 */
export function pvpokeToGblTeam(
  pvpokeString: string,
  gamemaster?: Gamemaster,
  pokemonData?: PokemonData,
): DracovizGblPokemon[] {
  return unifiedToGblTeam(parsePvPokeTeam(pvpokeString, gamemaster), pokemonData);
}
