import { getCollection, esc, icon, pageHead, pubItem, empty, memberNames, sortPubs, TIPOS_PUB, setTitle } from '../core.js';

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default async function (app, site) {
  const cfg = site.paginas?.publicaciones || {};
  setTitle(site, cfg.titulo || 'Publicaciones');
  const [pubs, personas] = await Promise.all(['publicaciones', 'personas'].map(getCollection));
  const all = sortPubs(pubs);
  const members = memberNames(personas);
  const tipos = Object.keys(TIPOS_PUB).filter((t) => all.some((p) => p.tipo === t));
  const anios = [...new Set(all.map((p) => String(p.anio || '')).filter(Boolean))];
  const state = { q: '', tipo: 'todos', anio: 'todos' };

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Producción científica', title: cfg.titulo || 'Publicaciones', intro: cfg.intro, seed: 'publicaciones' })}
    <section class="section"><div class="wrap">
      ${
        all.length
          ? `<div class="filters">
              <label class="search">${icon('search')}<span class="sr-only">Buscar</span>
                <input type="search" id="q" placeholder="Buscar por título, autor, revista…" autocomplete="off"></label>
              <div class="chips" id="tipos">
                <button type="button" class="chip" data-v="todos" aria-pressed="true">Todas</button>
                ${tipos.map((t) => `<button type="button" class="chip" data-v="${t}" aria-pressed="false">${TIPOS_PUB[t]}</button>`).join('')}
              </div>
              <label class="select"><span class="sr-only">Año</span><select id="anio">
                <option value="todos">Todos los años</option>${anios.map((a) => `<option>${esc(a)}</option>`).join('')}
              </select></label>
            </div>
            <p class="result-count mono" id="count"></p>
            <div id="list"></div>`
          : empty('Todavía no hay publicaciones.', 'publicaciones')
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
    count.textContent = `${items.length} ${items.length === 1 ? 'publicación' : 'publicaciones'}`;
    if (!items.length) {
      list.innerHTML = empty('Ninguna publicación coincide con la búsqueda.');
      return;
    }
    const byYear = new Map();
    items.forEach((p) => {
      const y = String(p.anio || 'Sin fecha');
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
