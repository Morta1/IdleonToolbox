// The live parity site functions read parser fields by name; a renamed field makes a check compare
// nothing. This catches it on every commit, without the game: each function must return at least one
// number on a real save.
import fs from 'fs';
import path from 'path';
import { describe, expect, test } from 'vitest';
import { parseFixture } from '../helpers/parsed-fixtures';
import latest from '../fixtures/latest.json';

const specs = fs.readdirSync(path.join(__dirname, 'specs')).filter(f => f.endsWith('.js')).map(f => f.replace(/\.js$/, ''));

describe.each(specs)('live parity site functions: %s', (file) => {
  test('every check returns numbers on the latest fixture', async () => {
    const { checks } = await import(`./specs/${file}.js`);
    const { account, characters } = parseFixture(latest);
    const ctx = { account, characters, meta: { active: 0 } };
    const empty = Object.entries(checks)
      .filter(([, fn]) => !Object.values(fn(ctx)).some(v => typeof v === 'number' && Number.isFinite(v)))
      .map(([id]) => id);
    expect(empty).toEqual([]);
  });
});
