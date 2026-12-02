// Works out which sheets a change can affect, for CI (see .github/workflows/layout.yml).
//
//   node tests/layout/changed-sheets.mjs <base-ref> [head-ref]
//
// Prints one line: "all", "none", or a space-separated list of sheet paths that can be
// passed straight to SHEETS=. Rules:
//   - a numbered sheet that was added or changed      → that sheet
//   - any other file under Sheets/ (set CSS, JS, ...)  → every sheet that loads it
//     (cheatsheet.css is loaded by every sheet, so it means all of them)
//   - tests/, playwright.config.ts, package*.json      → all
// Deleted files are ignored.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) {
	console.error('usage: changed-sheets.mjs <base-ref> [head-ref]');
	process.exit(2);
}

const ROOT = process.cwd();
const SHEET_FILE = /^Sheets\/[^/]+\/[^/]*-\d{2,3}-[^/]*\.html$/; // same rule as sheets.ts
const RUN_ALL = [/^tests\//, /^playwright\.config\.ts$/, /^package(-lock)?\.json$/];

const changed = execFileSync('git', ['diff', '--name-only', '--diff-filter=d', `${base}...${head}`], { encoding: 'utf8' })
	.split('\n')
	.filter(Boolean);

if (changed.some(f => RUN_ALL.some(re => re.test(f)))) {
	console.log('all');
	process.exit(0);
}

const allSheets = fs.readdirSync(path.join(ROOT, 'Sheets'), { withFileTypes: true })
	.filter(d => d.isDirectory())
	.flatMap(d => fs.readdirSync(path.join(ROOT, 'Sheets', d.name)).map(f => `Sheets/${d.name}/${f}`))
	.filter(f => SHEET_FILE.test(f));

// Reverse map: repo file -> sheets that load it through a local href/src.
const loadedBy = new Map();
for (const sheet of allSheets) {
	const html = fs.readFileSync(path.join(ROOT, sheet), 'utf8');
	for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"#?]+)/g)) {
		if (/^(?:[a-z]+:|\/\/|#)/i.test(ref)) continue; // external or in-page
		if (ref.endsWith('.html')) continue; // links to other pages don't change this sheet's layout
		const file = path.posix.normalize(path.posix.join(path.posix.dirname(sheet), ref));
		if (!loadedBy.has(file)) loadedBy.set(file, new Set());
		loadedBy.get(file).add(sheet);
	}
}

const picked = new Set();
for (const f of changed) {
	if (SHEET_FILE.test(f)) picked.add(f);
	else if (f.startsWith('Sheets/')) for (const s of loadedBy.get(f) ?? []) picked.add(s);
}

if (picked.size === 0) console.log('none');
else if (picked.size === allSheets.length) console.log('all');
else console.log([...picked].sort().join(' '));
