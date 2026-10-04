import { getCollection, esc, md, pageHead, empty, img, cover, sortByOrder, setTitle } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.instalaciones || {};
  setTitle(site, cfg.titulo || 'Instalaciones');
  const items = sortByOrder(await getCollection('instalaciones'));

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Laboratorios', title: cfg.titulo || 'Instalaciones y equipamiento', intro: cfg.intro, seed: 'instalaciones' })}
    <section class="section"><div class="wrap">
      ${
        items.length
          ? `<div class="facility-list">${items
              .map(
                (f, i) => `<article class="facility reveal${i % 2 ? ' flip' : ''}" id="${esc(f.id)}">
                  <div class="facility-media">${f.imagen ? img(f.imagen, f.nombre) : cover(f.id, { lines: 20 })}</div>
                  <div class="facility-body">
                    <p class="eyebrow"><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(f.tipo || 'Instalación')}</p>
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
                    ${f.ubicacion ? `<p class="small muted">Ubicación: ${esc(f.ubicacion)}</p>` : ''}
                  </div>
                </article>`
              )
              .join('')}</div>`
          : empty('Todavía no hay instalaciones.', 'instalaciones')
      }
    </div></section>`;
}
