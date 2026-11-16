import { esc, md, icon, pageHead, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.contacto || {};
  setTitle(site, cfg.titulo || t('page.contact.eyebrow'));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.contact.eyebrow'), title: cfg.titulo || t('page.contact.title'), intro: cfg.intro, seed: 'contacto' })}
    <section class="section"><div class="wrap contact-grid">
      <div class="contact-cards">
        ${site.email ? `<a class="contact-card reveal" href="mailto:${esc(site.email)}">${icon('mail')}<span class="eyebrow">${t('contact.email')}</span><strong>${esc(site.email)}</strong></a>` : ''}
        ${site.telefono ? `<a class="contact-card reveal" href="tel:${esc(site.telefono.replace(/\s/g, ''))}">${icon('phone')}<span class="eyebrow">${t('contact.phone')}</span><strong>${esc(site.telefono)}</strong></a>` : ''}
        ${(site.direccion || []).length ? `<div class="contact-card reveal">${icon('pin')}<span class="eyebrow">${t('contact.address')}</span><strong>${site.direccion.map(esc).join('<br>')}</strong></div>` : ''}
        ${cfg.comoLlegar ? `<div class="prose reveal">${md(cfg.comoLlegar)}</div>` : ''}
      </div>
      <div class="map reveal">
        ${
          site.mapaEmbed
            ? `<iframe src="${esc(site.mapaEmbed)}" title="${t('contact.map')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
            : `<div class="map-placeholder">${icon('pin')}<p class="mono small">${t('contact.mapHint')}</p></div>`
        }
      </div>
    </div></section>`;
}
