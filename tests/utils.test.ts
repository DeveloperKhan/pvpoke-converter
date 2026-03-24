import { describe, it, expect } from 'vitest';
import {
  hasShadowSuffix,
  stripShadowSuffix,
  addShadowSuffix,
  buildPvPokeSpeciesField,
  parsePvPokeSpeciesField,
  normalizeMove,
} from '../src/utils';

describe('hasShadowSuffix', () => {
  it('returns true for shadow species', () => {
    expect(hasShadowSuffix('quagsire_shadow')).toBe(true);
  });

  it('returns false for non-shadow species', () => {
    expect(hasShadowSuffix('quagsire')).toBe(false);
  });

  it('returns false for species with _shadow in middle', () => {
    expect(hasShadowSuffix('ninetales_alolan')).toBe(false);
  });
});

describe('stripShadowSuffix', () => {
  it('strips _shadow suffix', () => {
    expect(stripShadowSuffix('quagsire_shadow')).toBe('quagsire');
  });

  it('no-op for non-shadow', () => {
    expect(stripShadowSuffix('quagsire')).toBe('quagsire');
  });

  it('does not strip _alolan suffix', () => {
    expect(stripShadowSuffix('ninetales_alolan')).toBe('ninetales_alolan');
  });
});

describe('addShadowSuffix', () => {
  it('adds _shadow suffix', () => {
    expect(addShadowSuffix('quagsire')).toBe('quagsire_shadow');
  });

  it('no-op if already has suffix', () => {
    expect(addShadowSuffix('quagsire_shadow')).toBe('quagsire_shadow');
  });
});

describe('buildPvPokeSpeciesField', () => {
  it('builds shadow species field', () => {
    expect(buildPvPokeSpeciesField('quagsire', true)).toBe('quagsire_shadow-shadow');
  });

  it('builds non-shadow species field', () => {
    expect(buildPvPokeSpeciesField('quagsire', false)).toBe('quagsire');
  });

  it('handles alolan shadow', () => {
    expect(buildPvPokeSpeciesField('ninetales_alolan', true)).toBe('ninetales_alolan_shadow-shadow');
  });
});

describe('parsePvPokeSpeciesField', () => {
  it('parses shadow species', () => {
    expect(parsePvPokeSpeciesField('quagsire_shadow-shadow')).toEqual({
      speciesId: 'quagsire',
      shadow: true,
    });
  });

  it('parses non-shadow species', () => {
    expect(parsePvPokeSpeciesField('quagsire')).toEqual({
      speciesId: 'quagsire',
      shadow: false,
    });
  });

  it('parses alolan shadow', () => {
    expect(parsePvPokeSpeciesField('ninetales_alolan_shadow-shadow')).toEqual({
      speciesId: 'ninetales_alolan',
      shadow: true,
    });
  });

  it('does not treat non-shadow dash as shadow', () => {
    // hypothetical species with dash that isn't shadow
    expect(parsePvPokeSpeciesField('ho_oh')).toEqual({
      speciesId: 'ho_oh',
      shadow: false,
    });
  });
});

describe('normalizeMove', () => {
  it('returns the move for valid moves', () => {
    expect(normalizeMove('MUD_SHOT')).toBe('MUD_SHOT');
  });

  it('returns undefined for "none"', () => {
    expect(normalizeMove('none')).toBeUndefined();
  });

  it('returns undefined for "NONE"', () => {
    expect(normalizeMove('NONE')).toBeUndefined();
  });

  it('returns undefined for empty string', () => {
    expect(normalizeMove('')).toBeUndefined();
  });

  it('returns undefined for undefined', () => {
    expect(normalizeMove(undefined)).toBeUndefined();
  });

  it('trims whitespace', () => {
    expect(normalizeMove('  MUD_SHOT  ')).toBe('MUD_SHOT');
  });
});
