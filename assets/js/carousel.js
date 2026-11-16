// ---------------------------------------------------------------------------
// carousel.js — carrusel de imágenes/vídeos de la portada (content/carrusel/).
// · Fundido entre diapositivas con zoom lento; barra de progreso por imagen.
// · Se pausa con el botón, al pasar el ratón por los controles, cuando la
//   portada no se ve y cuando la pestaña está oculta.
// · Flechas, teclado (← →) y deslizar con el dedo en móvil.
// · Con "reducir movimiento" activado no avanza solo.
// · Sin imagen ni vídeo, cada diapositiva muestra un marcador de posición.
// ---------------------------------------------------------------------------
import { esc, icon, asset, hash, t } from './core.js';

const DEFAULT_SECONDS = 7;
// Estado que se conserva al repintar la página (cambio de idioma)
let remembered = 0; // diapositiva activa
let rememberedPaused = false; // pausa elegida con el botón

const pad = (n) => String(n).padStart(2, '0');

function media(s, i) {
  const pos = s.posicion ? ` style="object-position:${esc(s.posicion)}"` : '';
  if (s.video) {
    return `<video src="${esc(asset(s.video))}"${s.imagen ? ` poster="${esc(asset(s.imagen))}"` : ''} muted loop playsinline preload="${i === 0 ? 'auto' : 'metadata'}"${pos} aria-label="${esc(s.titulo || '')}"></video>`;
  }
  if (s.imagen) {
    return `<img src="${esc(asset(s.imagen))}" alt="${esc(s.alt || s.titulo || '')}"${i === 0 ? '' : ' loading="lazy"'} decoding="async"${pos}>`;
  }
  // Marcador de posición mientras no haya imagen
  const h = 200 + (hash(s.id) % 60);
  return `<div class="slide-ph" style="--h:${h}">
    <div class="slide-ph-frame">
      <svg class="slide-ph-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>
      <div class="slide-ph-label">
        ${icon('image')}
        <strong class="mono">${esc(t('carousel.ph', pad(i + 1)))}</strong>
        <span class="mono">${esc(t('carousel.phHint'))}</span>
        <span class="mono">content/carrusel/${esc(s.id)}.json</span>
      </div>
    </div>
  </div>`;
}

/** HTML de las diapositivas (recuadro de la derecha de la portada). */
export function carouselSlides(slides) {
  if (!slides.length) return '';
  const start = remembered < slides.length ? remembered : 0;
  return `<div class="hero-slides" id="hero-slides" aria-roledescription="carousel" aria-label="${esc(t('carousel.label'))}">
    ${slides
      .map(
        (s, i) => `<figure class="hero-slide${i === start ? ' is-active' : ''}" aria-roledescription="slide"
          aria-label="${esc(t('carousel.slide', { i: i + 1, n: slides.length }))}"${i === start ? '' : ' aria-hidden="true"'}>${media(s, i)}</figure>`
      )
      .join('')}
  </div>`;
}

/** HTML del pie de foto y los controles. */
export function carouselControls(slides) {
  if (!slides.length) return '';
  const multi = slides.length > 1;
  return `<div class="hero-car">
    <div class="hero-cap">
      <span class="hero-cap-count mono"><b>01</b> / ${pad(slides.length)}</span>
      <div class="hero-cap-text"></div>
    </div>
    ${
      multi
        ? `<div class="hero-ctrl" role="group" aria-label="${esc(t('carousel.label'))}">
            <button type="button" class="car-btn" data-car="prev" aria-controls="hero-slides" aria-label="${esc(t('carousel.prev'))}">${icon('arrow-left')}</button>
            <div class="car-dots">${slides
              .map((_, i) => `<button type="button" class="car-dot" data-car="${i}" aria-controls="hero-slides" aria-label="${esc(t('carousel.goto', i + 1))}"><span class="fill"></span></button>`)
              .join('')}</div>
            <button type="button" class="car-btn" data-car="next" aria-controls="hero-slides" aria-label="${esc(t('carousel.next'))}">${icon('arrow')}</button>
            <button type="button" class="car-btn" data-car="toggle" aria-label="${esc(t('carousel.pause'))}">${icon('pause', 'i-pause')}${icon('play', 'i-play')}</button>
          </div>`
        : ''
    }
  </div>`;
}

