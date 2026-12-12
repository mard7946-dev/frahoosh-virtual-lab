const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'assets/crocodile-workbench.js'), 'utf8');

function readData(name) {
  const start = source.indexOf(`const ${name}=`);
  assert.notEqual(start, -1, `missing ${name} declaration`);
  const valueStart = source.indexOf('=', start) + 1;
  const end = source.indexOf(';\n', valueStart);
  assert.notEqual(end, -1, `could not locate end of ${name}`);
  return vm.runInNewContext(`(${source.slice(valueStart, end)})`);
}

const definitions = readData('definitions');
const experiments = readData('experiments');

function circuitConnected(items, wires, a, b) {
  const fnStart = source.indexOf('function connected(a,b){');
  const fnEnd = source.indexOf('\nfunction renderExperimentActions', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'connected() helper must remain available');
  const sandbox = { items, wires };
  vm.runInNewContext(`${source.slice(fnStart, fnEnd)}; this.result=connected;`, sandbox);
  return sandbox.result(a, b);
}

test('all three disciplines expose the expected equipment and experiments', () => {
  assert.deepEqual(Object.keys(definitions).sort(), ['biology', 'chemistry', 'physics']);
  assert.equal(Object.values(definitions).reduce((n, rows) => n + rows.length, 0), 80);
  assert.equal(Object.values(experiments).reduce((n, rows) => n + rows.length, 0), 33);
});

test('every experiment kit references equipment available in its discipline', () => {
  for (const discipline of Object.keys(experiments)) {
    const ids = new Set(definitions[discipline].map(row => row[0]));
    for (const experiment of experiments[discipline]) {
      assert.ok(experiment.name, `${discipline}: experiment needs a name`);
      assert.ok(experiment.kit.length, `${experiment.name}: kit must not be empty`);
      for (const id of experiment.kit) {
        assert.ok(ids.has(id), `${discipline}/${experiment.name}: unknown equipment id ${id}`);
      }
    }
  }
});

test('experiment selection loads a kit but never auto-places equipment', () => {
  const start = source.indexOf('function loadExperiment(i)');
  const end = source.indexOf('\ndocument.querySelectorAll("[data-discipline]")', start);
  const body = source.slice(start, end);
  assert.ok(body.includes('activeKit=ex.kit.slice()'));
  assert.ok(body.includes('renderParts()'));
  assert.ok(!/addPart\s*\(/.test(body), 'selecting an experiment must not place equipment automatically');
});

test('connectivity requires a real path through wires and closed components', () => {
  const battery = { uid: 'b', id: 'battery' };
  const lamp = { uid: 'l', id: 'lamp' };
  const sw = { uid: 's', id: 'switch', closed: true };
  const wires = [
    { a: 'b:L', b: 's:L' },
    { a: 's:R', b: 'l:L' },
    { a: 'l:R', b: 'b:R' },
  ];
  assert.equal(circuitConnected([battery, lamp, sw], wires, 'b:L', 'b:R'), true);
  sw.closed = false;
  assert.equal(circuitConnected([battery, lamp, sw], wires, 'b:L', 'b:R'), false);
  assert.equal(circuitConnected([battery, lamp], [{ a: 'b:L', b: 'l:L' }], 'b:L', 'b:R'), false);
  assert.equal(circuitConnected([battery, lamp], [], 'b:L', 'b:R'), false);
});

test('circuit simulation retains branch and power-based lamp feedback', () => {
  assert.match(source, /const branchGroups=new Map\(\)/);
  assert.match(source, /e\.it\.branchIndex=solved&&Math\.abs\(e\.current\)>1e-9\?/);
  assert.match(source, /e\.it\.brightness=solved&&maxPower>0\?Math\.sqrt\(e\.it\.power\/maxPower\):0/);
  assert.match(source, /if\(it\.id==="lamp"\)/);
});

test('the browser entry script remains syntactically valid JavaScript', () => {
  assert.doesNotThrow(() => new vm.Script(source));
});
