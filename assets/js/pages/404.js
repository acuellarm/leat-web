import { icon, setTitle, t } from '../core.js';

export default async function (app, site) {
  setTitle(site, t('e404.title'));
  app.innerHTML = `<section class="section"><div class="wrap narrow center">
    <p class="mono big-code">404</p>
    <h1>${t('e404.title')}</h1>
    <p class="muted">${t('e404.text')}</p>
    <p><a class="btn btn-primary" href="index.html">${icon('arrow-left')} ${t('e404.back')}</a></p>
  </div></section>`;
}
