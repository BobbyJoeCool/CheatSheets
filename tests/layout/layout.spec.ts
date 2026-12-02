// Layout checks for every cheat sheet (or the ones picked with SHEETS, see sheets.ts).
// Run from the repo root: npx playwright test  (see tests/layout/README.md)
//
// Each sheet is measured at print scale (zoom 1, desktop layout) and fails if:
//   footer-overlap   content runs down into the footer (or off the page)
//   clipped          a box with overflow hidden/auto cuts its content off (code lines,
//                    table cells, long words), sideways or at the bottom
//   column-spill     content sticks out of its column into the gap or the next column
//   header-overflow  something in the header pokes outside the header bar
//   header-lines     the title, sheet number or description wraps onto too many lines
//   footer-lines     a footer link (prev / next / home / set index) wraps to a 2nd line
//   footer-overflow  the footer nav is wider than the footer, or pokes outside it
//
// Limits can be changed with env vars: H1_LINES (1), DESC_LINES (2), NUM_LINES (1),
// NAV_LINES (1), FOOTER_GAP (0 = content may touch the footer line), TOL (1px
// measurement slack), IGNORE_FONTS (1 = measure even if the web fonts didn't load).
import { test, expect } from '@playwright/test';
import { selectSheets, type Sheet } from './sheets';

const num = (name: string, dflt: number) => (process.env[name] === undefined ? dflt : Number(process.env[name]));
const CFG = {
	h1Lines: num('H1_LINES', 1),
	descLines: num('DESC_LINES', 2),
	numLines: num('NUM_LINES', 1),
	navLines: num('NAV_LINES', 1),
	footerGap: num('FOOTER_GAP', 0),
	tol: num('TOL', 1),
	ignoreFonts: process.env.IGNORE_FONTS === '1',
};

type Issue = { check: string; where: string; detail: string };

const bySet = new Map<string, Sheet[]>();
for (const s of selectSheets()) bySet.set(s.set, [...(bySet.get(s.set) ?? []), s]);

for (const [set, sheets] of bySet) {
	test.describe(set, () => {
		for (const sheet of sheets) {
			test(sheet.file, async ({ page }, testInfo) => {
				await page.goto(sheet.url, { waitUntil: 'load' });
				const result = await page.evaluate(measure, CFG);
				if ('skip' in result) {
					test.skip(true, result.skip);
					return;
				}
				const issues = result.issues as Issue[];
				if (issues.length) {
					await testInfo.attach('issues.json', { body: JSON.stringify(issues, null, 2), contentType: 'application/json' });
					// Problem elements are outlined in red by measure(); attach a picture of the page.
					await testInfo.attach('sheet.png', { body: await page.locator('body').screenshot(), contentType: 'image/png' });
				}
				const lines = issues.map(i => `  [${i.check}] ${i.where}: ${i.detail}`).join('\n');
				expect(issues, `${issues.length} layout problem(s) on ${sheet.set}/${sheet.file}\n${lines}`).toHaveLength(0);
			});
		}
	});
}