/** Activa el carrusel dentro de `hero`. Devuelve una función para detenerlo. */
export function startCarousel(hero, slides) {
  const figs = [...hero.querySelectorAll('.hero-slide')];
  if (!figs.length) return () => {};
  const dots = [...hero.querySelectorAll('.car-dot')];
  const count = hero.querySelector('.hero-cap-count b');
  const capText = hero.querySelector('.hero-cap-text');
  const toggle = hero.querySelector('[data-car="toggle"]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = Math.max(0, figs.findIndex((f) => f.classList.contains('is-active')));

  const caption = (s) => {
    const title = s.titulo ? (s.enlace ? `<a href="${esc(s.enlace)}">${esc(s.titulo)}</a>` : `<strong>${esc(s.titulo)}</strong>`) : '';
    capText.innerHTML = `${title}${s.texto ? `<span>${esc(s.texto)}</span>` : ''}${s.credito ? `<small>${esc(s.credito)}</small>` : ''}`;
  };

  function show(i) {
    index = (i + figs.length) % figs.length;
    remembered = index;
    figs.forEach((f, k) => {
      const on = k === index;
      f.classList.toggle('is-active', on);
      f.toggleAttribute('aria-hidden', !on);
      const v = f.querySelector('video');
      if (v) on ? v.play().catch(() => {}) : v.pause();
    });
    dots.forEach((d, k) => {
      d.classList.toggle('is-active', k === index);
      d.toggleAttribute('aria-current', k === index);
    });
    const secs = Number(slides[index].duracion) || DEFAULT_SECONDS;
    hero.style.setProperty('--car-dur', `${secs}s`);
    count.textContent = pad(index + 1);
    caption(slides[index]);
    elapsed = 0;
    dots.forEach((d) => (d.querySelector('.fill').style.width = '0'));
  }

  // Temporizador: avanza solo si no está en pausa (botón), retenido (ratón o foco
  // sobre los controles) ni fuera de pantalla. También mueve la barra de progreso.
  let elapsed = 0;
  let last = performance.now();
  const running = () =>
    figs.length > 1 && !['is-paused', 'is-hold', 'is-offscreen'].some((c) => hero.classList.contains(c));
  function tick() {
    const now = performance.now();
    const dt = Math.min(200, now - last); // evita saltos al volver a la pestaña
    last = now;
    if (running()) elapsed += dt;
    const dur = (Number(slides[index].duracion) || DEFAULT_SECONDS) * 1000;
    const fill = dots[index]?.querySelector('.fill');
    if (fill) fill.style.width = `${Math.min(100, (elapsed / dur) * 100)}%`;
    if (elapsed >= dur) show(index + 1);
  }

  const setPaused = (p, remember = true) => {
    hero.classList.toggle('is-paused', p);
    toggle?.setAttribute('aria-label', t(p ? 'carousel.play' : 'carousel.pause'));
    toggle?.setAttribute('aria-pressed', String(p));
    if (remember) rememberedPaused = p;
  };
  const hold = (h) => hero.classList.toggle('is-hold', h);

  hero.querySelector('.hero-ctrl')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-car]');
    if (!b) return;
    const a = b.dataset.car;
    if (a === 'prev') show(index - 1);
    else if (a === 'next') show(index + 1);
    else if (a === 'toggle') setPaused(!hero.classList.contains('is-paused'));
    else show(Number(a));
  });

  const ctrl = hero.querySelector('.hero-car');
  ctrl?.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hold(true));
  ctrl?.addEventListener('pointerleave', () => hold(false));
  ctrl?.addEventListener('focusin', () => hold(true));
  ctrl?.addEventListener('focusout', () => hold(false));
  ctrl?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Deslizar con el dedo
  let x0 = null;
  const down = (e) => {
    if (e.pointerType !== 'mouse' && !e.target.closest('a, button')) x0 = e.clientX;
  };
  const up = (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  };
  hero.addEventListener('pointerdown', down);
  hero.addEventListener('pointerup', up);

  // Pausar fuera de pantalla o con la pestaña oculta
  const io = new IntersectionObserver(([en]) => hero.classList.toggle('is-offscreen', !en.isIntersecting));
  io.observe(hero);
  const onVis = () => hero.classList.toggle('is-offscreen', document.hidden);
  document.addEventListener('visibilitychange', onVis);

  setPaused(reduce || figs.length < 2 || rememberedPaused, false);
  show(index);
  const timer = setInterval(tick, 50);

  return () => {
    clearInterval(timer);
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    figs.forEach((f) => f.querySelector('video')?.pause());
  };
}
