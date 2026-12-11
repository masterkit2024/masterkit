// Генерирует HTML всех страниц сайта (кроме configurator.html) из scripts/site/*.mjs.
// Запускается сам перед dev и build. Готовые .html в git не хранятся.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { layout } from './site/layout.mjs';
import { pages } from './site/pages.mjs';

const root = new URL('..', import.meta.url);
rmSync(new URL('models', root), { recursive: true, force: true });
const list = pages();
for (const pg of list) {
  const file = new URL(pg.file, root);
  mkdirSync(dirname(file.pathname), { recursive: true });
  writeFileSync(file, layout({ ...pg, body: pg.body(pg.p) }));
}
writeFileSync(new URL('pages.json', root), JSON.stringify(list.map((x) => x.file)));
console.log(`pages: ${list.length}`);
