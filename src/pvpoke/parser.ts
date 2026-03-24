import type { UnifiedPokemon } from '../types';
import type { Gamemaster } from '../gamemaster';
import { parsePvPokeSpeciesField, normalizeMove } from '../utils';
import { getBaseStats } from '../gamemaster';
import { calculateCP } from '../cp';

/**
 * Parse a single PvPoke CSV line into a UnifiedPokemon.
 *
 * Format: species_id-shadowType,fast_move,charge_move_1,charge_move_2,level,atk_iv,def_iv,hp_iv,cp,hp,best_buddy,purified,nickname
 *
 * Example: "quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,Quaggy"
 *
 * When `gamemaster` is provided and the line has level/IVs but no CP, CP is calculated automatically.
 */
export function parsePvPokeLine(line: string, gamemaster?: Gamemaster): UnifiedPokemon {
  const parts = line.split(',').map((s) => s.trim());

  if (parts.length < 1 || !parts[0]) {
    throw new Error(`Invalid PvPoke line: "${line}"`);
  }

  const { speciesId, shadow } = parsePvPokeSpeciesField(parts[0]);
  const fastMove = normalizeMove(parts[1]);
  const cm1 = normalizeMove(parts[2]);
  const cm2 = normalizeMove(parts[3]);

  const result: UnifiedPokemon = { speciesId, shadow };

  if (fastMove) result.fastMove = fastMove;
  if (cm1 || cm2) {
    result.chargedMoves = [cm1 ?? '', cm2 ?? ''];
  }

  // Standard PvPoke fields: level, IVs
  if (parts[4] && parts[4] !== '') {
    const level = parseFloat(parts[4]);
    if (!Number.isNaN(level)) result.level = level;
  }
  if (parts[5] && parts[5] !== '') {
    const atk = parseInt(parts[5], 10);
    if (!Number.isNaN(atk)) result.attackIv = atk;
  }
  if (parts[6] && parts[6] !== '') {
    const def = parseInt(parts[6], 10);
    if (!Number.isNaN(def)) result.defenseIv = def;
  }
  if (parts[7] && parts[7] !== '') {
    const hp = parseInt(parts[7], 10);
    if (!Number.isNaN(hp)) result.hpIv = hp;
  }

  // Extended fields: cp, hp, best buddy, purified, nickname
  if (parts[8] && parts[8] !== '') {
    const cp = parseInt(parts[8], 10);
    if (!Number.isNaN(cp)) result.cp = cp;
  }
  if (parts[9] && parts[9] !== '') {
    const hp = parseInt(parts[9], 10);
    if (!Number.isNaN(hp)) result.hp = hp;
  }
  if (parts[10] && parts[10] !== '') {
    result.bestBuddy = parts[10].toUpperCase() === 'YES';
  }
  if (parts[11] && parts[11] !== '') {
    result.purified = parts[11].toUpperCase() === 'YES';
  }
  if (parts[12] && parts[12] !== '') {
    result.nickname = parts[12];
  }

  // Auto-calculate CP from level/IVs + base stats if not present in the line
  if (
    result.cp == null &&
    gamemaster &&
    result.level != null &&
    result.attackIv != null &&
    result.defenseIv != null &&
    result.hpIv != null
  ) {
    const baseStats = getBaseStats(gamemaster, result.speciesId, result.shadow);
    if (baseStats) {
      result.cp = calculateCP(baseStats, result.level, {
        atk: result.attackIv,
        def: result.defenseIv,
        hp: result.hpIv,
      });
    }
  }

  return result;
}

/**
 * Parse a multi-line PvPoke string into an array of UnifiedPokemon.
 * Blank lines are skipped.
 *
 * When `gamemaster` is provided, CP is calculated automatically for lines with level/IVs.
 */
export function parsePvPokeTeam(input: string, gamemaster?: Gamemaster): UnifiedPokemon[] {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => parsePvPokeLine(line, gamemaster));
}
