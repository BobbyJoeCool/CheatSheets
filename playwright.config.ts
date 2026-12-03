import { defineConfig } from '@playwright/test';
import path from 'node:path';

const PORT = Number(process.env.PORT || 4173);
const REPO_ROOT = path.resolve(process.env.REPO_ROOT || __dirname);

export default defineConfig({
	testDir: 'tests/layout',
	testMatch: '*.spec.ts',
	fullyParallel: true,
	timeout: 60_000,
	retries: 0,
	reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
	outputDir: 'test-results',
	use: {
		baseURL: `http://127.0.0.1:${PORT}`,
		// Uses the installed Google Chrome, so no browser download is needed.
		// Set PW_CHANNEL=chromium to use Playwright's own build instead
		// (after `npx playwright install chromium`).
		channel: process.env.PW_CHANNEL === 'chromium' ? undefined : (process.env.PW_CHANNEL || 'chrome'),
		// Wider than the 767px mobile breakpoint so the print-size desktop layout is used.
		viewport: { width: 1280, height: 1400 },
		// Linux Chrome rounds each character's width to a whole pixel (Source Code Pro at 9px:
		// 5.51px -> 6px), so text runs ~9% wider than on macOS and sheets that fit on a Mac overflow
		// in CI. Turning hinting off keeps fractional widths, matching macOS. No effect on macOS.
		launchOptions: { args: ['--font-render-hinting=none'] },
	},
	webServer: {
		command: 'node tests/layout/serve.mjs',
		url: `http://127.0.0.1:${PORT}/index.html`,
		reuseExistingServer: true,
		env: { REPO_ROOT, PORT: String(PORT) },
	},
});
