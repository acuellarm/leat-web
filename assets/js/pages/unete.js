import { getCollection, esc, md, icon, pageHead, empty, fmtDate, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.unete || {};
  setTitle(site, cfg.titulo || t('page.join.eyebrow'));
  const ofertas = await getCollection('ofertas');
  const hoy = new Date().toISOString().slice(0, 10);
  const abierta = (o) => o.abierta !== false && (!o.plazo || o.plazo >= hoy);
  const sorted = [...ofertas].sort((a, b) => abierta(b) - abierta(a) || String(b.publicada || '').localeCompare(String(a.publicada || '')));

  const card = (o) => `<article class="offer reveal${abierta(o) ? '' : ' closed'}">
    <div class="offer-head">
      <span class="tag">${esc(o.tipo || t('offer.default'))}</span>
      <span class="badge ${abierta(o) ? 'status-activo' : 'status-finalizado'}">${abierta(o) ? t('offer.open') : t('offer.closed')}</span>
    </div>
    <h3>${esc(o.titulo)}</h3>
    <div class="prose">${md(o.descripcion)}</div>
    <div class="offer-foot">
      ${o.plazo ? `<span class="small muted">${icon('calendar')} ${t('offer.deadline')}: ${esc(fmtDate(o.plazo))}</span>` : '<span></span>'}
      ${
        abierta(o) && (o.enlace || o.contacto || site.email)
          ? `<a class="link-arrow" href="${esc(o.enlace || `mailto:${o.contacto || site.email}?subject=${encodeURIComponent(o.titulo || '')}`)}">${o.enlace ? t('offer.call') : t('offer.contact')} ${icon('arrow')}</a>`
          : ''
      }
    </div>
  </article>`;

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.join.eyebrow'), title: cfg.titulo || t('page.join.title'), intro: cfg.intro, seed: 'unete' })}
    <section class="section"><div class="wrap">
      ${sorted.length ? `<div class="grid cards-2">${sorted.map(card).join('')}</div>` : empty(t('empty.offers'), 'ofertas')}
      ${
        cfg.candidatura
          ? `<div class="callout reveal">${icon('mail')}<div class="prose">${md(cfg.candidatura)}</div></div>`
          : ''
      }
    </div></section>`;
}
