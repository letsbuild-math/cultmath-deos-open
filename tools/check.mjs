#!/usr/bin/env node
// tools/check.mjs — check a filled DEOS Open template against its schema.
// DEOS Open · Ipalibo Da-Wariboko · CULT+MATH LLC · November 16, 2026 · MIT
//
// No dependencies. Supports the JSON Schema keywords the four DEOS Open schemas use:
// type, required, properties, additionalProperties:false, enum, const, minLength, pattern,
// minItems, maxItems, items, allOf, contains. Any full JSON Schema 2020-12 validator works too.
//
//   node tools/check.mjs examples/decision-record.pass.json
//   node tools/check.mjs my-record.json --schema decision-record
//   node tools/check.mjs workspace/decisions                 (every record in a folder, and its subfolders)
//   node tools/check.mjs a.json b.json workspace/decisions   (any mix of files and folders)
//
// The schema is taken from --schema, or from the file name (anything containing
// "decision-record", "brief", "gate" or "six-lens-board"). In a folder, JSON files whose name
// matches no schema are skipped and listed. Exit 0 if every file is the right shape, 1 if any
// is not, 2 if nothing could be checked or a file cannot be read.
//
// What this checks: that every required field is there and has the right shape. What it cannot
// check: whether the falsifier is a real one, or the tradeoff is honest. A record can pass this
// and still say nothing. So it prints SHAPE OK, never PASS, and lists the standard's "Done when"
// items as boxes for a person to tick.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SCHEMAS = ['decision-record', 'brief', 'gate', 'six-lens-board'];

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v);
const fits = (v, t) => t === typeOf(v) || (t === 'number' && typeOf(v) === 'integer');

export function validate(schema, value, at = '$') {
  const errs = [];
  const err = (m) => errs.push(`${at}: ${m}`);
  if (schema.type) {
    const types = [].concat(schema.type);
    if (!types.some((t) => fits(value, t))) { err(`should be ${types.join(' or ')}`); return errs; }
  }
  if ('const' in schema && value !== schema.const) err(`should be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) err(`should be one of: ${schema.enum.join(', ')}`);
  if (typeof value === 'string') {
    if (schema.minLength && value.trim().length < schema.minLength) err(`too short (at least ${schema.minLength} characters)`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) err(`does not match ${schema.pattern}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems && value.length < schema.minItems) err(`needs at least ${schema.minItems} item(s)`);
    if (schema.maxItems && value.length > schema.maxItems) err(`allows at most ${schema.maxItems} item(s)`);
    if (schema.items) value.forEach((v, i) => errs.push(...validate(schema.items, v, `${at}[${i}]`)));
    if (schema.contains && !value.some((v) => validate(schema.contains, v).length === 0)) {
      const want = Object.entries(schema.contains.properties || {}).map(([k, v]) => `${k} "${v.const}"`).join(', ');
      err(`must include an item with ${want || 'the required shape'}`);
    }
  }
  if (typeOf(value) === 'object') {
    for (const k of schema.required || []) if (!(k in value)) err(`missing required field "${k}"`);
    const props = schema.properties || {};
    for (const [k, v] of Object.entries(value)) {
      if (props[k]) errs.push(...validate(props[k], v, `${at}.${k}`));
      else if (schema.additionalProperties === false) err(`unknown field "${k}"`);
    }
  }
  for (const sub of schema.allOf || []) errs.push(...validate(sub, value, at));
  return errs;
}

export function schemaFor(name) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'schemas', `${name}.schema.json`), 'utf8'));
}

export function inferSchema(file) {
  const base = path.basename(file);
  return SCHEMAS.find((s) => base.includes(s)) || null;
}

// The standard a schema belongs to, read from the schema's own description: "(core/C01_….md)".
export function standardFor(name) {
  return (schemaFor(name).description.match(/\((core\/[^)]+\.md)\)/) || [])[1] || null;
}

// The standard's "Done when" items: what a shape check cannot confirm.
export function doneWhen(name) {
  const file = standardFor(name);
  if (!file) return [];
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const section = (text.split(/^## Done when\s*$/m)[1] || '').split(/^## /m)[0];
  return section.split('\n').filter((l) => /^\s*- /.test(l)).map((l) => l.replace(/^\s*- /, '').trim());
}

// Expand files and folders into a list of { file, name } to check, plus the files skipped.
export function collect(inputs, forced = null) {
  const jobs = [];
  const skipped = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.json')) {
        const name = forced || inferSchema(p);
        if (name) jobs.push({ file: p, name }); else skipped.push(p);
      }
    }
  };
  for (const input of inputs) {
    if (fs.existsSync(input) && fs.statSync(input).isDirectory()) walk(input);
    else jobs.push({ file: input, name: forced || inferSchema(input) });
  }
  return { jobs, skipped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--schema');
  const forced = i >= 0 ? args[i + 1] : null;
  const inputs = args.filter((a, j) => !a.startsWith('--') && !(i >= 0 && j === i + 1));
  const usage = `usage: node tools/check.mjs <file.json | folder> [more files or folders] [--schema ${SCHEMAS.join('|')}]`;
  if (!inputs.length || (forced && !SCHEMAS.includes(forced))) { console.error(usage); process.exit(2); }

  const { jobs, skipped } = collect(inputs, forced);
  let ok = 0, bad = 0, unreadable = 0;
  const used = new Set();
  for (const { file, name } of jobs) {
    if (!name) { console.log(`?     ${file}  (no schema: name it *.decision-record.json, *.brief.json, *.gate.json or *.six-lens-board.json, or pass --schema)`); unreadable++; continue; }
    let value;
    try { value = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(`?     ${file}  cannot read: ${e.message}`); unreadable++; continue; }
    const errs = validate(schemaFor(name), value);
    if (errs.length) {
      console.log(`FAIL      ${file}  (${name})`);
      for (const e of errs) console.log(`  - ${e}`);
      bad++;
    } else {
      console.log(`SHAPE OK  ${file}  (${name})`);
      used.add(name);
      ok++;
    }
  }
  for (const f of skipped) console.log(`skipped   ${f}  (name matches no schema)`);

  // Shape is not substance. Print what a person still has to read for, once per standard.
  for (const name of used) {
    const items = doneWhen(name);
    if (!items.length) continue;
    console.log(`\nNot checked: read each ${name} against ${standardFor(name)} "Done when":`);
    for (const item of items) console.log(`  [ ] ${item}`);
  }

  console.log(`\n${jobs.length} checked: ${ok} shape OK, ${bad} fail${unreadable ? `, ${unreadable} could not be checked` : ''}${skipped.length ? `; ${skipped.length} skipped` : ''}.`);
  if (bad) process.exit(1);
  if (unreadable || !jobs.length) process.exit(2);
}
