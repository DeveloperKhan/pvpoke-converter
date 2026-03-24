import { describe, it, expect } from 'vitest';
import { parsePvPokeLine, parsePvPokeTeam } from '../src/pvpoke/parser';

describe('parsePvPokeLine', () => {
  it('parses full extended format (shadow)', () => {
    const result = parsePvPokeLine(
      'quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,Quaggy',
    );
    expect(result).toEqual({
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
    });
  });

  it('parses full extended format (non-shadow)', () => {
    const result = parsePvPokeLine(
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15,1500,200,YES,NO,',
    );
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      level: 45,
      attackIv: 8,
      defenseIv: 15,
      hpIv: 15,
      cp: 1500,
      hp: 200,
      bestBuddy: true,
      purified: false,
    });
  });

  it('parses standard pvpoke format (no extended fields)', () => {
    const result = parsePvPokeLine(
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15',
    );
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      level: 45,
      attackIv: 8,
      defenseIv: 15,
      hpIv: 15,
    });
  });

  it('parses minimal format (species + moves only)', () => {
    const result = parsePvPokeLine('azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH');
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
    });
  });

  it('parses species-only line', () => {
    const result = parsePvPokeLine('azumarill');
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
    });
  });

  it('handles missing second charged move', () => {
    const result = parsePvPokeLine('azumarill,BUBBLE,ICE_BEAM,');
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', ''],
    });
  });

  it('handles empty extended fields', () => {
    const result = parsePvPokeLine('azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,,,,,,,, ');
    expect(result).toEqual({
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
    });
  });

  it('throws on empty line', () => {
    expect(() => parsePvPokeLine('')).toThrow('Invalid PvPoke line');
  });
});

describe('parsePvPokeTeam', () => {
  it('parses multi-line team', () => {
    const input = [
      'quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,Quaggy',
      'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15,1500,,NO,NO,',
    ].join('\n');

    const result = parsePvPokeTeam(input);
    expect(result).toHaveLength(2);
    expect(result[0].speciesId).toBe('quagsire');
    expect(result[0].shadow).toBe(true);
    expect(result[0].hp).toBe(120);
    expect(result[1].speciesId).toBe('azumarill');
    expect(result[1].shadow).toBe(false);
  });

  it('skips blank lines', () => {
    const input = 'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH\n\nquagsire,MUD_SHOT,AQUA_TAIL,STONE_EDGE\n';
    const result = parsePvPokeTeam(input);
    expect(result).toHaveLength(2);
  });
});
