import {
  getCollection, esc, md, icon, link, sectionHead, projectCard, newsCard, pubItem, empty,
  sortProjects, sortPubs, sortNews, sortByOrder, memberNames, setTitle, t,
} from '../core.js';
import { carouselSlides, carouselControls, startCarousel } from '../carousel.js';

export default async function (app, site) {
  setTitle(site);
  const [lineas, proyectos, personas, pubs, noticias, carrusel] = await Promise.all(
    ['lineas', 'proyectos', 'personas', 'publicaciones', 'noticias', 'carrusel'].map(getCollection)
  );
  const slides = sortByOrder(carrusel);
  const destacados = proyectos.filter((p) => p.destacado);
  const featured = sortProjects(destacados.length ? destacados : proyectos).slice(0, 3);

  app.innerHTML = `
  <section class="hero${slides.length ? ' has-carousel' : ''}">
    <div class="wrap hero-grid">
      <div class="hero-inner">
        <p class="eyebrow light"><span class="pulse"></span>${esc(t('home.eyebrow', site.universidad))}</p>
        <h1 class="hero-title">${esc(site.nombreCorto)}</h1>
        <p class="hero-sub">${esc(site.nombreCompleto)}</p>
        <p class="hero-lead">${esc(site.lema)}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="research.html">${t('home.ctaResearch')} ${icon('arrow')}</a>
          <a class="btn btn-ghost" href="join.html">${t('home.ctaJoin')}</a>
        </div>
      </div>
      ${slides.length ? `<div class="hero-media">${carouselSlides(slides)}${carouselControls(slides)}</div>` : ''}
    </div>
  </section>

  <section class="section">
    <div class="wrap about-grid">
      <p class="eyebrow reveal"><span class="num">00</span>${t('home.about')}</p>
      <div class="lead-xl reveal">${md(site.descripcion)}</div>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap">
      ${sectionHead('01', t('home.research'), t('home.linesTitle'), { href: 'research.html', text: t('home.linesAll') })}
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
          : empty(t('empty.lines'), 'lineas')
      }
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${sectionHead('02', t('home.projects'), t('home.projectsTitle'), { href: 'projects.html', text: t('home.projectsAll') })}
      ${featured.length ? `<div class="grid cards-3">${featured.map(projectCard).join('')}</div>` : empty(t('empty.projects'), 'proyectos')}
    </div>
  </section>

  <section class="section alt">
    <div class="wrap split">
      <div>
        ${sectionHead('03', t('home.news'), t('home.newsTitle'), { href: 'news.html', text: t('home.newsAll') })}
        ${
          noticias.length
            ? `<div class="grid news-stack">${sortNews(noticias).slice(0, 2).map(newsCard).join('')}</div>`
            : empty(t('empty.news'), 'noticias')
        }
      </div>
      <div>
        ${sectionHead('04', t('home.pubs'), t('home.pubsTitle'), { href: 'publications.html', text: t('home.pubsAll') })}
        ${
          pubs.length
            ? `<div class="pub-list compact">${sortPubs(pubs).slice(0, 4).map((p) => pubItem(p, memberNames(personas))).join('')}</div>`
            : empty(t('empty.pubs'), 'publicaciones')
        }
      </div>
    </div>
  </section>

  <section class="cta-band">
    <div class="wrap cta-inner reveal">
      <div>
        <p class="eyebrow light">${t('home.join')}</p>
        <h2>${esc(site.paginas?.unete?.llamada || t('home.joinTitle'))}</h2>
      </div>
      <a class="btn btn-primary" href="join.html">${t('home.joinCta')} ${icon('arrow')}</a>
    </div>
  </section>`;

  return startCarousel(app.querySelector('.hero'), slides);
}
