import type { DracovizSessionPokemon, UnifiedPokemon } from '../types';
import type { PokemonData } from '../gamemaster';
import { stripShadowSuffix, addShadowSuffix } from '../utils';
import { getSid } from '../gamemaster';

/**
 * Convert a DracovizSessionPokemon to UnifiedPokemon.
 *
 * Handles the speciesName shadow suffix: if speciesName contains "_shadow",
 * it is stripped to produce the base speciesId. The `shadow` boolean is the
 * source of truth for shadow status.
 */
export function sessionToUnified(pokemon: DracovizSessionPokemon): UnifiedPokemon {
  const speciesId = stripShadowSuffix(pokemon.speciesName);

  const result: UnifiedPokemon = {
    speciesId,
    shadow: pokemon.shadow,
  };

  if (pokemon.fastMove) result.fastMove = pokemon.fastMove;
  if (pokemon.chargedMoves) result.chargedMoves = [...pokemon.chargedMoves];
  if (pokemon.cp != null) result.cp = pokemon.cp;
  if (pokemon.hp != null) result.hp = pokemon.hp;
  result.bestBuddy = pokemon.best_buddy;
  result.purified = pokemon.purified;
  if (pokemon.sid != null) result.sid = pokemon.sid;
  if (pokemon.nickname != null) result.nickname = pokemon.nickname;

  return result;
}

/**
 * Convert a UnifiedPokemon back to DracovizSessionPokemon.
 *
 * If the pokemon is shadow, speciesName gets the "_shadow" suffix appended.
 * When `pokemonData` is provided, `sid` is looked up automatically.
 */
export function unifiedToSession(
  pokemon: UnifiedPokemon,
  pokemonData?: PokemonData,
): DracovizSessionPokemon {
  const speciesName = pokemon.shadow
    ? addShadowSuffix(pokemon.speciesId)
    : pokemon.speciesId;

  const sid = pokemon.sid ?? (pokemonData ? getSid(pokemonData, pokemon.speciesId, pokemon.shadow) : undefined);

  const result: DracovizSessionPokemon = {
    speciesName,
    chargedMoves: pokemon.chargedMoves ? [...pokemon.chargedMoves] : ['', ''],
    fastMove: pokemon.fastMove ?? '',
    best_buddy: pokemon.bestBuddy ?? false,
    shadow: pokemon.shadow,
    purified: pokemon.purified ?? false,
  };

  if (sid != null) result.sid = sid;
  if (pokemon.cp != null) result.cp = pokemon.cp;
  if (pokemon.hp != null) result.hp = pokemon.hp;
  if (pokemon.nickname != null) result.nickname = pokemon.nickname;

  return result;
}

/** Convert an array of DracovizSessionPokemon to UnifiedPokemon[]. */
export function sessionTeamToUnified(team: DracovizSessionPokemon[]): UnifiedPokemon[] {
  return team.map(sessionToUnified);
}

/** Convert an array of UnifiedPokemon to DracovizSessionPokemon[]. */
export function unifiedToSessionTeam(team: UnifiedPokemon[], pokemonData?: PokemonData): DracovizSessionPokemon[] {
  return team.map((p) => unifiedToSession(p, pokemonData));
}
