import { icon, setTitle } from '../core.js';

export default async function (app, site) {
  setTitle(site, 'Página no encontrada');
  app.innerHTML = `<section class="section"><div class="wrap narrow center">
    <p class="mono big-code">404</p>
    <h1>Esta página se ha salido de la órbita</h1>
    <p class="muted">La dirección no existe o ha cambiado.</p>
    <p><a class="btn btn-primary" href="index.html">${icon('arrow-left')} Volver al inicio</a></p>
  </div></section>`;
}
