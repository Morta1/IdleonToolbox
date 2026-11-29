// Runner for z-processing's live parity check (`npm run liveparity` there), not a test of its own:
// it parses saves captured from the live game and runs the spec's site functions (./specs/<spec>.js) on them.
// Skipped unless LIVE_PARITY_DIR points at a run folder holding job.json.
import fs from 'fs';
import path from 'path';
import { test } from 'vitest';
import { parseFixture } from '../helpers/parsed-fixtures';

const dir = process.env.LIVE_PARITY_DIR;

test.skipIf(!dir)('live parity: site values for captured saves', async () => {
  const job = JSON.parse(fs.readFileSync(path.join(dir, 'job.json'), 'utf8'));
  const site = await import(`./specs/${job.spec}.js`);
  const out = {};
  for (const s of job.saves) {
    const save = JSON.parse(fs.readFileSync(path.join(dir, s.file), 'utf8'));
    const { account, characters } = parseFixture(save);
    const ctx = { account, characters, meta: save.meta };
    out[s.id] = { __failedSections: account.failedSections || [] };
    for (const id of job.checks) {
      const run = (fn) => { try { return fn ? fn(ctx) : { __error: `no site function for check ${id}` }; } catch (e) { return { __error: e.message }; } };
      out[s.id][id] = run(site.checks[id]);
      if (site.names?.[id]) out[s.id][`${id}__name`] = run(site.names[id]);
    }
  }
  fs.writeFileSync(path.join(dir, 'site-values.json'), JSON.stringify(out));
});
