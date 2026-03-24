import type { UnifiedPokemon, PvPokeSerializeOptions } from '../types';
import { buildPvPokeSpeciesField } from '../utils';
import { getDefaultIVs, getBaseStats } from '../gamemaster';
import { calculateCP } from '../cp';

/**
 * Serialize a UnifiedPokemon to a single PvPoke CSV line.
 *
 * Format: species_id-shadowType,fast_move,charge_move_1,charge_move_2,level,atk_iv,def_iv,hp_iv,cp,hp,best_buddy,purified,nickname
 *
 * When `gamemaster` and `league` are provided in options, missing level/IVs are
 * filled from PvPoke's per-pokemon defaults and CP is calculated automatically.
 */
export function serializePvPokeLine(
  pokemon: UnifiedPokemon,
  options: PvPokeSerializeOptions = {},
): string {
  const { includeExtended = true, gamemaster, league } = options;

  const species = buildPvPokeSpeciesField(pokemon.speciesId, pokemon.shadow);
  const fast = pokemon.fastMove ?? '';
  const cm1 = pokemon.chargedMoves?.[0] ?? '';
  const cm2 = pokemon.chargedMoves?.[1] ?? '';

  // Resolve level and IVs: use pokemon values, or fall back to gamemaster defaults
  let level: number | undefined = pokemon.level;
  let atkIv: number | undefined = pokemon.attackIv;
  let defIv: number | undefined = pokemon.defenseIv;
  let hpIv: number | undefined = pokemon.hpIv;

  if (gamemaster && league && (level == null || atkIv == null || defIv == null || hpIv == null)) {
    const defaults = getDefaultIVs(gamemaster, pokemon.speciesId, pokemon.shadow, league);
    if (defaults) {
      level ??= defaults[0];
      atkIv ??= defaults[1];
      defIv ??= defaults[2];
      hpIv ??= defaults[3];
    }
  }

  // Calculate CP if we have level, IVs, and base stats
  let cp: number | undefined = pokemon.cp;
  if (cp == null && gamemaster && level != null && atkIv != null && defIv != null && hpIv != null) {
    const baseStats = getBaseStats(gamemaster, pokemon.speciesId, pokemon.shadow);
    if (baseStats) {
      cp = calculateCP(baseStats, level, { atk: atkIv, def: defIv, hp: hpIv });
    }
  }

  const parts: (string | number)[] = [
    species,
    fast,
    cm1,
    cm2,
    level ?? '',
    atkIv ?? '',
    defIv ?? '',
    hpIv ?? '',
  ];

  if (includeExtended) {
    const hp = pokemon.hp ?? '';
    const bestBuddy = pokemon.bestBuddy != null ? (pokemon.bestBuddy ? 'YES' : 'NO') : '';
    const purified = pokemon.purified != null ? (pokemon.purified ? 'YES' : 'NO') : '';
    const nickname = pokemon.nickname ?? '';
    parts.push(cp ?? '', hp, bestBuddy, purified, nickname);
  }

  return parts.join(',');
}

/**
 * Serialize an array of UnifiedPokemon to a multi-line PvPoke string.
 */
export function serializePvPokeTeam(
  team: UnifiedPokemon[],
  options?: PvPokeSerializeOptions,
): string {
  return team.map((p) => serializePvPokeLine(p, options)).join('\n');
}
