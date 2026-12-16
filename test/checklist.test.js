'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generateChecklist, formatReport } = require('../src/index');

const healthy = {
  siteName: 'healthy.example.test',
  dns: { ttlSeconds: 300, recordsDocumented: true },
  ssl: { daysRemaining: 90, renewalPlanned: true },
  redirects: { totalUrls: 100, mappedUrls: 100 },
  backups: { hasFullBackup: true, lastBackupAgeHours: 2, restoreTested: true },
};

test('healthy profile passes every check', () => {
  const checklist = generateChecklist(healthy);
  assert.equal(checklist.length, 8);
  assert.ok(checklist.every((entry) => entry.status === 'pass'));
});

test('missing backup and undocumented DNS fail', () => {
  const profile = structuredClone(healthy);
  profile.dns.recordsDocumented = false;
  profile.backups.hasFullBackup = false;
  const byId = Object.fromEntries(generateChecklist(profile).map((e) => [e.id, e.status]));
  assert.equal(byId['dns-records'], 'fail');
  assert.equal(byId['backup-exists'], 'fail');
});

test('partial redirect map warns, sparse map fails', () => {
  const partial = structuredClone(healthy);
  partial.redirects = { totalUrls: 100, mappedUrls: 85 };
  const sparse = structuredClone(healthy);
  sparse.redirects = { totalUrls: 100, mappedUrls: 40 };
  const status = (p) => generateChecklist(p).find((e) => e.id === 'redirect-map').status;
  assert.equal(status(partial), 'warn');
  assert.equal(status(sparse), 'fail');
});

test('expiring SSL warns then fails', () => {
  const soon = structuredClone(healthy);
  soon.ssl.daysRemaining = 10;
  const expired = structuredClone(healthy);
  expired.ssl.daysRemaining = 0;
  const status = (p) => generateChecklist(p).find((e) => e.id === 'ssl-validity').status;
  assert.equal(status(soon), 'warn');
  assert.equal(status(expired), 'fail');
});

test('invalid profile is rejected', () => {
  assert.throws(() => generateChecklist(null), TypeError);
  assert.throws(() => generateChecklist({ dns: {} }), /profile\.ssl/);
});

test('report includes site name and risk score', () => {
  const report = formatReport(healthy);
  assert.match(report, /healthy\.example\.test/);
  assert.match(report, /Risk score: 0\/100 \(low\)/);
});
