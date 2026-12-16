# Website Migration Checklist Tool

A small JavaScript/Node.js demo that turns a site profile into a website
migration checklist with a simple risk score, covering DNS, SSL, redirects
and backups.

## Problem

Website migrations fail on predictable things: DNS TTL left high so cutover
propagates slowly, an SSL certificate about to expire, old URLs with no
redirect map, or a backup that was never restore-tested. A written checklist
with pass/warn/fail status makes those risks visible before cutover day
instead of during it.

## Demo scope — not production

This is an original portfolio demo built with fake data only. It is **not**
a production migration tool:

- It does not query live DNS, SSL certificates, or any real website. It only
  evaluates values you put in a profile object/JSON file.
- The thresholds (for example TTL ≤ 3600s, SSL ≥ 30 days, ≥ 95% of URLs
  mapped) are sensible defaults for a demo, not a substitute for a real
  migration plan.
- No client code or client data is used anywhere in this repository.

## How to run

Requires Node.js 18 or newer. There are no external dependencies, so there
is nothing to install.

```bash
# Run the demo against the fake example profile
npm run demo
# equivalent: node src/cli.js examples/fake-profile.json

# Run the tests
npm test
# equivalent: node --test
```

Example output (abridged):

```text
Migration checklist for example-demo-site.test
Risk score: 31/100 (medium)
Pass: 3  Warn: 5  Fail: 0

[WARN] DNS: Lower DNS TTL before cutover
       Current TTL is 14400s; 3600s or less makes cutover changes propagate faster.
...
```

You can also use it as a library:

```js
const { generateChecklist, summarise, formatReport } = require('./src/index');

const checklist = generateChecklist(profile);
console.log(summarise(checklist)); // { counts, score, level }
console.log(formatReport(profile));
```

## Architecture

Small, dependency-free CommonJS modules, each easy to explain:

- `src/checklist.js` — validates the profile and runs one small check
  function per area (`dnsChecks`, `sslChecks`, `redirectChecks`,
  `backupChecks`). Each check returns
  `{ id, category, title, status, detail }` where status is
  `pass`, `warn`, or `fail`.
- `src/risk.js` — converts statuses into a 0–100 risk score
  (fail = 1, warn = 0.5, pass = 0, averaged) and a low/medium/high level.
- `src/index.js` — public API plus `formatReport()` for plain-text output.
- `src/cli.js` — reads a profile JSON file path from the command line.
- `examples/fake-profile.json` — invented example data (`.test` domain).
- `test/` — `node:test` + `node:assert/strict` tests, no test framework.

## Next steps

- Read a real profile from a sitemap/URL inventory export instead of
  hand-written JSON.
- Add checks for staging URL replacement, email (MX/SPF/DKIM) records, and
  post-launch monitoring.
- Output Markdown/HTML reports as well as plain text.
- Weight critical checks (backups) more heavily than advisory ones.

## AI-assisted disclosure

This demo was built with AI assistance (Muse) under my direction, as an
original portfolio project with fake data. I reviewed the code and tests;
the design choices and thresholds are explained above so I can walk through
them in an interview.

## License

MIT — see [LICENSE](LICENSE).
