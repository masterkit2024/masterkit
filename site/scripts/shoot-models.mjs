// Снимает 3D-модели всех моделей каталога в public/media/models/<slug>.jpg.
// Нужен Playwright (npm i -D playwright). Запускать после изменения моделей, цветов или 3D-матраса.
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('..', import.meta.url).pathname;
const server = await createServer({ root, server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto('http://localhost:5199/tools/shoot.html');
await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
const shots = await page.evaluate(() => window.shoot());
mkdirSync(new URL('../public/media/models/', import.meta.url), { recursive: true });
for (const [slug, url] of shots) writeFileSync(new URL(`../public/media/models/${slug}.jpg`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
console.log(`снято моделей: ${shots.length}`);
await browser.close();
await server.close();
