'use strict';

const fs = require('node:fs');
const { formatReport } = require('./index');

function main(argv) {
  const file = argv[2];
  if (!file) {
    console.error('Usage: node src/cli.js <profile.json>');
    process.exitCode = 1;
    return;
  }
  const profile = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(formatReport(profile));
}

if (require.main === module) main(process.argv);

module.exports = { main };
