import {
  getCollection, param, esc, md, icon, link, avatar, notFound, projectCard, pubItem, memberNames, sortProjects, sortPubs,
  catLabel, CATEGORIAS, setTitle, t,
} from '../core.js';

// Perfiles externos que se muestran como "pastillas" bajo el nombre.
const PERFILES = [
  ['scholar', () => 'Google Scholar'],
  ['orcid', () => 'ORCID', (v) => (v.startsWith('http') ? v : `https://orcid.org/${v}`)],
  ['webofscience', () => 'Web of Science'],
  ['scopus', () => 'Scopus'],
  ['researchgate', () => 'ResearchGate'],
  ['linkedin', () => 'LinkedIn'],
  ['github', () => 'GitHub'],
  ['institucional', () => t('profile.institutional')],
];

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const ext = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;
const bareUrl = (u) => u.replace(/^https?:\/\//, '').replace(/[?#].*$/, '').replace(/\/$/, '');

export default async function (app, site) {
  const id = param('id');
  const [personas, proyectos, pubs, lineas] = await Promise.all(['personas', 'proyectos', 'publicaciones', 'lineas'].map(getCollection));
  const p = personas.find((x) => x.id === id);
  if (!p) {
    setTitle(site, t('nf.person'));
    app.innerHTML = notFound(t('nf.person'), 'team.html');
    return;
  }
  setTitle(site, p.nombre);

  const cat = CATEGORIAS.includes(p.categoria) ? catLabel(p.categoria) : '';
  const members = memberNames(personas);
  const ls = lineas.filter((l) => p.lineas?.includes(l.id));

  // Proyectos del grupo en los que participa + otros proyectos indicados en su JSON
  // (sin duplicar: se compara referencia, acrónimo y título)
  const projs = sortProjects(proyectos.filter((x) => x.ip?.includes(p.id) || x.miembros?.includes(p.id) || x.equipoTrabajo?.includes(p.id)));
  const projKeys = new Set(projs.flatMap((x) => [norm(x.referencia), norm(x.acronimo), norm(x.titulo)]).filter(Boolean));
  const otrosProyectos = (p.proyectosExternos || []).filter(
    (x) => x.titulo && ![x.referencia, x.acronimo, x.titulo].some((v) => v && projKeys.has(norm(v)))
  );

  // Publicaciones destacadas: solo las indicadas en su JSON, ya sea el id de una publicación
  // del grupo o la ficha completa de una externa (si coincide en DOI o título con una del grupo,
  // se usa la del grupo). Si no indica ninguna, se muestran las del grupo en las que aparece (máx. 5).
  const key = (x) => [norm(x.doi), norm(x.titulo)].filter(Boolean);
  const groupByKey = new Map(pubs.flatMap((x) => key(x).map((k) => [k, x])));
  const chosen = new Map();
  (p.publicacionesSeleccionadas || []).forEach((x, i) => {
    const q = typeof x === 'string'
      ? pubs.find((y) => y.id === x)
      : x?.titulo && (key(x).map((k) => groupByKey.get(k)).find(Boolean) || { ...x, id: `${p.id}--sel-${i}` });
    if (q) chosen.set(q.id, q);
  });
  const ownPubs = sortPubs(pubs.filter((x) => x.personas?.includes(p.id) || (p.nombreCita && x.autores?.includes(p.nombreCita))));
  const allPubs = chosen.size ? sortPubs([...chosen.values()]) : ownPubs.slice(0, 5);
  const featured = chosen.size > 0 || ownPubs.length > allPubs.length;

  const trayectoria = (p.trayectoria || [])
    .map((s) => ({ ...s, items: (s.items || []).filter((it) => it.titulo) }))
    .filter((s) => s.items.length);
  const metricas = (p.metricas || []).filter((m) => m.nombre && m.valor !== '' && m.valor != null);
  const intereses = (p.intereses || []).filter(Boolean);

  const perfiles = PERFILES.filter(([k]) => p[k]).map(
    ([k, label, fn]) => `<a class="pill" ${ext(fn ? fn(p[k]) : p[k])}>${esc(label())} ${icon('external')}</a>`
  );
  const masPubs = p.web || p.scholar;

  // Dirección de tesis: ids de personas (enlazan a su ficha) o nombres de fuera del grupo
  const supervisores = (p.directoresTesis || []).filter(Boolean).map((x) => {
    const q = personas.find((y) => y.id === x);
    return q ? `<a href="${link.persona(q.id)}">${esc(q.nombre)}</a>` : esc(x);
  });

  app.innerHTML = `
  <section class="profile-head">
    <div class="wrap profile-grid">
      ${avatar(p, 'xl')}
      <div>
        <a class="back-link" href="team.html">${icon('arrow-left')} ${t('person.back')}</a>
        ${cat ? `<p class="eyebrow">${esc(cat)}</p>` : ''}
        <h1>${esc(p.nombre)}</h1>
        ${p.cargo ? `<p class="lead">${esc(p.cargo)}</p>` : ''}
        ${supervisores.length ? `<p class="supervisors">${t('person.supervisor', supervisores.length)}: ${supervisores.join(', ')}</p>` : ''}
        ${p.resumen ? `<div class="profile-summary">${md(p.resumen)}</div>` : ''}
        <ul class="contact-inline">
          ${p.email ? `<li>${icon('mail')}<a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>` : ''}
          ${p.telefono ? `<li>${icon('phone')}<span>${esc(p.telefono)}</span></li>` : ''}
          ${p.despacho ? `<li>${icon('pin')}<span>${esc(p.despacho)}</span></li>` : ''}
        </ul>
        ${perfiles.length ? `<div class="pill-row">${perfiles.join('')}</div>` : ''}
        ${p.web ? `<a class="btn btn-primary profile-web" ${ext(p.web)}>${t('person.visitWeb')} ${icon('external')}</a>` : ''}
      </div>
    </div>
  </section>

  <section class="section"><div class="wrap detail-grid">
    <div class="detail-main">
      ${p.bio ? `<h2 class="h-sub first">${t('person.bio')}</h2><div class="prose">${md(p.bio)}</div>` : ''}

      ${
        allPubs.length
          ? `<h2 class="h-sub">${featured ? t('person.featuredPubs') : t('person.pubs')}</h2>
             <div class="pub-list">${allPubs.map((x) => pubItem(x, members)).join('')}</div>
             ${masPubs ? `<p class="more-link"><a class="link-arrow" ${ext(masPubs)}>${t('person.allPubs')} ${icon('arrow')}</a></p>` : ''}`
          : ''
      }

      ${projs.length ? `<h2 class="h-sub">${t('person.groupProjects')}</h2><div class="grid cards-2">${projs.map(projectCard).join('')}</div>` : ''}
      ${
        otrosProyectos.length
          ? `<h2 class="h-sub">${projs.length ? t('person.otherProjects') : t('person.projects')}</h2>
             <ul class="ext-projects">${otrosProyectos
               .map(
                 (x) => `<li>
                   <p class="meta">${esc([x.financiador, x.periodo].filter(Boolean).join(' · '))}</p>
                   <h3>${x.web ? `<a ${ext(x.web)}>${esc(x.titulo)} ${icon('external')}</a>` : esc(x.titulo)}</h3>
                   ${x.descripcion ? `<p class="desc">${esc(x.descripcion)}</p>` : ''}
                   ${x.referencia ? `<p class="ref mono">${esc(x.referencia)}</p>` : ''}
                 </li>`
               )
               .join('')}</ul>`
          : ''
      }

      ${
        trayectoria.length
          ? `<h2 class="h-sub">${t('person.background')}</h2>
             <div class="cv-grid">${trayectoria
               .map(
                 (s) => `<div>
                   <h3 class="mini-title">${esc(s.seccion || '')}</h3>
                   <ol class="timeline">${s.items
                     .map(
                       (it) => `<li>
                         ${it.periodo ? `<p class="when">${esc(it.periodo)}</p>` : ''}
                         <h4>${esc(it.titulo)}</h4>
                         ${it.lugar ? `<p>${esc(it.lugar)}</p>` : ''}
                         ${it.detalle ? `<p class="muted">${esc(it.detalle)}</p>` : ''}
                       </li>`
                     )
                     .join('')}</ol>
                 </div>`
               )
               .join('')}</div>`
          : ''
      }
    </div>

    <aside class="detail-aside">
      ${
        metricas.length
          ? `<div class="aside-card">
              <h3 class="mini-title">${t('person.metrics')}</h3>
              <dl class="metrics">${metricas.map((m) => `<div><dd>${esc(m.valor)}</dd><dt>${esc(m.nombre)}</dt></div>`).join('')}</dl>
              ${p.metricasNota ? `<p class="small muted">${esc(p.metricasNota)}</p>` : ''}
            </div>`
          : ''
      }
      ${
        intereses.length
          ? `<div class="aside-card">
              <h3 class="mini-title">${t('person.interests')}</h3>
              <div class="chips">${intereses.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}</div>
            </div>`
          : ''
      }
      ${
        ls.length
          ? `<div class="aside-card">
              <h3 class="mini-title">${t('person.lines')}</h3>
              <ul class="aside-links">${ls.map((l) => `<li><a href="${link.linea(l.id)}">${esc(l.titulo)}</a></li>`).join('')}</ul>
            </div>`
          : ''
      }
      ${
        p.web
          ? `<a class="aside-card aside-web" ${ext(p.web)}>
              <span class="mini-title">${t('person.web')}</span>
              <span>${t('person.webText')}</span>
              <span class="link-arrow">${esc(bareUrl(p.web))} ${icon('external')}</span>
            </a>`
          : ''
      }
    </aside>
  </div></section>`;
}
