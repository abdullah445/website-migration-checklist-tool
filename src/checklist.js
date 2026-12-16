'use strict';

/**
 * Build a migration checklist from a plain site-profile object.
 * This is a demo: it reads values you supply, it never queries DNS,
 * SSL, or a live website.
 */

function item(id, category, title, status, detail) {
  return { id, category, title, status, detail };
}

function validateProfile(profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    throw new TypeError('profile must be an object');
  }
  for (const section of ['dns', 'ssl', 'redirects', 'backups']) {
    if (!profile[section] || typeof profile[section] !== 'object') {
      throw new TypeError(`profile.${section} must be an object`);
    }
  }
  return profile;
}

function dnsChecks(dns) {
  const ttl = Number(dns.ttlSeconds);
  return [
    item(
      'dns-ttl',
      'DNS',
      'Lower DNS TTL before cutover',
      Number.isFinite(ttl) && ttl <= 3600 ? 'pass' : 'warn',
      Number.isFinite(ttl)
        ? `Current TTL is ${ttl}s; 3600s or less makes cutover changes propagate faster.`
        : 'TTL was not provided, so propagation time is unknown.'
    ),
    item(
      'dns-records',
      'DNS',
      'Document current DNS records',
      dns.recordsDocumented ? 'pass' : 'fail',
      dns.recordsDocumented
        ? 'A, CNAME, MX and TXT records are documented.'
        : 'Record A, CNAME, MX and TXT values before changing anything.'
    ),
  ];
}

function sslChecks(ssl) {
  const days = Number(ssl.daysRemaining);
  let status = 'fail';
  if (Number.isFinite(days) && days >= 30) status = 'pass';
  else if (Number.isFinite(days) && days >= 7) status = 'warn';

  return [
    item(
      'ssl-validity',
      'SSL',
      'Confirm SSL certificate validity',
      status,
      Number.isFinite(days)
        ? `Certificate has ${days} day(s) remaining.`
        : 'Certificate expiry was not provided.'
    ),
    item(
      'ssl-renewal-plan',
      'SSL',
      'Plan certificate reissue on the new host',
      ssl.renewalPlanned ? 'pass' : 'warn',
      ssl.renewalPlanned
        ? 'Reissue/renewal on the destination host is planned.'
        : 'Decide how the certificate will be issued on the destination host.'
    ),
  ];
}

function redirectChecks(redirects) {
  const total = Number(redirects.totalUrls);
  const mapped = Number(redirects.mappedUrls);
  const ratio = total > 0 ? mapped / total : 0;
  const percent = Math.round(ratio * 100);

  let status = 'fail';
  if (ratio >= 0.95) status = 'pass';
  else if (ratio >= 0.8) status = 'warn';

  return [
    item(
      'redirect-map',
      'Redirects',
      'Map old URLs to new URLs (301 redirects)',
      status,
      total > 0
        ? `${mapped} of ${total} URLs mapped (${percent}%).`
        : 'No URL inventory was provided.'
    ),
  ];
}

function backupChecks(backups) {
  const age = Number(backups.lastBackupAgeHours);
  let freshness = 'fail';
  if (Number.isFinite(age) && age <= 24) freshness = 'pass';
  else if (Number.isFinite(age) && age <= 72) freshness = 'warn';

  return [
    item(
      'backup-exists',
      'Backups',
      'Take a full backup (files + database)',
      backups.hasFullBackup ? 'pass' : 'fail',
      backups.hasFullBackup
        ? 'A full backup is recorded.'
        : 'No full backup is recorded; do not start the migration.'
    ),
    item(
      'backup-freshness',
      'Backups',
      'Check backup is recent',
      freshness,
      Number.isFinite(age)
        ? `Last backup was ${age} hour(s) ago.`
        : 'Backup age was not provided.'
    ),
    item(
      'backup-restore-tested',
      'Backups',
      'Test restoring the backup',
      backups.restoreTested ? 'pass' : 'warn',
      backups.restoreTested
        ? 'Restore has been tested.'
        : 'An untested backup is only a hope; test a restore first.'
    ),
  ];
}

function generateChecklist(profile) {
  validateProfile(profile);
  return [
    ...dnsChecks(profile.dns),
    ...sslChecks(profile.ssl),
    ...redirectChecks(profile.redirects),
    ...backupChecks(profile.backups),
  ];
}

module.exports = { generateChecklist, validateProfile };
