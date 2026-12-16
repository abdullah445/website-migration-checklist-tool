'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateRiskScore, riskLevel, summarise } = require('../src/risk');

test('all pass scores 0, all fail scores 100', () => {
  assert.equal(calculateRiskScore([{ status: 'pass' }, { status: 'pass' }]), 0);
  assert.equal(calculateRiskScore([{ status: 'fail' }, { status: 'fail' }]), 100);
});

test('warn counts as half a fail', () => {
  assert.equal(
    calculateRiskScore([{ status: 'pass' }, { status: 'warn' }, { status: 'fail' }, { status: 'pass' }]),
    38 // (0 + 0.5 + 1 + 0) / 4 = 37.5, rounded
  );
});

test('risk levels have clear thresholds', () => {
  assert.equal(riskLevel(0), 'low');
  assert.equal(riskLevel(20), 'medium');
  assert.equal(riskLevel(50), 'high');
});

test('summarise counts statuses', () => {
  const summary = summarise([{ status: 'pass' }, { status: 'warn' }, { status: 'fail' }]);
  assert.deepEqual(summary.counts, { pass: 1, warn: 1, fail: 1 });
  assert.equal(summary.score, 50);
  assert.equal(summary.level, 'high');
});

test('empty checklist and unknown status are rejected', () => {
  assert.throws(() => calculateRiskScore([]), TypeError);
  assert.throws(() => calculateRiskScore([{ status: 'maybe' }]), TypeError);
});
