// Админка цен сайта. Работает без сервера: читает и сохраняет data/shop.json прямо в репозитории GitHub
// (через GitHub API и ваш личный токен). После сохранения сайт обновляется через 1–2 минуты.
// Все цены здесь — РОЗНИЧНЫЕ (сколько платит покупатель за единицу материала), себестоимости тут нет.
import '@fontsource-variable/onest';
import '../../styles/base.css';
import '../../styles/admin.css';
import { SHOP, construct } from '../../engine.js';
import { PRESETS } from '../../catalog.js';
import { fmt } from '../../pricing.js';
import { esc, toast } from '../../ui.js';

const UNITS = [
  ['Пружинный блок', [['spring12', 'Пружина 12 см', 'за 1 м'], ['spring14', 'Пружина 14 см', 'за 1 м'], ['spring17', 'Пружина 17 см', 'за 1 м'], ['frame', 'Боковина ППУ (еврокаркас)', 'за 1 шт'], ['felt', 'Термовойлок', 'за 1 м']]],
  ['Наполнители', [['coco', 'Кокосовая койра', 'за лист 160×200'], ['foam', 'Поролон (ППУ)', 'за 1 м³'], ['foamHard', 'Поролон повышенной жёсткости', 'за 1 м³'], ['memory', 'Мемори', 'за 1 м³'], ['latex', 'Латекс', 'за 1 м³']]],
  ['Ткани', [['fabSyn', 'Синтетика', 'за 1 м'], ['fabJac', 'Жаккард', 'за 1 м'], ['fabVis', 'Вискоза', 'за 1 м'], ['band', 'Боковина (лента)', 'за 1 м'], ['piping', 'Кантик', 'за матрас']]],
  ['Работа и прочее', [['workMat', 'Работа — матрас', 'за 1 шт'], ['prodMat', 'Производство — матрас', 'за 1 шт'], ['workTop', 'Работа — топпер', 'за 1 шт'], ['prodTop', 'Производство — топпер', 'за 1 шт'], ['glue', 'Клей', 'за единицу'], ['pack', 'Упаковка', 'за 1 шт'], ['elastic', 'Резинка (топпер)', 'за 1 шт']]],
];
const CATN = { spr: 'Пружинные', ppu: 'Беспружинные', top: 'Топперы' };
const WIDTHS = [80, 90, 120, 140, 160, 180, 200];

const LS = 'uyqy:admin';
const conf = Object.assign({ token: '', repo: 'masterkit2024/masterkit', branch: 'main', path: 'uyqy/data/shop.json' }, JSON.parse(localStorage.getItem(LS) || '{}'));
const saveConf = () => localStorage.setItem(LS, JSON.stringify(conf));
const orig = structuredClone(SHOP);
let draft = structuredClone(SHOP);
let sha = null;

const api = (url, opt = {}) => fetch(`https://api.github.com/repos/${conf.repo}/contents/${conf.path}${url}`, {
  ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${conf.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {}) },
});
const b64 = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str)));
const unb64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), (c) => c.charCodeAt(0)));

async function load() {
  if (!conf.token) return;
  const r = await api(`?ref=${encodeURIComponent(conf.branch)}`, { cache: 'no-store' });
  if (!r.ok) { toast(r.status === 401 ? 'Токен не подходит' : `GitHub: ошибка ${r.status}`); return; }
  const j = await r.json();
  sha = j.sha;
  const data = JSON.parse(unb64(j.content));
  Object.assign(orig, data); draft = structuredClone({ ...SHOP, ...data });
  toast('Загружены текущие цены сайта');
  render();
}

async function save() {
  if (!conf.token) { toast('Сначала вставьте токен GitHub'); return; }
  draft.updated = new Date().toISOString();
  const body = { message: 'Цены сайта: изменения из админки', content: b64(JSON.stringify(draft, null, 1)), branch: conf.branch, ...(sha ? { sha } : {}) };
  const r = await api('', { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } });
  if (!r.ok) { const e = await r.json().catch(() => ({})); toast(`Не сохранилось: ${e.message || r.status}`); return; }
  sha = (await r.json()).content.sha;
  Object.assign(orig, structuredClone(draft));
  toast('Сохранено. Сайт обновится через 1–2 минуты');
  render();
}

const price = (shop, p, w) => construct({ cat: p.base, W: w, L: 200, H: p.H, top: p.a, bot: p.b, fab: 'jac', firmFoam: !!p.firmFoam }, shop).price;

