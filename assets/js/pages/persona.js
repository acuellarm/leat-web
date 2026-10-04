import {
  getCollection, param, esc, md, icon, link, avatar, notFound, projectCard, pubItem, memberNames, sortProjects, sortPubs,
  CATEGORIAS, setTitle,
} from '../core.js';

const PERFILES = [
  ['orcid', 'ORCID', (v) => (v.startsWith('http') ? v : `https://orcid.org/${v}`)],
  ['scholar', 'Google Scholar'],
  ['researchgate', 'ResearchGate'],
  ['scopus', 'Scopus'],
  ['linkedin', 'LinkedIn'],
  ['github', 'GitHub'],
  ['web', 'Web personal'],
];

export default async function (app, site) {
  const id = param('id');
  const [personas, proyectos, pubs, lineas] = await Promise.all(['personas', 'proyectos', 'publicaciones', 'lineas'].map(getCollection));
  const p = personas.find((x) => x.id === id);
  if (!p) {
    setTitle(site, 'Persona no encontrada');
    app.innerHTML = notFound('a esta persona', 'equipo.html');
    return;
  }
  setTitle(site, p.nombre);

  const cat = Object.fromEntries(CATEGORIAS)[p.categoria];
  const projs = sortProjects(proyectos.filter((x) => x.ip?.includes(p.id) || x.miembros?.includes(p.id)));
  const myPubs = sortPubs(pubs.filter((x) => x.personas?.includes(p.id) || (p.nombreCita && x.autores?.includes(p.nombreCita))));
  const ls = lineas.filter((l) => p.lineas?.includes(l.id));
  const perfiles = PERFILES.filter(([k]) => p[k]).map(
    ([k, label, fn]) => `<a class="pill" href="${esc(fn ? fn(p[k]) : p[k])}" target="_blank" rel="noopener">${label} ${icon('external')}</a>`
  );

  app.innerHTML = `
  <section class="profile-head">
    <div class="wrap profile-grid">
      ${avatar(p, 'xl')}
      <div>
        <a class="back-link" href="equipo.html">${icon('arrow-left')} Equipo</a>
        ${cat ? `<p class="eyebrow">${esc(cat)}</p>` : ''}
        <h1>${esc(p.nombre)}</h1>
        ${p.cargo ? `<p class="lead">${esc(p.cargo)}</p>` : ''}
        <ul class="contact-inline">
          ${p.email ? `<li>${icon('mail')}<a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>` : ''}
          ${p.telefono ? `<li>${icon('phone')}<span>${esc(p.telefono)}</span></li>` : ''}
          ${p.despacho ? `<li>${icon('pin')}<span>${esc(p.despacho)}</span></li>` : ''}
        </ul>
        ${perfiles.length ? `<div class="pill-row">${perfiles.join('')}</div>` : ''}
      </div>
    </div>
  </section>

  <section class="section"><div class="wrap detail-grid">
    <div class="detail-main">
      ${p.bio ? `<h2 class="h-sub first">Biografía</h2><div class="prose">${md(p.bio)}</div>` : ''}
      ${p.intereses?.length ? `<h2 class="h-sub">Intereses</h2><div class="chips static">${p.intereses.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}</div>` : ''}
      ${projs.length ? `<h2 class="h-sub">Proyectos</h2><div class="grid cards-2">${projs.map(projectCard).join('')}</div>` : ''}
      ${myPubs.length ? `<h2 class="h-sub">Publicaciones</h2><div class="pub-list">${myPubs.map((x) => pubItem(x, memberNames(personas))).join('')}</div>` : ''}
    </div>
    <aside class="detail-aside">
      ${
        ls.length
          ? `<dl class="facts"><div><dt>Líneas de investigación</dt><dd>${ls.map((l) => `<a href="${link.linea(l.id)}">${esc(l.titulo)}</a>`).join('<br>')}</dd></div></dl>`
          : ''
      }
    </aside>
  </div></section>`;
}
