const { test } = require('node:test');
const assert = require('node:assert');

test('la aplicación carga', () => {
  assert.strictEqual(typeof require('../src/app'), 'function');
});
