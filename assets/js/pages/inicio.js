import {
  getCollection, esc, md, icon, link, sectionHead, projectCard, newsCard, pubItem, empty,
  sortProjects, sortPubs, sortNews, sortByOrder, estadoProyecto, memberNames, setTitle,
} from '../core.js';
import { startFlow } from '../flow.js';

export default async function (app, site) {
  setTitle(site);
  const [lineas, proyectos, personas, pubs, noticias] = await Promise.all(
    ['lineas', 'proyectos', 'personas', 'publicaciones', 'noticias'].map(getCollection)
  );
  const destacados = proyectos.filter((p) => p.destacado);
  const featured = sortProjects(destacados.length ? destacados : proyectos).slice(0, 3);
  const members = personas.filter((p) => p.categoria !== 'alumni');
  const stats = [
    [members.length, 'Miembros'],
    [proyectos.filter((p) => estadoProyecto(p) === 'activo').length, 'Proyectos en curso'],
    [pubs.length, 'Publicaciones'],
    [lineas.length, 'Líneas de investigación'],
  ];

  app.innerHTML = `
  <section class="hero">
    <canvas class="hero-canvas" aria-hidden="true"></canvas>
    <div class="hero-shade" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <p class="eyebrow light"><span class="pulse"></span>Grupo de investigación · ${esc(site.universidad)}</p>
      <h1 class="hero-title">${esc(site.nombreCorto)}</h1>
      <p class="hero-sub">${esc(site.nombreCompleto)}</p>
      <p class="hero-lead">${esc(site.lema)}</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="investigacion.html">Nuestra investigación ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="unete.html">Únete al grupo</a>
      </div>
    </div>
    <div class="hero-hud mono" aria-hidden="true"><span id="hud-a">α 6.0°</span><span id="hud-cl">C<sub>L</sub> —</span><span class="hide-sm">Flujo potencial · perfil de Joukowski</span></div>
    <div class="wrap hero-stats">
      ${stats.map(([n, l]) => `<div class="stat"><strong>${n}</strong><span>${l}</span></div>`).join('')}
    </div>
  </section>

  <section class="section">
    <div class="wrap about-grid">
      <p class="eyebrow reveal"><span class="num">00</span>Sobre el grupo</p>
      <div class="lead-xl reveal">${md(site.descripcion)}</div>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap">
      ${sectionHead('01', 'Investigación', 'Líneas de investigación', { href: 'investigacion.html', text: 'Ver todas' })}
      ${
        lineas.length
          ? `<div class="grid lines-grid">${sortByOrder(lineas)
              .map(
                (l, i) => `<a class="line-card reveal" href="${link.linea(l.id)}" style="--d:${i * 60}ms">
                  <span class="line-num mono">${String(i + 1).padStart(2, '0')}</span>
                  <span class="line-icon">${icon(l.icono)}</span>
                  <h3>${esc(l.titulo)}</h3>
                  <p class="muted">${esc(l.resumen || '')}</p>
                  <span class="line-go">${icon('arrow')}</span>
                </a>`
              )
              .join('')}</div>`
          : empty('Todavía no hay líneas de investigación.', 'lineas')
      }
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${sectionHead('02', 'Proyectos', 'Proyectos destacados', { href: 'proyectos.html', text: 'Todos los proyectos' })}
      ${featured.length ? `<div class="grid cards-3">${featured.map(projectCard).join('')}</div>` : empty('Todavía no hay proyectos.', 'proyectos')}
    </div>
  </section>

  <section class="section alt">
    <div class="wrap split">
      <div>
        ${sectionHead('03', 'Actualidad', 'Noticias', { href: 'noticias.html', text: 'Todas' })}
        ${
          noticias.length
            ? `<div class="grid news-stack">${sortNews(noticias).slice(0, 2).map(newsCard).join('')}</div>`
            : empty('Todavía no hay noticias.', 'noticias')
        }
      </div>
      <div>
        ${sectionHead('04', 'Producción científica', 'Publicaciones recientes', { href: 'publicaciones.html', text: 'Todas' })}
        ${
          pubs.length
            ? `<div class="pub-list compact">${sortPubs(pubs).slice(0, 4).map((p) => pubItem(p, memberNames(personas))).join('')}</div>`
            : empty('Todavía no hay publicaciones.', 'publicaciones')
        }
      </div>
    </div>
  </section>

  <section class="cta-band">
    <div class="wrap cta-inner reveal">
      <div>
        <p class="eyebrow light">Únete</p>
        <h2>${esc(site.paginas?.unete?.llamada || '¿Quieres investigar con nosotros?')}</h2>
      </div>
      <a class="btn btn-primary" href="unete.html">Ver oportunidades ${icon('arrow')}</a>
    </div>
  </section>`;

  const hudA = document.getElementById('hud-a');
  const hudCl = document.getElementById('hud-cl');
  startFlow(app.querySelector('.hero-canvas'), {
    onAlpha: (a, cl) => {
      hudA.textContent = `α ${((a * 180) / Math.PI).toFixed(1)}°`;
      hudCl.innerHTML = `C<sub>L</sub> ${cl.toFixed(2)}`;
    },
  });
}
