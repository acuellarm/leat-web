import { getCollection, esc, md, link, avatar, pageHead, personCard, empty, sortPeople, CATEGORIAS, catLabel, setTitle, t } from '../core.js';

// Tarjeta destacada para la dirección del grupo: foto más grande y resumen
const leadCard = (p) => `<a class="person-card lead-card reveal" href="${link.persona(p.id)}">
    ${avatar(p, 'lg')}
    <div>
      <h3>${esc(p.nombre)}</h3>
      <p class="muted">${esc(p.cargo || '')}</p>
      ${p.resumen ? `<div class="lead-summary">${md(p.resumen)}</div>` : ''}
    </div>
  </a>`;

export default async function (app, site) {
  const cfg = site.paginas?.equipo || {};
  setTitle(site, cfg.titulo || t('page.team.title'));
  const personas = sortPeople(await getCollection('personas'));

  const groups = CATEGORIAS.map((key) => [key, catLabel(key), personas.filter((p) => p.categoria === key)]).filter(([, , l]) => l.length);
  const known = new Set(CATEGORIAS);
  const others = personas.filter((p) => !known.has(p.categoria));
  if (others.length) groups.push(['otros', t('cat.otros'), others]);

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
          ${
            key === 'direccion'
              ? `<div class="grid lead-grid">${list.map(leadCard).join('')}</div>`
              : `<div class="grid people-grid">${list.map(personCard).join('')}</div>`
          }
        </section>`;

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.team.eyebrow'), title: cfg.titulo || t('page.team.title'), intro: cfg.intro, seed: 'equipo' })}
    <section class="section"><div class="wrap">
      ${
        groups.length > 1
          ? `<nav class="jump-nav" aria-label="${t('team.categories')}">${groups.map(([k, l]) => `<a href="#${k}">${esc(l)}</a>`).join('')}</nav>`
          : ''
      }
      ${groups.length ? groups.map(block).join('') : empty(t('empty.people'), 'personas')}
    </div></section>`;
}
