import assert from 'node:assert/strict';
import test from 'node:test';
import {
  arcPath,
  arcRest,
  fitSize,
  scrollSteps,
  segmentFor,
  stepDirection,
  stripStart,
  wrapIndex,
} from './dishOrbitLogic';

test('wrapIndex wraps negative and overflowing indices cleanly', () => {
  assert.equal(wrapIndex(-1, 5), 4);
  assert.equal(wrapIndex(5, 5), 0);
  assert.equal(wrapIndex(7, 5), 2);
  assert.equal(wrapIndex(0, 0), 0);
});

test('stepDirection picks shortest circular direction', () => {
  assert.equal(stepDirection(0, 1, 5), 1);
  assert.equal(stepDirection(0, 4, 5), -1);
  assert.equal(stepDirection(4, 0, 5), 1);
  assert.equal(stepDirection(3, 1, 5), -1);
});

test('scrollSteps and segmentFor respect loop mode', () => {
  assert.equal(scrollSteps(5, true), 5);
  assert.equal(scrollSteps(5, false), 4);
  assert.equal(scrollSteps(0, false), 0);

  assert.equal(segmentFor(0, 4, 5, true), 5);
  assert.equal(segmentFor(0, 4, 5, false), 0);
});

test('stripStart keeps active thumbnail visible in fixed window', () => {
  assert.equal(stripStart(0, 5, 4), 0);
  assert.equal(stripStart(1, 5, 4), 0);
  assert.equal(stripStart(2, 5, 4), 1);
  assert.equal(stripStart(4, 5, 4), 1);
  assert.equal(stripStart(2, 3, 4), 0);
});

test('fitSize caps typography to container width and max font size', () => {
  assert.equal(fitSize(5, 56, 330, 0.56), 56);
  assert.ok(fitSize(14, 62, 320, 0.64) < 62);
});

test('arcPath and arcRest produce valid SVG path geometry', () => {
  const path = arcPath(50, 98, 299, -450, 650, 118, 12);
  assert.ok(path.startsWith('M'));
  assert.ok(path.endsWith('Z'));
  assert.deepEqual(arcRest(4), arcRest(0));
});
