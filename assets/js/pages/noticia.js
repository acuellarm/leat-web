import { getCollection, param, esc, md, icon, img, cover, link, notFound, fmtDate, sortNews, newsCard, setTitle, t } from '../core.js';

export default async function (app, site) {
  const id = param('id');
  const noticias = sortNews(await getCollection('noticias'));
  const n = noticias.find((x) => x.id === id);
  if (!n) {
    setTitle(site, t('nf.news'));
    app.innerHTML = notFound(t('nf.news'), 'news.html');
    return;
  }
  setTitle(site, n.titulo);
  const otras = noticias.filter((x) => x.id !== id).slice(0, 3);
  // Proyecto relacionado: se muestra su acrónimo (o el título), no el id del fichero.
  const proy = n.proyecto ? (await getCollection('proyectos')).find((x) => x.id === n.proyecto) : null;

  app.innerHTML = `
  <article>
    <section class="detail-hero">
      <div class="detail-hero-art">${n.imagen ? img(n.imagen, n.titulo) : cover(n.id, { lines: 26 })}</div>
      <div class="wrap">
        <a class="back-link" href="news.html">${icon('arrow-left')} ${t('news.back')}</a>
        <p class="eyebrow light">${icon('calendar')} ${esc(fmtDate(n.fecha))}</p>
        <h1>${esc(n.titulo)}</h1>
        ${n.resumen ? `<p class="hero-lead">${esc(n.resumen)}</p>` : ''}
      </div>
    </section>
    <section class="section"><div class="wrap narrow">
      <div class="prose lg">${md(n.cuerpo)}</div>
      ${n.etiquetas?.length ? `<div class="chips static">${n.etiquetas.map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}</div>` : ''}
      ${n.enlace ? `<p><a class="btn" href="${esc(n.enlace)}" target="_blank" rel="noopener">${t('news.more')} ${icon('external')}</a></p>` : ''}
      ${n.proyecto ? `<p class="small muted">${t('news.related')}: <a href="${link.proyecto(n.proyecto)}">${esc(proy?.acronimo || proy?.titulo || n.proyecto)}</a></p>` : ''}
    </div></section>
  </article>
  ${
    otras.length
      ? `<section class="section alt"><div class="wrap"><h2 class="h-sub first">${t('news.others')}</h2><div class="grid cards-3">${otras.map(newsCard).join('')}</div></div></section>`
      : ''
  }`;
}
