import { getCollection, pageHead, newsCard, empty, sortNews, setTitle } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.noticias || {};
  setTitle(site, cfg.titulo || 'Noticias');
  const noticias = sortNews(await getCollection('noticias'));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Actualidad', title: cfg.titulo || 'Noticias', intro: cfg.intro, seed: 'noticias' })}
    <section class="section"><div class="wrap">
      ${noticias.length ? `<div class="grid cards-3">${noticias.map(newsCard).join('')}</div>` : empty('Todavía no hay noticias.', 'noticias')}
    </div></section>`;
}
