import assert from 'node:assert/strict';
import test from 'node:test';
import { isOpenAtMinutes } from './openNow';

test('horário de funcionamento 11h-01h', () => {
  assert.equal(isOpenAtMinutes(11 * 60), true);
  assert.equal(isOpenAtMinutes(23 * 60 + 59), true);
  assert.equal(isOpenAtMinutes(30), true);
  assert.equal(isOpenAtMinutes(60), false);
  assert.equal(isOpenAtMinutes(5 * 60), false);
  assert.equal(isOpenAtMinutes(10 * 60 + 59), false);
});
