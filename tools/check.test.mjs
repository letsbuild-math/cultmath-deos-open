// tools/check.test.mjs — every passing example passes and every failing example fails.
// A check that has never gone red is a hope (C6). Run: node --test tools/check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { validate, schemaFor, inferSchema, standardFor, doneWhen, collect, SCHEMAS } from './check.mjs';

for (const name of SCHEMAS) {
  test(`${name}: the passing example passes`, () => {
    const v = JSON.parse(fs.readFileSync(`examples/${name}.pass.json`, 'utf8'));
    assert.deepEqual(validate(schemaFor(name), v), []);
  });
  test(`${name}: the failing example fails`, () => {
    const v = JSON.parse(fs.readFileSync(`examples/${name}.fail.json`, 'utf8'));
    assert.ok(validate(schemaFor(name), v).length > 0);
  });
  test(`${name}: schema file names its standard`, () => {
    assert.match(schemaFor(name).description, /Standard: C\d+/);
  });
}

// Dec 2, 2026: the first field report read PASS as "verified". The checker says SHAPE OK and
// lists the standard's "Done when" items, which only a person can check.
for (const name of SCHEMAS) {
  test(`${name}: its standard's "Done when" items are found`, () => {
    assert.ok(fs.existsSync(standardFor(name)), standardFor(name));
    assert.ok(doneWhen(name).length > 0);
  });
}

test('a folder is checked file by file, and unnamed JSON is skipped', () => {
  const { jobs, skipped } = collect(['examples']);
  assert.equal(jobs.length, SCHEMAS.length * 2);
  assert.ok(jobs.every((j) => j.name));
  assert.deepEqual(skipped, []);
  const forced = collect(['examples/brief.pass.json'], 'brief');
  assert.deepEqual(forced.jobs, [{ file: 'examples/brief.pass.json', name: 'brief' }]);
});

test('the command line says SHAPE OK, never PASS, and fails a folder with one bad record', () => {
  const run = (...a) => spawnSync(process.execPath, ['tools/check.mjs', ...a], { encoding: 'utf8' });
  const one = run('examples/gate.pass.json');
  assert.equal(one.status, 0);
  assert.match(one.stdout, /^SHAPE OK/m);
  assert.doesNotMatch(one.stdout, /\bPASS\b/);
  assert.match(one.stdout, /\[ \] /);
  const all = run('examples');
  assert.equal(all.status, 1);
  assert.match(all.stdout, /8 checked: 4 shape OK, 4 fail/);
  assert.equal(run('README.md').status, 2);
});

test('file names map to schemas', () => {
  assert.equal(inferSchema('q4-pricing.decision-record.json'), 'decision-record');
  assert.equal(inferSchema('notes.json'), null);
});

test('the index is current', () => {
  const idx = JSON.parse(fs.readFileSync('standards.json', 'utf8'));
  assert.equal(idx.count, idx.standards.length);
  assert.equal(idx.standards.length, 56);
  for (const s of idx.standards) assert.ok(fs.existsSync(s.path), s.path);
  assert.ok(fs.readFileSync('llms.txt', 'utf8').startsWith('# DEOS Open'));
});

// Nov 20, 2026: the copy never states how many standards exist, so a new standard needs no copy edits.
// The count lives in standards.json only (written by tools/build-index.mjs).
test('copy states no standards count', () => {
  for (const f of ['README.md', 'START-HERE.md', 'llms.txt', 'core/README.md', 'CONTRIBUTING.md']) {
    const s = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /\b\d+\s+(short |written |working |free )?standards\b/i, f);
  }
  assert.doesNotMatch(fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8'), /\| Module \| Standards \|/);
});