function table() {
  return `<table class="adm-t"><thead><tr><th>Модель</th>${WIDTHS.map((w) => `<th>${w}×200</th>`).join('')}</tr></thead><tbody>${PRESETS.map((p) => `<tr><th>${esc(p.name)} <small>${p.H} см</small></th>${WIDTHS.map((w) => {
    const a = price(orig, p, w), b = price(draft, p, w);
    return `<td class="${b > a ? 'up' : b < a ? 'down' : ''}">${fmt(b)}${a !== b ? `<small>было ${fmt(a)}</small>` : ''}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table>`;
}

function render() {
  const changed = JSON.stringify(draft.units) !== JSON.stringify(orig.units) || JSON.stringify(draft.cat) !== JSON.stringify(orig.cat) || draft.roundTo !== orig.roundTo || draft.endWith !== orig.endWith;
  document.getElementById('adm').innerHTML = `
  <header class="adm-head"><div><h1>Цены сайта</h1><p>Все цены — розничные: сколько стоит материал в цене для покупателя. Цена матраса считается из них так же, как в калькуляторе сотрудников.</p></div>
    <a class="btn btn-line btn-sm" href="./index.html">На сайт</a></header>
  <section class="adm-card">
    <h2>Доступ к GitHub</h2>
    <p class="meta">Нужен личный токен GitHub с правом записи в репозиторий сайта (Fine-grained token → Repository access: только этот репозиторий → Contents: Read and write). Токен хранится только в этом браузере.</p>
    <div class="adm-grid">
      <label>Токен<input type="password" id="tok" value="${esc(conf.token)}" placeholder="github_pat_…" autocomplete="off" /></label>
      <label>Репозиторий<input id="repo" value="${esc(conf.repo)}" /></label>
      <label>Ветка<input id="branch" value="${esc(conf.branch)}" /></label>
      <label>Файл цен<input id="path" value="${esc(conf.path)}" /></label>
    </div>
    <div class="adm-btns"><button class="btn btn-dark btn-sm" id="connect">Загрузить цены с сайта</button>${conf.token ? '<button class="btn btn-line btn-sm" id="logout">Забыть токен</button>' : ''}</div>
  </section>
  <section class="adm-card">
    <h2>Наценка по категориям</h2>
    <p class="meta">Множитель к цене всех моделей категории. 1,00 — без изменений, 1,10 — дороже на 10%.</p>
    <div class="adm-grid">${Object.entries(CATN).map(([k, n]) => `<label>${n}<input data-cat="${k}" inputmode="decimal" value="${draft.cat[k]}" /></label>`).join('')}
      <label>Округлять до, ₸<input data-round="roundTo" inputmode="numeric" value="${draft.roundTo}" /></label>
      <label>Окончание цены<input data-round="endWith" inputmode="numeric" value="${draft.endWith}" /><small>900 → 49 900</small></label></div>
    <div class="adm-btns"><span>Все материалы сразу:</span>${[-10, -5, 5, 10].map((x) => `<button class="chip" data-all="${x}">${x > 0 ? '+' : ''}${x}%</button>`).join('')}</div>
  </section>
  ${UNITS.map(([cap, rows]) => `<section class="adm-card"><h2>${cap}</h2><div class="adm-grid">${rows.map(([k, n, u]) => `<label>${n} <small>${u}</small><input data-u="${k}" inputmode="decimal" value="${draft.units[k]}" class="${draft.units[k] !== orig.units[k] ? 'chg' : ''}" /></label>`).join('')}</div></section>`).join('')}
  <section class="adm-card"><h2>Как изменятся цены</h2><p class="meta">Жаккард, длина 200 см, высота модели по умолчанию.</p><div class="adm-scroll">${table()}</div></section>
  <footer class="adm-foot">${changed ? '<span class="adm-chg">Есть несохранённые изменения</span>' : '<span>Изменений нет</span>'}
    <button class="btn btn-line btn-sm" id="reset" ${changed ? '' : 'disabled'}>Отменить</button>
    <button class="btn btn-line btn-sm" id="dl">Скачать файл</button>
    <button class="btn btn-bordo" id="save" ${changed ? '' : 'disabled'}>Сохранить на сайте</button></footer>`;
}

const num = (v) => { const n = Number(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
document.addEventListener('change', (e) => {
  const t = e.target, d = t.dataset;
  if (['tok', 'repo', 'branch', 'path'].includes(t.id)) { conf[{ tok: 'token' }[t.id] || t.id] = t.value.trim(); saveConf(); return; }
  const n = num(t.value);
  if (n === null) { toast('Введите число'); render(); return; }
  if (d.u) draft.units[d.u] = Math.round(n);
  if (d.cat) draft.cat[d.cat] = n;
  if (d.round) draft[d.round] = Math.round(n);
  render();
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'connect') { conf.token = document.getElementById('tok').value.trim(); saveConf(); load(); }
  if (b.id === 'logout') { conf.token = ''; saveConf(); render(); }
  if (b.dataset.all) { const k = 1 + +b.dataset.all / 100; for (const u in draft.units) draft.units[u] = Math.round(draft.units[u] * k); render(); }
  if (b.id === 'reset') { draft = structuredClone(orig); render(); }
  if (b.id === 'save') save();
  if (b.id === 'dl') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 1)], { type: 'application/json' }));
    a.download = 'shop.json'; a.click();
  }
});
render();
if (conf.token) load();
