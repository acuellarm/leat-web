import { getCollection, esc, md, icon, link, pageHead, empty, avatar, sortByOrder, sortPeople, sortProjects, estadoLabel, estadoProyecto, img, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.investigacion || {};
  setTitle(site, cfg.titulo || t('page.research.title'));
  const [lineas, proyectos, personas] = await Promise.all(['lineas', 'proyectos', 'personas'].map(getCollection));

  const sections = sortByOrder(lineas).map((l, i) => {
    const projs = sortProjects(proyectos.filter((p) => p.lineas?.includes(l.id)));
    const people = sortPeople(personas.filter((p) => p.lineas?.includes(l.id) && p.categoria !== 'alumni'));
    return `<article class="line-detail reveal" id="${esc(l.id)}">
      <div class="line-aside">
        <span class="line-num mono">${String(i + 1).padStart(2, '0')}</span>
        <span class="line-icon lg">${icon(l.icono)}</span>
      </div>
      <div class="line-body">
        <h2>${esc(l.titulo)}</h2>
        ${l.resumen ? `<p class="lead">${esc(l.resumen)}</p>` : ''}
        ${l.imagen ? `<figure class="line-figure">${img(l.imagen, l.titulo)}</figure>` : ''}
        <div class="prose">${md(l.descripcion)}</div>
        ${l.palabrasClave?.length ? `<div class="chips static">${l.palabrasClave.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}</div>` : ''}
        ${
          projs.length
            ? `<h4 class="mini-title">${t('research.projects')}</h4><ul class="link-list">${projs
                .map(
                  (p) => `<li><a href="${link.proyecto(p.id)}"><span>${esc(p.acronimo ? `${p.acronimo} · ` : '')}${esc(p.titulo)}</span><span class="badge status-${estadoProyecto(p)}">${esc(estadoLabel(estadoProyecto(p)))}</span></a></li>`
                )
                .join('')}</ul>`
            : ''
        }
        ${
          people.length
            ? `<h4 class="mini-title">${t('research.people')}</h4><div class="avatar-row">${people
                .map((p) => `<a href="${link.persona(p.id)}" title="${esc(p.nombre)}">${avatar(p, 'sm')}<span>${esc(p.nombre)}</span></a>`)
                .join('')}</div>`
            : ''
        }
      </div>
    </article>`;
  });

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.research.eyebrow'), title: cfg.titulo || t('page.research.title'), intro: cfg.intro, seed: 'investigacion' })}
    <section class="section"><div class="wrap">
      ${sections.length ? `<div class="line-list">${sections.join('')}</div>` : empty(t('empty.lines'), 'lineas')}
    </div></section>`;
}
