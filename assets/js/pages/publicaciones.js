import { getCollection, esc, icon, pageHead, pubItem, empty, memberNames, sortPubs, TIPOS_PUB, tipoPubLabel, setTitle, t } from '../core.js';

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default async function (app, site) {
  const cfg = site.paginas?.publicaciones || {};
  setTitle(site, cfg.titulo || t('page.pubs.title'));
  const [pubs, personas] = await Promise.all(['publicaciones', 'personas'].map(getCollection));
  const all = sortPubs(pubs);
  const members = memberNames(personas);
  const tipos = TIPOS_PUB.filter((k) => all.some((p) => p.tipo === k));
  const anios = [...new Set(all.map((p) => String(p.anio || '')).filter(Boolean))];
  const state = { q: '', tipo: 'todos', anio: 'todos' };

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.pubs.eyebrow'), title: cfg.titulo || t('page.pubs.title'), intro: cfg.intro, seed: 'publicaciones' })}
    <section class="section"><div class="wrap">
      ${
        all.length
          ? `<div class="filters">
              <label class="search">${icon('search')}<span class="sr-only">${t('pubs.searchLabel')}</span>
                <input type="search" id="q" placeholder="${esc(t('pubs.search'))}" autocomplete="off"></label>
              <div class="chips" id="tipos">
                <button type="button" class="chip" data-v="todos" aria-pressed="true">${t('pubs.all')}</button>
                ${tipos.map((k) => `<button type="button" class="chip" data-v="${k}" aria-pressed="false">${esc(tipoPubLabel(k))}</button>`).join('')}
              </div>
              <label class="select"><span class="sr-only">${t('pubs.allYears')}</span><select id="anio">
                <option value="todos">${t('pubs.allYears')}</option>${anios.map((a) => `<option>${esc(a)}</option>`).join('')}
              </select></label>
            </div>
            <p class="result-count mono" id="count"></p>
            <div id="list"></div>`
          : empty(t('empty.pubs'), 'publicaciones')
      }
    </div></section>`;
  if (!all.length) return;

  const list = app.querySelector('#list');
  const count = app.querySelector('#count');

  function render() {
    const q = norm(state.q);
    const items = all.filter(
      (p) =>
        (state.tipo === 'todos' || p.tipo === state.tipo) &&
        (state.anio === 'todos' || String(p.anio) === state.anio) &&
        (!q || norm([p.titulo, p.medio, ...(p.autores || []), p.doi].join(' ')).includes(q))
    );
    count.textContent = t('count.pubs', items.length);
    if (!items.length) {
      list.innerHTML = empty(t('empty.filterPubs'));
      return;
    }
    const byYear = new Map();
    items.forEach((p) => {
      const y = String(p.anio || t('pubs.noDate'));
      byYear.has(y) || byYear.set(y, []);
      byYear.get(y).push(p);
    });
    list.innerHTML = [...byYear]
      .map(
        ([y, ps]) => `<section class="year-block">
          <h2 class="year-label mono">${esc(y)}</h2>
          <div class="pub-list">${ps.map((p) => pubItem(p, members)).join('')}</div>
        </section>`
      )
      .join('');
  }

  app.querySelector('#q').addEventListener('input', (e) => {
    state.q = e.target.value;
    render();
  });
  app.querySelector('#anio').addEventListener('change', (e) => {
    state.anio = e.target.value;
    render();
  });
  app.querySelector('#tipos').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.tipo = b.dataset.v;
    b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  render();
}
