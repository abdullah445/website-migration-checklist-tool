'use strict';

const { generateChecklist, validateProfile } = require('./checklist');
const { calculateRiskScore, riskLevel, summarise } = require('./risk');

function formatReport(profile) {
  const checklist = generateChecklist(profile);
  const summary = summarise(checklist);
  const icons = { pass: '[PASS]', warn: '[WARN]', fail: '[FAIL]' };
  const lines = [
    `Migration checklist for ${profile.siteName || 'unnamed site'}`,
    `Risk score: ${summary.score}/100 (${summary.level})`,
    `Pass: ${summary.counts.pass}  Warn: ${summary.counts.warn}  Fail: ${summary.counts.fail}`,
    '',
    ...checklist.map(
      (entry) => `${icons[entry.status]} ${entry.category}: ${entry.title}\n       ${entry.detail}`
    ),
  ];
  return lines.join('\n');
}

module.exports = {
  generateChecklist,
  validateProfile,
  calculateRiskScore,
  riskLevel,
  summarise,
  formatReport,
};
