const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/crocodile-workbench.js', 'utf8');

function readLiteral(name, nextName) {
  const start = source.indexOf('const ' + name + '=');
  assert.notEqual(start, -1, name + ' declaration exists');
  const valueStart = source.indexOf('=', start) + 1;
  const marker = nextName === "el" ? "\\nfunction el(" : ";\\nconst " + nextName;
  const end = source.indexOf(marker, valueStart);
  assert.notEqual(end, -1, name + ' declaration terminates');\n  const literal = source.slice(valueStart, end).replace(/;\\s*$/, '');\n  return vm.runInNewContext('(' + literal + ')');
}

const definitions = readLiteral('definitions', 'groups');
const experiments = readLiteral('experiments', 'el');

test('all experiment kit identifiers exist in the matching discipline catalog', () => {
  for (const discipline of Object.keys(experiments)) {
    const known = new Set(definitions[discipline].map(item => item[0]));
    for (const experiment of experiments[discipline]) {
      for (const id of experiment.kit) {
        assert.ok(known.has(id), discipline + ': "' + experiment.name + '" references missing equipment "' + id + '"');
      }
    }
  }
});

test('catalog identifiers are unique within each discipline', () => {
  for (const [discipline, rows] of Object.entries(definitions)) {
    const ids = rows.map(row => row[0]);
    assert.equal(new Set(ids).size, ids.length, discipline + ' has duplicate equipment identifiers');
  }
});

test('expected lab coverage is present', () => {
  assert.equal(definitions.physics.length, 32);
  assert.equal(definitions.chemistry.length, 27);
  assert.equal(definitions.biology.length, 21);
  assert.equal(experiments.physics.length, 12);
  assert.equal(experiments.chemistry.length, 11);
  assert.equal(experiments.biology.length, 10);
});

function connected(items, wires, a, b) {
  const start = source.indexOf('function connected(');
  const end = source.indexOf('\nfunction renderExperimentActions', start);
  assert.ok(start >= 0 && end > start, 'connected() implementation can be located');
  const fn = source.slice(start, end);
  const context = { items, wires };
  return vm.runInNewContext(fn + '\nconnected(' + JSON.stringify(a) + ',' + JSON.stringify(b) + ')', context);
}

test('closed circuit path is detected through a load', () => {
  const items = [{ uid: 'bat', id: 'battery' }, { uid: 'lamp', id: 'lamp' }];
  const wires = [{ a: 'bat:L', b: 'lamp:L' }, { a: 'lamp:R', b: 'bat:R' }];
  assert.equal(connected(items, wires, 'bat:L', 'bat:R'), true);
});

test('open switch interrupts internal connectivity', () => {
  const items = [{ uid: 'sw', id: 'switch', closed: false }];
  assert.equal(connected(items, [], 'sw:L', 'sw:R'), false);
});

test('closed switch completes internal connectivity', () => {
  const items = [{ uid: 'sw', id: 'switch', closed: true }];
  assert.equal(connected(items, [], 'sw:L', 'sw:R'), true);
});

test('an isolated wire does not connect unrelated terminals', () => {
  const items = [];
  const wires = [{ a: 'x:L', b: 'x:R' }];
  assert.equal(connected(items, wires, 'x:L', 'y:R'), false);
});