// Runs inside the page. Must be self-contained (no outer variables).
async function measure(cfg: typeof CFG): Promise<{ skip: string } | { issues: Issue[] }> {
	const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
	// Measure at print scale: screen CSS zooms the body to 1.25, print resets it to 1.
	document.body.style.setProperty('zoom', '1', 'important');
	if (document.fonts?.ready) await document.fonts.ready;
	// Mermaid sheets draw their diagrams after load (mmd-render.js).
	if (document.querySelector('.render-box[data-mmd-src]')) {
		const w = window as any;
		for (let i = 0; i < 200 && !w.mmdReady; i++) await sleep(50);
		if (w.mmdReady) await w.mmdReady;
	}
	await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

	// Without the real web fonts every width is wrong, so stop rather than report
	// made-up problems (happens offline, or if Google Fonts is blocked).
	const loaded = new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')));
	const missing = ['DM Sans', 'Source Code Pro'].filter(f => !loaded.has(f));
	if (missing.length && !cfg.ignoreFonts)
		throw new Error(`Web fonts did not load (${missing.join(', ')}). Measurements would be wrong. Check the network, or set IGNORE_FONTS=1 to measure anyway.`);

	const header = document.querySelector<HTMLElement>('.page-header');
	const main = document.querySelector<HTMLElement>('main');
	const footer = document.querySelector<HTMLElement>('.page-footer');
	if (!header || !main || !footer) return { skip: 'not a standard sheet (no .page-header / main / .page-footer)' };

	const T = cfg.tol;
	const issues: Issue[] = [];
	const flagged = new Set<Element>();
	const cs = (e: Element) => getComputedStyle(e);
	const R = (e: Element) => e.getBoundingClientRect();
	const r1 = (v: number) => Math.round(v * 10) / 10;
	const short = (s: string | null | undefined, n = 50) => {
		const t = (s ?? '').replace(/\s+/g, ' ').trim();
		return t.length > n ? t.slice(0, n - 1) + '…' : t;
	};
	// "#tips > table td" style label, plus the box's title so it's easy to find on the page.
	const where = (e: Element) => {
		const parts: string[] = [];
		for (let n: Element | null = e; n && n !== document.body && parts.length < 4; n = n.parentElement) {
			if (n.id) { parts.unshift('#' + n.id); break; }
			const cls = [...n.classList].filter(c => !c.startsWith('language-') && !c.startsWith('token')).slice(0, 2);
			parts.unshift(n.tagName.toLowerCase() + (cls.length ? '.' + cls.join('.') : ''));
		}
		const sec = e.closest('section');
		const title = sec?.querySelector('.section-title')?.textContent;
		const text = e.matches('section, .col, .row') ? '' : short(e.textContent, 40);
		return parts.join(' > ') + (title ? ` ("${short(title, 30)}")` : '') + (text ? ` "${text}"` : '');
	};
	const add = (check: string, e: Element, detail: string) => {
		// Report each element once, and skip children of something already reported for the same reason.
		for (const f of flagged) if (f.contains(e) && (f as any).__check === check) return;
		(e as any).__check = check;
		flagged.add(e);
		(e as HTMLElement).style.outline = '2px solid red';
		(e as HTMLElement).style.outlineOffset = '-1px';
		issues.push({ check, where: where(e), detail });
	};
	const isBox = (e: Element) => {
		const d = cs(e).display;
		return d !== 'inline' && d !== 'contents' && d !== 'none' && (e as HTMLElement).clientWidth > 0;
	};
	const clipsX = (e: Element) => cs(e).overflowX !== 'visible';
	const clipsY = (e: Element) => cs(e).overflowY !== 'visible';
	// The part of an element that is actually visible, after clipping by overflow ancestors.
	const visibleRect = (e: Element, stop: Element) => {
		const r = R(e);
		let { left, right, top, bottom } = r;
		for (let a = e.parentElement; a && a !== stop.parentElement; a = a.parentElement) {
			const ar = R(a);
			if (clipsX(a)) { left = Math.max(left, ar.left); right = Math.min(right, ar.right); }
			if (clipsY(a)) { top = Math.max(top, ar.top); bottom = Math.min(bottom, ar.bottom); }
		}
		return { left, right, top, bottom, empty: right - left <= 0 || bottom - top <= 0 || r.width === 0 || r.height === 0 };
	};
	// Number of text lines an element renders, from the boxes of its text.
	const lineCount = (el: Element) => {
		const mids: { mid: number; h: number }[] = [];
		const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
		const range = document.createRange();
		for (let n = walker.nextNode(); n; n = walker.nextNode()) {
			if (!n.textContent?.trim()) continue;
			range.selectNodeContents(n);
			for (const rc of range.getClientRects()) if (rc.width > 0.5 && rc.height > 0) mids.push({ mid: rc.top + rc.height / 2, h: rc.height });
		}
		mids.sort((a, b) => a.mid - b.mid);
		let lines = 0, last = -Infinity;
		for (const m of mids) { if (m.mid - last > m.h * 0.5) { lines++; last = m.mid; } }
		return lines;
	};

	// ── Content: footer overlap ─────────────────────────────────────────────
	const footerTop = R(footer).top;
	const limit = footerTop - cfg.footerGap;
	const mainEls = [...main.querySelectorAll('*')];
	for (const e of mainEls) {
		if (cs(e).visibility === 'hidden' || cs(e).position === 'fixed') continue;
		const v = visibleRect(e, main);
		if (v.empty) continue;
		if (v.bottom > limit + T) add('footer-overlap', e, `ends ${r1(v.bottom - footerTop)}px ${v.bottom > footerTop ? 'below' : 'above'} the top of the footer${cfg.footerGap ? ` (needs ${cfg.footerGap}px clear)` : ''}`);
	}

	// ── Content: clipped by overflow hidden / auto ──────────────────────────
	for (const e of [main, ...mainEls]) {
		if (!isBox(e)) continue;
		const el = e as HTMLElement;
		const dx = el.scrollWidth - el.clientWidth, dy = el.scrollHeight - el.clientHeight;
		if (clipsX(e) && dx > T) add('clipped', e, `content is ${dx}px wider than the box and is cut off on the right`);
		if (clipsY(e) && dy > T) add('clipped', e, `content is ${dy}px taller than the box and is cut off at the bottom`);
	}

	// ── Content: spilling out of a column ───────────────────────────────────
	for (const col of main.querySelectorAll('.col')) {
		const cr = R(col);
		for (const e of col.querySelectorAll('*')) {
			const v = visibleRect(e, col);
			if (v.empty) continue;
			const over = Math.max(v.right - cr.right, cr.left - v.left);
			if (over > T) add('column-spill', e, `sticks ${r1(over)}px out of its column (${col.id || 'col'})`);
		}
	}

	// ── Header ──────────────────────────────────────────────────────────────
	const hr = R(header);
	for (const e of header.querySelectorAll('*')) {
		const r = R(e);
		if (r.width === 0 || r.height === 0) continue;
		const over = Math.max(hr.top - r.top, r.bottom - hr.bottom, r.right - hr.right, hr.left - r.left);
		if (over > T) add('header-overflow', e, `sticks ${r1(over)}px outside the header bar`);
	}
	if (header.scrollWidth - header.clientWidth > T) add('header-overflow', header, `header content is ${header.scrollWidth - header.clientWidth}px too wide`);
	const headerParts: [string, number][] = [['h1', cfg.h1Lines], ['.sheet-number', cfg.numLines], ['.sheet-desc', cfg.descLines]];
	for (const [sel, max] of headerParts) {
		const el = header.querySelector(sel);
		if (!el) continue;
		const n = lineCount(el);
		if (n > max) add('header-lines', el, `wraps to ${n} lines (limit ${max})`);
	}

	// ── Footer ──────────────────────────────────────────────────────────────
	const fr = R(footer);
	const nav = footer.querySelector('nav') ?? footer;
	for (const e of nav.children) {
		const n = lineCount(e);
		const role = e.matches('.prev') ? 'prev link' : e.matches('.next') ? 'next link' : e.matches('.nav-home') ? 'home link' : e.matches('.nav-toc') ? 'set index link' : e.tagName.toLowerCase();
		if (n > cfg.navLines) add('footer-lines', e, `${role} wraps to ${n} lines (limit ${cfg.navLines})`);
	}
	const navOver = (nav as HTMLElement).scrollWidth - (nav as HTMLElement).clientWidth;
	if (navOver > T) add('footer-overflow', nav, `nav is ${navOver}px wider than the footer`);
	for (const e of footer.querySelectorAll('*')) {
		const r = R(e);
		if (r.width === 0 || r.height === 0) continue;
		const over = Math.max(fr.top - r.top, r.bottom - fr.bottom, r.right - fr.right, fr.left - r.left);
		if (over > T) add('footer-overflow', e, `sticks ${r1(over)}px outside the footer`);
	}

	return { issues };
}
