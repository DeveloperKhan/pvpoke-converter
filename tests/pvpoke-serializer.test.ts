import { describe, it, expect } from 'vitest';
import { serializePvPokeLine, serializePvPokeTeam } from '../src/pvpoke/serializer';
import type { UnifiedPokemon } from '../src/types';

describe('serializePvPokeLine', () => {
  it('serializes full shadow pokemon with extended fields', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      level: 28.5,
      attackIv: 4,
      defenseIv: 14,
      hpIv: 10,
      cp: 1494,
      hp: 120,
      bestBuddy: false,
      purified: false,
    };
    expect(serializePvPokeLine(pokemon)).toBe(
      'quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,',
    );
  });

  it('serializes with nickname', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      level: 28.5,
      attackIv: 4,
      defenseIv: 14,
      hpIv: 10,
      cp: 1494,
      hp: 120,
      bestBuddy: false,
      purified: false,
      nickname: 'Quaggy',
    };
    expect(serializePvPokeLine(pokemon)).toBe(
      'quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,Quaggy',
    );
  });

  it('serializes non-shadow pokemon', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      level: 45,
      attackIv: 8,
      defenseIv: 15,
      hpIv: 15,
      cp: 1500,
      bestBuddy: true,
      purified: false,
    };
    expect(serializePvPokeLine(pokemon)).toBe(
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15,1500,,YES,NO,',
    );
  });

  it('handles missing level/IVs (from dracoviz)', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      cp: 1500,
      hp: 200,
      bestBuddy: false,
      purified: false,
    };
    expect(serializePvPokeLine(pokemon)).toBe(
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,,,,,1500,200,NO,NO,',
    );
  });

  it('uses gamemaster defaults when league and gamemaster are provided', () => {
    const mockGamemaster = {
      azumarill: {
        baseStats: { atk: 112, def: 152, hp: 225 },
        defaultIVs: {
          cp1500: [40, 8, 15, 15] as [number, number, number, number],
        },
      },
    };
    const pokemon: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
    };
    const result = serializePvPokeLine(pokemon, {
      gamemaster: mockGamemaster,
      league: 'great',
    });
    expect(result).toContain('azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,40,8,15,15,');
    expect(result).toMatch(/,\d+,/); // contains a numeric CP
  });

  it('excludes extended fields when includeExtended is false', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      cp: 1500,
      bestBuddy: true,
    };
    expect(serializePvPokeLine(pokemon, { includeExtended: false })).toBe(
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,,,,',
    );
  });

  it('handles minimal pokemon (no moves)', () => {
    const pokemon: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
    };
    expect(serializePvPokeLine(pokemon)).toBe('azumarill,,,,,,,,,,,,');
  });
});

describe('serializePvPokeTeam', () => {
  it('serializes a team to multi-line string', () => {
    const team: UnifiedPokemon[] = [
      {
        speciesId: 'quagsire',
        shadow: true,
        fastMove: 'MUD_SHOT',
        chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
        cp: 1494,
        bestBuddy: false,
        purified: false,
      },
      {
        speciesId: 'azumarill',
        shadow: false,
        fastMove: 'BUBBLE',
        chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
        cp: 1500,
        bestBuddy: false,
        purified: false,
      },
    ];
    const result = serializePvPokeTeam(team);
    const lines = result.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('quagsire_shadow-shadow');
    expect(lines[1]).toContain('azumarill');
  });
});
