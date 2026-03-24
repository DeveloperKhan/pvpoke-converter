import { describe, it, expect } from 'vitest';
import { calculateCP, getCPM } from '../src/cp';

describe('getCPM', () => {
  it('returns correct CPM for level 1', () => {
    expect(getCPM(1)).toBeCloseTo(0.094, 3);
  });

  it('returns correct CPM for level 40', () => {
    expect(getCPM(40)).toBeCloseTo(0.7903, 3);
  });

  it('returns correct CPM for half levels', () => {
    expect(getCPM(28.5)).toBeCloseTo(0.7131691091, 6);
  });

  it('throws for invalid level', () => {
    expect(() => getCPM(0)).toThrow('Invalid level');
    expect(() => getCPM(56)).toThrow('Invalid level');
  });
});

describe('calculateCP', () => {
  it('calculates CP for azumarill at level 40 with 8/15/15 IVs', () => {
    // Azumarill: atk=112, def=152, hp=225
    const cp = calculateCP(
      { atk: 112, def: 152, hp: 225 },
      40,
      { atk: 8, def: 15, hp: 15 },
    );
    // Should be around 1500 (Great League optimal)
    expect(cp).toBeGreaterThan(1400);
    expect(cp).toBeLessThanOrEqual(1500);
  });

  it('calculates CP for quagsire_shadow at level 28.5 with 4/14/10 IVs', () => {
    // Quagsire: atk=152, def=143, hp=216
    const cp = calculateCP(
      { atk: 152, def: 143, hp: 216 },
      28.5,
      { atk: 4, def: 14, hp: 10 },
    );
    // User's example says CP should be 1494
    expect(cp).toBe(1494);
  });

  it('returns minimum CP of 10', () => {
    const cp = calculateCP(
      { atk: 10, def: 10, hp: 10 },
      1,
      { atk: 0, def: 0, hp: 0 },
    );
    expect(cp).toBeGreaterThanOrEqual(10);
  });
});
