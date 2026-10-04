import { getCollection, esc, link, pageHead, personCard, empty, sortPeople, CATEGORIAS, setTitle } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.equipo || {};
  setTitle(site, cfg.titulo || 'Equipo');
  const personas = sortPeople(await getCollection('personas'));

  const groups = CATEGORIAS.map(([key, label]) => [key, label, personas.filter((p) => p.categoria === key)]).filter(([, , l]) => l.length);
  const known = new Set(CATEGORIAS.map(([k]) => k));
  const others = personas.filter((p) => !known.has(p.categoria));
  if (others.length) groups.push(['otros', 'Otros', others]);

  const block = ([key, label, list]) =>
    key === 'alumni'
      ? `<section class="team-group reveal" id="${key}">
          <h2 class="team-title"><span>${esc(label)}</span><span class="mono count">${list.length}</span></h2>
          <ul class="alumni-list">${list
            .map((p) => `<li><a href="${link.persona(p.id)}">${esc(p.nombre)}</a><span class="muted">${esc(p.cargo || '')}</span></li>`)
            .join('')}</ul>
        </section>`
      : `<section class="team-group" id="${key}">
          <h2 class="team-title reveal"><span>${esc(label)}</span><span class="mono count">${list.length}</span></h2>
          <div class="grid people-grid">${list.map(personCard).join('')}</div>
        </section>`;

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Personas', title: cfg.titulo || 'Equipo', intro: cfg.intro, seed: 'equipo' })}
    <section class="section"><div class="wrap">
      ${
        groups.length > 1
          ? `<nav class="jump-nav" aria-label="Categorías">${groups.map(([k, l]) => `<a href="#${k}">${esc(l)}</a>`).join('')}</nav>`
          : ''
      }
      ${groups.length ? groups.map(block).join('') : empty('Todavía no hay personas.', 'personas')}
    </div></section>`;
}
