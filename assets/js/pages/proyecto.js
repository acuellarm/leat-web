import {
  getCollection, param, esc, md, icon, link, img, cover, asset, notFound, personCard, pubItem, memberNames,
  estadoProyecto, estadoLabel, fmtDate, sortPeople, sortPubs, setTitle, t,
} from '../core.js';

export default async function (app, site) {
  const id = param('id');
  const [proyectos, personas, pubs, lineas] = await Promise.all(['proyectos', 'personas', 'publicaciones', 'lineas'].map(getCollection));
  const p = proyectos.find((x) => x.id === id);
  if (!p) {
    setTitle(site, t('nf.project'));
    app.innerHTML = notFound(t('nf.project'), 'projects.html');
    return;
  }
  setTitle(site, p.acronimo || p.titulo);

  const byId = Object.fromEntries(personas.map((x) => [x.id, x]));
  const ips = (p.ip || []).map((i) => byId[i]).filter(Boolean);
  const team = sortPeople((p.miembros || []).map((i) => byId[i]).filter(Boolean));
  // Equipo de trabajo (p. ej. predoctorales): bloque aparte. Si existe, el de arriba pasa a llamarse «Equipo de investigación».
  const workTeam = sortPeople((p.equipoTrabajo || []).map((i) => byId[i]).filter(Boolean));
  const related = sortPubs(pubs.filter((x) => x.proyectos?.includes(p.id)));
  const ls = lineas.filter((l) => p.lineas?.includes(l.id));
  const st = estadoProyecto(p);

  const facts = [
    [t('fact.status'), `<span class="badge status-${st}">${esc(estadoLabel(st))}</span>`],
    [t('fact.period'), [fmtDate(p.inicio, 'short'), fmtDate(p.fin, 'short')].filter(Boolean).map(esc).join(' – ')],
    [t('fact.funding'), esc(p.financiador)],
    [t('fact.programme'), esc(p.programa)],
    [t('fact.reference'), p.referencia && `<span class="mono">${esc(p.referencia)}</span>`],
    [t('fact.budget'), esc(p.presupuesto)],
    [t('fact.pi'), ips.length ? ips.map((x) => `<a href="${link.persona(x.id)}">${esc(x.nombre)}</a>`).join('<br>') : esc((p.ipExterno || []).join(', '))],
    [t('fact.lines'), ls.map((l) => `<a href="${link.linea(l.id)}">${esc(l.titulo)}</a>`).join('<br>')],
    [t('fact.web'), p.web && `<a href="${esc(p.web)}" target="_blank" rel="noopener">${esc(p.web.replace(/^https?:\/\//, ''))} ${icon('external')}</a>`],
  ].filter(([, v]) => v);

  app.innerHTML = `
  <section class="detail-hero">
    <div class="detail-hero-art">${p.imagen ? img(p.imagen, p.titulo) : cover(p.id, { lines: 26 })}</div>
    <div class="wrap">
      <a class="back-link" href="projects.html">${icon('arrow-left')} ${t('project.back')}</a>
      ${p.acronimo ? `<p class="eyebrow light">${esc(p.acronimo)}</p>` : ''}
      <h1>${esc(p.titulo)}</h1>
      ${p.resumen ? `<p class="hero-lead">${esc(p.resumen)}</p>` : ''}
    </div>
  </section>

  <section class="section"><div class="wrap detail-grid">
    <div class="detail-main">
      <div class="prose">${md(p.descripcion) || `<p class="muted">${t('project.noDesc')}</p>`}</div>
      ${
        p.objetivos?.length
          ? `<h2 class="h-sub">${t('project.goals')}</h2><ol class="goal-list">${p.objetivos.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>`
          : ''
      }
      ${
        p.galeria?.length
          ? `<h2 class="h-sub">${t('project.gallery')}</h2><div class="gallery">${p.galeria
              .map((g) => {
                const src = typeof g === 'string' ? g : g.src;
                const cap = typeof g === 'string' ? '' : g.pie || '';
                return `<figure><a href="${esc(asset(src))}" target="_blank" rel="noopener">${img(src, cap)}</a>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
              })
              .join('')}</div>`
          : ''
      }
      ${team.length ? `<h2 class="h-sub">${t(workTeam.length ? 'project.researchTeam' : 'project.team')}</h2><div class="grid people-grid">${team.map(personCard).join('')}</div>` : ''}
      ${workTeam.length ? `<h2 class="h-sub">${t('project.workTeam')}</h2><div class="grid people-grid">${workTeam.map(personCard).join('')}</div>` : ''}
      ${
        p.socios?.length
          ? `<h2 class="h-sub">${t('project.partners')}</h2><ul class="partner-list">${p.socios
              .map((s) => {
                const o = typeof s === 'string' ? { nombre: s } : s;
                const logo = o.logo ? img(o.logo, o.nombre) : '';
                const inner = `${logo}<span>${esc(o.nombre)}</span>`;
                return `<li>${o.web ? `<a href="${esc(o.web)}" target="_blank" rel="noopener">${inner}</a>` : inner}</li>`;
              })
              .join('')}</ul>`
          : ''
      }
      ${related.length ? `<h2 class="h-sub">${t('project.pubs')}</h2><div class="pub-list">${related.map((x) => pubItem(x, memberNames(personas))).join('')}</div>` : ''}
    </div>
    <aside class="detail-aside">
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${p.logoFinanciador ? `<div class="funder-logo">${img(p.logoFinanciador, p.financiador)}</div>` : ''}
      ${p.agradecimiento ? `<p class="small muted">${esc(p.agradecimiento)}</p>` : ''}
    </aside>
  </div></section>`;
}
