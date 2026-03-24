import type { DracovizGblPokemon, DracovizGblSubPokemon, UnifiedPokemon } from '../types';
import type { PokemonData } from '../gamemaster';
import { getSid } from '../gamemaster';

/**
 * Convert a DracovizGblPokemon to UnifiedPokemon.
 *
 * GBL format uses speciesId without "_shadow" suffix and a separate shadow boolean.
 * Subs are recursively converted.
 */
export function gblToUnified(pokemon: DracovizGblPokemon): UnifiedPokemon {
  const result: UnifiedPokemon = {
    speciesId: pokemon.speciesId,
    shadow: pokemon.shadow,
  };

  if (pokemon.fastMove) result.fastMove = pokemon.fastMove;
  if (pokemon.chargedMoves) result.chargedMoves = [...pokemon.chargedMoves];
  result.bestBuddy = pokemon.best_buddy;
  if (pokemon.sid != null) result.sid = pokemon.sid;

  if (pokemon.subs && pokemon.subs.length > 0) {
    result.subs = pokemon.subs.map(gblSubToUnified);
  }

  return result;
}

function gblSubToUnified(sub: DracovizGblSubPokemon): UnifiedPokemon {
  const result: UnifiedPokemon = {
    speciesId: sub.speciesId,
    shadow: sub.shadow,
  };

  if (sub.fastMove) result.fastMove = sub.fastMove;
  if (sub.chargedMoves) result.chargedMoves = [...sub.chargedMoves];
  result.bestBuddy = sub.best_buddy;
  if (sub.sid != null) result.sid = sub.sid;

  return result;
}

/**
 * Convert a UnifiedPokemon to DracovizGblPokemon.
 * When `pokemonData` is provided, `sid` is looked up automatically.
 */
export function unifiedToGbl(
  pokemon: UnifiedPokemon,
  pokemonData?: PokemonData,
): DracovizGblPokemon {
  const sid = pokemon.sid ?? (pokemonData ? getSid(pokemonData, pokemon.speciesId, pokemon.shadow) : undefined);

  const result: DracovizGblPokemon = {
    speciesId: pokemon.speciesId,
    chargedMoves: pokemon.chargedMoves ? [...pokemon.chargedMoves] : ['', ''],
    fastMove: pokemon.fastMove ?? '',
    best_buddy: pokemon.bestBuddy ?? false,
    shadow: pokemon.shadow,
  };

  if (sid != null) result.sid = sid;

  if (pokemon.subs && pokemon.subs.length > 0) {
    result.subs = pokemon.subs.map((s) => unifiedToGblSub(s, pokemonData));
  }

  return result;
}

function unifiedToGblSub(pokemon: UnifiedPokemon, pokemonData?: PokemonData): DracovizGblSubPokemon {
  const sid = pokemon.sid ?? (pokemonData ? getSid(pokemonData, pokemon.speciesId, pokemon.shadow) : undefined);

  return {
    speciesId: pokemon.speciesId,
    chargedMoves: pokemon.chargedMoves ? [...pokemon.chargedMoves] : ['', ''],
    fastMove: pokemon.fastMove ?? '',
    best_buddy: pokemon.bestBuddy ?? false,
    shadow: pokemon.shadow,
    ...(sid != null ? { sid } : {}),
  };
}

/** Convert an array of DracovizGblPokemon to UnifiedPokemon[]. */
export function gblTeamToUnified(team: DracovizGblPokemon[]): UnifiedPokemon[] {
  return team.map(gblToUnified);
}

/** Convert an array of UnifiedPokemon to DracovizGblPokemon[]. */
export function unifiedToGblTeam(team: UnifiedPokemon[], pokemonData?: PokemonData): DracovizGblPokemon[] {
  return team.map((p) => unifiedToGbl(p, pokemonData));
}
