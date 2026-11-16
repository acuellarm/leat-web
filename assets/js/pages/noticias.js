import { getCollection, pageHead, newsCard, empty, sortNews, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.noticias || {};
  setTitle(site, cfg.titulo || t('page.news.title'));
  const noticias = sortNews(await getCollection('noticias'));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.news.eyebrow'), title: cfg.titulo || t('page.news.title'), intro: cfg.intro, seed: 'noticias' })}
    <section class="section"><div class="wrap">
      ${noticias.length ? `<div class="grid cards-3">${noticias.map(newsCard).join('')}</div>` : empty(t('empty.news'), 'noticias')}
    </div></section>`;
}
