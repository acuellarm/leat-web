// ---------------------------------------------------------------------------
// Animación del hero: partículas advectadas por el flujo potencial alrededor
// de un perfil de Joukowski con condición de Kutta. El ratón cambia el
// ángulo de ataque. Respeta "prefers-reduced-motion".
// ---------------------------------------------------------------------------

const C = 1; // parámetro de la transformación z = ζ + C²/ζ
const MU = [-0.09, 0.075]; // centro del círculo → espesor y curvatura
const R = Math.hypot(C - MU[0], MU[1]);
const BETA = Math.atan2(MU[1], C - MU[0]);

// Aritmética compleja mínima con pares [re, im]
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const expi = (t) => [Math.cos(t), Math.sin(t)];
const csqrt = (a) => {
  const r = Math.hypot(a[0], a[1]);
  return [Math.sqrt((r + a[0]) / 2), (a[1] < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (r - a[0]) / 2))];
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Velocidad (u, v) en el plano físico z para ángulo de ataque `a` (U∞ = 1). */
function velocity(z, a) {
  const s = csqrt(sub(mul(z, z), [4 * C * C, 0]));
  let zeta = [(z[0] + s[0]) / 2, (z[1] + s[1]) / 2];
  const alt = [(z[0] - s[0]) / 2, (z[1] - s[1]) / 2];
  if (dist(alt, MU) > dist(zeta, MU)) zeta = alt;
  const zp = sub(zeta, MU);
  if (Math.hypot(zp[0], zp[1]) < R * 1.002) return null; // dentro del perfil
  const gamma = 4 * Math.PI * R * Math.sin(a + BETA); // condición de Kutta
  let W = sub(expi(-a), div(mul([R * R, 0], expi(a)), mul(zp, zp)));
  W = add(W, div([0, gamma / (2 * Math.PI)], zp));
  const J = sub([1, 0], div([C * C, 0], mul(zeta, zeta)));
  if (Math.hypot(J[0], J[1]) < 1e-3) return null;
  const dwdz = div(W, J);
  return [dwdz[0], -dwdz[1]];
}

// Contorno del perfil en el plano físico
const AIRFOIL = Array.from({ length: 160 }, (_, i) => {
  const t = (i / 160) * Math.PI * 2;
  const zeta = [MU[0] + R * Math.cos(t), MU[1] + R * Math.sin(t)];
  return add(zeta, div([C * C, 0], zeta));
});
const xs = AIRFOIL.map((p) => p[0]);
const CHORD = Math.max(...xs) - Math.min(...xs);

const COLORS = ['rgba(98,128,214,.30)', 'rgba(126,160,255,.48)', 'rgba(170,205,255,.70)', 'rgba(255,122,74,.85)'];

export function startFlow(canvas, { onAlpha } = {}) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, s, cx, cy, particles = [], raf = 0, visible = true;
  let alpha = (6 * Math.PI) / 180, target = alpha, frame = 0;

  const rot = (z, a) => [z[0] * Math.cos(a) + z[1] * Math.sin(a), -z[0] * Math.sin(a) + z[1] * Math.cos(a)];
  const toScreen = (z) => {
    const d = rot(z, alpha); // gira para que la corriente libre sea horizontal
    return [cx + d[0] * s, cy - d[1] * s];
  };
  const fromScreen = (px, py) => {
    const d = [(px - cx) / s, (cy - py) / s];
    return rot(d, -alpha);
  };

  function spawn(p, anywhere) {
    const px = anywhere ? Math.random() * w : -Math.random() * 40;
    p.z = fromScreen(px, Math.random() * h);
    p.age = 0;
    p.life = 180 + Math.random() * 320;
    return p;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = w > 900;
    s = wide ? Math.min(w * 0.095, h * 0.3) : Math.min(w * 0.19, h * 0.2);
    cx = wide ? w * 0.68 : w * 0.58;
    cy = wide ? h * 0.46 : h * 0.7;
    const n = Math.min(1400, Math.round((w * h) / 1300));
    particles = Array.from({ length: n }, () => spawn({}, true));
    ctx.clearRect(0, 0, w, h);
    if (reduce) drawStatic();
  }

  function drawAirfoil() {
    ctx.beginPath();
    AIRFOIL.forEach((p, i) => {
      const [x, y] = toScreen(p);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = '#05070d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,230,255,.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function bucket(v) {
    const sp = Math.hypot(v[0], v[1]);
    return sp < 0.85 ? 0 : sp < 1.15 ? 1 : sp < 1.45 ? 2 : 3;
  }

  function step() {
    alpha += (target - alpha) * 0.04;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.075)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';

    const dt = 2.1 / s;
    const paths = COLORS.map(() => new Path2D());
    for (const p of particles) {
      const v = velocity(p.z, alpha);
      if (!v) { spawn(p); continue; }
      let [u, vv] = v;
      const sp = Math.hypot(u, vv);
      if (sp > 3) { u *= 3 / sp; vv *= 3 / sp; }
      const a = toScreen(p.z);
      p.z = [p.z[0] + u * dt, p.z[1] + vv * dt];
      const b = toScreen(p.z);
      const path = paths[bucket(v)];
      path.moveTo(a[0], a[1]);
      path.lineTo(b[0], b[1]);
      if (++p.age > p.life || b[0] > w + 20 || b[1] < -40 || b[1] > h + 40) spawn(p);
    }
    ctx.lineWidth = 1;
    paths.forEach((path, i) => {
      ctx.strokeStyle = COLORS[i];
      ctx.stroke(path);
    });
    drawAirfoil();
    if (onAlpha && frame++ % 12 === 0) onAlpha(alpha, (8 * Math.PI * R * Math.sin(alpha + BETA)) / CHORD);
  }

  function drawStatic() {
    ctx.lineWidth = 1;
    for (let i = 0; i < 46; i++) {
      let z = fromScreen(-10, ((i + 0.5) * h) / 46);
      ctx.beginPath();
      let [x, y] = toScreen(z);
      ctx.moveTo(x, y);
      for (let k = 0; k < 2500; k++) {
        const v = velocity(z, alpha);
        if (!v) break;
        z = [z[0] + v[0] * (1.5 / s), z[1] + v[1] * (1.5 / s)];
        [x, y] = toScreen(z);
        ctx.lineTo(x, y);
        if (x > w + 10) break;
      }
      ctx.strokeStyle = COLORS[1];
      ctx.stroke();
    }
    drawAirfoil();
    onAlpha?.(alpha, (8 * Math.PI * R * Math.sin(alpha + BETA)) / CHORD);
  }

  function loop() {
    if (visible && !document.hidden) step();
    raf = requestAnimationFrame(loop);
  }

  resize();
  new ResizeObserver(() => {
    if (Math.abs(canvas.clientWidth - w) > 2 || Math.abs(canvas.clientHeight - h) > 60) resize();
  }).observe(canvas);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  if (!reduce) {
    const host = canvas.parentElement;
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      const t = 1 - (e.clientY - r.top) / r.height; // arriba → más ángulo
      target = ((1 + t * 11) * Math.PI) / 180;
    });
    host.addEventListener('pointerleave', () => (target = (6 * Math.PI) / 180));
    loop();
  }
  return () => cancelAnimationFrame(raf);
}
