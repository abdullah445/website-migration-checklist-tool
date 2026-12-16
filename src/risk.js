'use strict';

/**
 * Turn checklist statuses into a simple, explainable risk score.
 * fail = full weight, warn = half weight, pass = no weight.
 * Score is 0 (lowest risk) to 100 (highest risk).
 */
const WEIGHTS = { fail: 1, warn: 0.5, pass: 0 };

function calculateRiskScore(checklist) {
  if (!Array.isArray(checklist) || checklist.length === 0) {
    throw new TypeError('checklist must be a non-empty array');
  }
  const points = checklist.reduce((sum, entry) => {
    if (!(entry.status in WEIGHTS)) {
      throw new TypeError(`unknown checklist status: ${entry.status}`);
    }
    return sum + WEIGHTS[entry.status];
  }, 0);
  return Math.round((points / checklist.length) * 100);
}

function riskLevel(score) {
  if (score >= 50) return 'high';
  if (score >= 20) return 'medium';
  return 'low';
}

function summarise(checklist) {
  const counts = { pass: 0, warn: 0, fail: 0 };
  for (const entry of checklist) counts[entry.status] += 1;
  const score = calculateRiskScore(checklist);
  return { counts, score, level: riskLevel(score) };
}

module.exports = { calculateRiskScore, riskLevel, summarise };
