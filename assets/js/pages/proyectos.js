import { getCollection, esc, pageHead, projectCard, empty, sortProjects, sortByOrder, estadoProyecto, ESTADOS, estadoLabel, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.proyectos || {};
  setTitle(site, cfg.titulo || t('page.projects.eyebrow'));
  const [proyectos, lineas] = await Promise.all(['proyectos', 'lineas'].map(getCollection));
  const all = sortProjects(proyectos);
  const state = { estado: 'todos', linea: 'todas' };

  const estados = ['todos', ...ESTADOS.filter((k) => all.some((p) => estadoProyecto(p) === k))];
  const lineasUsadas = sortByOrder(lineas).filter((l) => all.some((p) => p.lineas?.includes(l.id)));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.projects.eyebrow'), title: cfg.titulo || t('page.projects.title'), intro: cfg.intro, seed: 'proyectos' })}
    <section class="section"><div class="wrap">
      ${
        all.length
          ? `<div class="filters">
              <div class="chips" data-filter="estado">${estados
                .map((e) => `<button type="button" class="chip" data-v="${e}" aria-pressed="${e === 'todos'}">${e === 'todos' ? t('filter.all') : esc(estadoLabel(e))}</button>`)
                .join('')}</div>
              ${
                lineasUsadas.length
                  ? `<label class="select"><span class="sr-only">${t('filter.line')}</span><select data-filter="linea">
                      <option value="todas">${t('filter.allLines')}</option>
                      ${lineasUsadas.map((l) => `<option value="${esc(l.id)}">${esc(l.titulo)}</option>`).join('')}
                    </select></label>`
                  : ''
              }
            </div>
            <p class="result-count mono" id="count"></p>
            <div class="grid cards-3" id="list"></div>`
          : empty(t('empty.projects'), 'proyectos')
      }
    </div></section>`;

  if (!all.length) return;
  const list = app.querySelector('#list');
  const count = app.querySelector('#count');

  function render() {
    const items = all.filter(
      (p) => (state.estado === 'todos' || estadoProyecto(p) === state.estado) && (state.linea === 'todas' || p.lineas?.includes(state.linea))
    );
    count.textContent = t('count.projects', items.length);
    list.innerHTML = items.length ? items.map(projectCard).join('') : empty(t('empty.filterProjects'));
  }

  app.querySelector('[data-filter="estado"]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.estado = b.dataset.v;
    b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  app.querySelector('select[data-filter="linea"]')?.addEventListener('change', (e) => {
    state.linea = e.target.value;
    render();
  });
  render();
}
