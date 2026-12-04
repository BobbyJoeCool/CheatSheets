// Picks the sheets CI checks for a change (see .github/workflows/layout.yml).
//
//   node tests/layout/changed-sheets.mjs <base-ref> [head-ref]
//
// Prints one line: "none" or a space-separated list of sheet paths that can be passed
// straight to SHEETS=. Only numbered sheets added or edited in the change are picked.
// Deleted sheets are ignored, and so is every other file: shared or set CSS, scripts,
// tests and config don't pull in other sheets. To check more, run the workflow by hand
// (Actions → Layout → Run workflow) with sheets "all" or any SHEETS selection.
import { execFileSync } from 'node:child_process';

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) {
	console.error('usage: changed-sheets.mjs <base-ref> [head-ref]');
	process.exit(2);
}

const SHEET_FILE = /^Sheets\/[^/]+\/[^/]*-\d{2,3}-[^/]*\.html$/; // same rule as sheets.ts

const picked = execFileSync('git', ['diff', '--name-only', '--diff-filter=d', `${base}...${head}`], { encoding: 'utf8' })
	.split('\n')
	.filter(f => SHEET_FILE.test(f));

console.log(picked.length ? [...new Set(picked)].sort().join(' ') : 'none');
