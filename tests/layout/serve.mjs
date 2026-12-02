// Tiny static file server for the repo root, so sheets load over http:// the way
// GitHub Pages serves them (module scripts like mmd-render.js refuse file://).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.env.REPO_ROOT || path.join(import.meta.dirname, '..', '..'));
const port = Number(process.env.PORT || 4173);
const types = {
	'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
	'.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
	'.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain', '.md': 'text/plain',
};

http.createServer((req, res) => {
	let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	let file = path.normalize(path.join(root, rel));
	if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
	if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
	fs.readFile(file, (err, data) => {
		if (err) { res.writeHead(404); return res.end('not found'); }
		res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
		res.end(data);
	});
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://127.0.0.1:${port}`));
