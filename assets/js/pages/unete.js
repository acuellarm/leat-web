import { getCollection, esc, md, icon, pageHead, empty, fmtDate, setTitle } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.unete || {};
  setTitle(site, cfg.titulo || 'Únete');
  const ofertas = await getCollection('ofertas');
  const hoy = new Date().toISOString().slice(0, 10);
  const abierta = (o) => o.abierta !== false && (!o.plazo || o.plazo >= hoy);
  const sorted = [...ofertas].sort((a, b) => abierta(b) - abierta(a) || String(b.publicada || '').localeCompare(String(a.publicada || '')));

  const card = (o) => `<article class="offer reveal${abierta(o) ? '' : ' closed'}">
    <div class="offer-head">
      <span class="tag">${esc(o.tipo || 'Oferta')}</span>
      <span class="badge ${abierta(o) ? 'status-activo' : 'status-finalizado'}">${abierta(o) ? 'Abierta' : 'Cerrada'}</span>
    </div>
    <h3>${esc(o.titulo)}</h3>
    <div class="prose">${md(o.descripcion)}</div>
    <div class="offer-foot">
      ${o.plazo ? `<span class="small muted">${icon('calendar')} Plazo: ${esc(fmtDate(o.plazo))}</span>` : '<span></span>'}
      ${
        abierta(o) && (o.enlace || o.contacto || site.email)
          ? `<a class="link-arrow" href="${esc(o.enlace || `mailto:${o.contacto || site.email}?subject=${encodeURIComponent(o.titulo || '')}`)}">${o.enlace ? 'Ver convocatoria' : 'Contactar'} ${icon('arrow')}</a>`
          : ''
      }
    </div>
  </article>`;

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Únete', title: cfg.titulo || 'Trabaja con nosotros', intro: cfg.intro, seed: 'unete' })}
    <section class="section"><div class="wrap">
      ${sorted.length ? `<div class="grid cards-2">${sorted.map(card).join('')}</div>` : empty('Ahora mismo no hay ofertas publicadas.', 'ofertas')}
      ${
        cfg.candidatura
          ? `<div class="callout reveal">${icon('mail')}<div class="prose">${md(cfg.candidatura)}</div></div>`
          : ''
      }
    </div></section>`;
}
