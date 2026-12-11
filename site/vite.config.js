import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

// Страницы генерирует scripts/gen-pages.mjs (список — в pages.json); конструктор написан вручную.
const dir = import.meta.dirname;
const generated = existsSync(resolve(dir, 'pages.json')) ? JSON.parse(readFileSync(resolve(dir, 'pages.json'), 'utf8')) : ['index.html'];
const input = Object.fromEntries([...generated, 'configurator.html'].map((f) => [f.replace(/\.html$/, '').replace(/\//g, '-'), resolve(dir, f)]));

export default defineConfig({
  base: './',
  build: { target: 'es2022', rollupOptions: { input } },
});
