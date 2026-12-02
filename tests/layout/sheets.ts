// Finds the sheets to check and applies the SHEETS selection.
//
// SHEETS is a comma- or space-separated list. Each item can be:
//   (empty) or all        every sheet in every set
//   Python                one set (the "-Sheets" suffix and letter case are optional)
//   Python/05             one sheet by number
//   Python/05-12          a range of sheet numbers
//   Python/*print*        file-name glob inside a set
//   Sheets/Python-Sheets/py-05-print-output.html   an exact path
import fs from 'node:fs';
import path from 'node:path';

export type Sheet = { set: string; file: string; num: number; url: string };

export const REPO_ROOT = path.resolve(process.env.REPO_ROOT || path.join(__dirname, '..', '..'));
const SHEETS_DIR = path.join(REPO_ROOT, 'Sheets');
// Numbered sheet pages only: py-05-print-output.html. Skips index, cover and print-all.
const SHEET_FILE = /-(\d{2,3})-[^/]*\.html$/;

function allSets(): string[] {
	return fs.readdirSync(SHEETS_DIR, { withFileTypes: true })
		.filter(d => d.isDirectory())
		.map(d => d.name)
		.filter(name => fs.readdirSync(path.join(SHEETS_DIR, name)).some(f => SHEET_FILE.test(f)))
		.sort((a, b) => a.localeCompare(b));
}

function sheetsIn(set: string): Sheet[] {
	return fs.readdirSync(path.join(SHEETS_DIR, set))
		.filter(f => SHEET_FILE.test(f))
		.sort()
		.map(file => ({ set, file, num: Number(file.match(SHEET_FILE)![1]), url: `/Sheets/${set}/${file}` }));
}

function resolveSet(name: string, sets: string[]): string {
	const want = name.toLowerCase().replace(/-sheets$/, '');
	const hit = sets.find(s => s.toLowerCase().replace(/-sheets$/, '') === want);
	if (!hit) throw new Error(`SHEETS: no set called "${name}". Sets: ${sets.join(', ')}`);
	return hit;
}

function globToRegExp(glob: string): RegExp {
	return new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
}

export function selectSheets(spec = process.env.SHEETS || ''): Sheet[] {
	const sets = allSets();
	const items = spec.split(/[\s,]+/).filter(Boolean);
	if (items.length === 0 || items.some(i => i.toLowerCase() === 'all')) return sets.flatMap(sheetsIn);

	const picked = new Map<string, Sheet>();
	for (const raw of items) {
		const item = raw.replace(/^\.?\/?Sheets\//, '').replace(/\/$/, '');
		const [setPart, filePart] = item.split('/', 2);
		const set = resolveSet(setPart, sets);
		let found = sheetsIn(set);
		if (filePart) {
			const range = filePart.match(/^(\d{1,3})(?:-(\d{1,3}))?$/);
			if (range) {
				const lo = Number(range[1]), hi = Number(range[2] ?? range[1]);
				found = found.filter(s => s.num >= lo && s.num <= hi);
			} else {
				const re = globToRegExp(filePart.endsWith('.html') || filePart.includes('*') ? filePart : `*${filePart}*`);
				found = found.filter(s => re.test(s.file));
			}
		}
		if (found.length === 0) throw new Error(`SHEETS: "${raw}" matched no sheets`);
		for (const s of found) picked.set(s.url, s);
	}
	return [...picked.values()];
}
