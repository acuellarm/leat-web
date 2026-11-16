import { getCollection, esc, md, pageHead, empty, img, cover, sortByOrder, setTitle, t } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.instalaciones || {};
  setTitle(site, cfg.titulo || t('page.facilities.title'));
  const items = sortByOrder(await getCollection('instalaciones'));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || t('page.facilities.eyebrow'), title: cfg.titulo || t('page.facilities.title'), intro: cfg.intro, seed: 'instalaciones' })}
    <section class="section"><div class="wrap">
      ${
        items.length
          ? `<div class="facility-list">${items
              .map(
                (f, i) => `<article class="facility reveal${i % 2 ? ' flip' : ''}" id="${esc(f.id)}">
                  <div class="facility-media">${f.imagen ? img(f.imagen, f.nombre) : cover(f.id, { lines: 20 })}</div>
                  <div class="facility-body">
                    <p class="eyebrow"><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(f.tipo || t('facility.default'))}</p>
                    <h2>${esc(f.nombre)}</h2>
                    ${f.resumen ? `<p class="lead">${esc(f.resumen)}</p>` : ''}
                    <div class="prose">${md(f.descripcion)}</div>
                    ${
                      f.especificaciones?.length
                        ? `<dl class="specs">${f.especificaciones
                            .map((s) => `<div><dt>${esc(s.nombre)}</dt><dd class="mono">${esc(s.valor)}</dd></div>`)
                            .join('')}</dl>`
                        : ''
                    }
                    ${f.ubicacion ? `<p class="small muted">${t('facility.location')}: ${esc(f.ubicacion)}</p>` : ''}
                  </div>
                </article>`
              )
              .join('')}</div>`
          : empty(t('empty.facilities'), 'instalaciones')
      }
    </div></section>`;
}
