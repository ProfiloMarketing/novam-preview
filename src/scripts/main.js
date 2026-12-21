// Novam: motion (Lenis + GSAP ScrollTrigger) and interactive modules. Content is in the HTML; motion only adds to it.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' });

/* ---------- Scroll position rules (see ~/.claude/CLAUDE.md): links open at the top, Back/Forward restore. ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const nav = performance.getEntriesByType('navigation')[0];
const savedY = history.state && typeof history.state.novamY === 'number' ? history.state.novamY : null;
const saveY = () => history.replaceState({ ...(history.state || {}), novamY: window.scrollY }, '');
addEventListener('pagehide', saveY);
let saveT; addEventListener('scroll', () => { clearTimeout(saveT); saveT = setTimeout(saveY, 150); }, { passive: true });

/* ---------- Lenis ---------- */
let lenis = null;
if (motion) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // Anchor links: smooth scroll with header offset.
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    history.pushState({ ...(history.state || {}) }, '', id);
  }));
  // Links to other pages: stop inertia so the next page does not inherit it.
  // Only when this tab really leaves: tel:, WhatsApp, new-tab clicks and downloads must not freeze the page.
  $$('a[href]:not([href^="#"])').forEach((a) => a.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.origin !== location.origin) return;
    lenis.stop();
  }));
  addEventListener('pageshow', (e) => { if (e.persisted) lenis.start(); });
}
const restore = () => {
  const back = nav && nav.type === 'back_forward' && savedY != null;
  const target = back ? savedY : (location.hash ? null : 0);
  if (target == null) return;
  let tries = 0;
  const go = () => {
    ScrollTrigger.refresh();
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max >= target || tries > 30) { lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : scrollTo(0, target); return; }
    tries++; setTimeout(go, 100);
  };
  go();
};

/* ---------- Header ---------- */
const hdr = $('[data-hdr]');
const rib = $('[data-ribbon]');
if (rib) document.documentElement.style.setProperty('--rib', `${rib.offsetHeight}px`);
let lastY = 0;
const syncHeader = () => {
  const y = scrollY;
  if (rib) document.documentElement.style.setProperty('--rib', `${Math.max(0, rib.offsetHeight - y)}px`);
  hdr.classList.toggle('is-solid', y > 10);
  hdr.classList.toggle('is-hidden', y > 300 && y > lastY + 4);
  if (y < lastY - 4 || y <= 40) hdr.classList.remove('is-hidden');
  lastY = y;
};
addEventListener('scroll', syncHeader, { passive: true });
if (lenis) lenis.on('scroll', syncHeader);
syncHeader();

/* ---------- Hero intro: lines rise, the floor plan draws itself, then wipes away to the finished flat ---------- */
const plan = $('[data-plan]');
if (motion && $('.hero')) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.hero h1 .ln > span', { y: 0, duration: 1.3, stagger: 0.12 }, 0.15)
    .to('.hero__lead, .hero__ctas, .proof', { opacity: 1, duration: 1, stagger: 0.1 }, 0.7);
  if (plan) {
    const strokes = $$('path', plan);
    strokes.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    tl.to(strokes, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.08 }, 0.2)
      .to(plan, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.4, ease: 'expo.inOut' }, 2.6)
      .from('[data-hero-photo] img', { scale: 1.25, duration: 2.2, ease: 'expo.out' }, 2.6);
  }
  gsap.to('[data-hero-photo] img', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
} else if (plan) plan.style.display = 'none';

/* ---------- Marquee, faster with scroll speed ---------- */
const mq = $('[data-marquee]');
if (mq && motion) {
  const loop = gsap.to(mq, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: (s) => { const v = Math.min(Math.abs(s.getVelocity()) / 400, 6); gsap.to(loop, { timeScale: 1 + v, duration: 0.2, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2 }); } });
}

/* ---------- Reveals ---------- */
if (motion) {
  ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }) });
}

/* ---------- Gantt: scattered trades snap into one cronoprogramma ---------- */
const gantt = $('[data-gantt]');
if (gantt) {
  const bars = $$('.bar', gantt);
  const state = $('[data-gantt-state]', gantt);
  const end = $('[data-gantt-end]', gantt);
  const setOrdered = (on) => { state.textContent = on ? 'Direzione unica' : 'Senza direzione'; state.style.background = on ? '#141414' : ''; end.textContent = on ? 'Fine: settimana 10, scritta nel cronoprogramma' : 'Fine: settimana 14+'; };
  if (motion) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-gantt-wrap]', start: 'top 18%', end: '+=550', scrub: 0.8, pin: innerWidth > 900, onUpdate: (s) => setOrdered(s.progress > 0.6) } });
    bars.forEach((b, i) => {
      const [bs, bd] = b.dataset.b.split(',').map(Number);
      tl.to(b, { '--s': bs, '--d': bd, duration: 1, ease: 'power3.inOut' }, i * 0.08);
    });
    tl.to(bars, { backgroundColor: '#e2343b', duration: 0.3, stagger: 0.04 }, 0.9);
    // the "Senza regia" state wobbles bars slightly to read as chaos
    bars.forEach((b, i) => gsap.fromTo(b, { x: -4 }, { x: 4, duration: 0.9 + i * 0.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  } else setOrdered(true);
}


/* ---------- Before / after ---------- */
$$('[data-ba]').forEach((ba) => {
  const knob = $('.ba__knob', ba);
  const set = (p) => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', `${p}%`); knob.setAttribute('aria-valuenow', Math.round(p)); };
  let drag = false;
  const move = (e) => { const r = ba.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  ba.addEventListener('pointerdown', (e) => { drag = true; ba.setPointerCapture(e.pointerId); move(e); });
  ba.addEventListener('pointermove', (e) => drag && move(e));
  ba.addEventListener('pointerup', () => (drag = false));
  knob.addEventListener('keydown', (e) => { const v = parseFloat(getComputedStyle(ba).getPropertyValue('--p')); if (e.key === 'ArrowLeft') set(v - 5); if (e.key === 'ArrowRight') set(v + 5); });
  if (ba.hasAttribute('data-scrub') && motion) {
    const o = { p: 92 }; set(92);
    gsap.to(o, { p: 50, ease: 'none', onUpdate: () => !drag && set(o.p), scrollTrigger: { trigger: ba, start: 'top 85%', end: 'center 45%', scrub: 0.6 } });
  }
});

/* ---------- Configurator ---------- */
const calc = $('[data-calc]');
if (calc) {
  const packs = JSON.parse(calc.dataset.packs);
  const types = JSON.parse(calc.dataset.types);
  const range = $('[data-calc-range]', calc);
  const out = { m2: $('[data-calc-m2]', calc), tot: $('[data-calc-tot]', calc), ded: $('[data-calc-ded]', calc), net: $('[data-calc-net]', calc), rate: $('[data-calc-rate]', calc), pname: $('[data-calc-pname]', calc), note: $('[data-calc-note]', calc) };
  const shown = { tot: 60000, ded: 30000, net: 30000, rate: 3000 };
  const state = () => {
    const m2 = +range.value;
    const pk = packs.find((p) => p.id === $('input[name="calc-pack"]:checked', calc).value);
    const ty = types.find((t) => t.id === $('input[name="calc-type"]:checked', calc).value);
    const rate = +$('input[name="calc-ded"]:checked', calc).value;
    const tot = m2 * pk.v; const ded = Math.min(tot, 96000) * rate;
    return { m2, pk, ty, tot, ded, net: tot - ded, rate: ded / 10 };
  };
  const render = () => {
    const s = state();
    out.m2.textContent = s.m2; out.pname.textContent = s.pk.name; out.note.textContent = s.ty.note;
    range.style.setProperty('--fill', `${((s.m2 - 40) / 160) * 100}%`);
    gsap.to(shown, { tot: s.tot, ded: s.ded, net: s.net, rate: s.rate, duration: motion ? 0.7 : 0, ease: 'expo.out', overwrite: true,
      onUpdate: () => { out.tot.textContent = fmt(shown.tot); out.ded.textContent = fmt(shown.ded); out.net.textContent = fmt(shown.net); out.rate.textContent = fmt(shown.rate); } });
    document.dispatchEvent(new CustomEvent('novam:m2', { detail: s.m2 }));
  };
  calc.addEventListener('input', render); render();
  $('[data-calc-send]', calc).addEventListener('click', () => {
    const s = state();
    const f = $('[data-form]'); if (!f) return;
    $('#mq', f).value = s.m2; $('#pacchetto', f).value = s.pk.id;
    const txt = `${s.m2} m² · ${s.pk.name} ${s.pk.v} €/m² · ${s.ty.name} · stima ${fmt(s.tot)} €`;
    $('[data-form-cfg]', f).value = txt; const v = $('[data-form-cfg-view]', f); v.textContent = `Configurazione: ${txt}`; v.hidden = false;
    $('[data-form-kind]', f).value = 'capitolato';
  });
}

/* ---------- Comparator ---------- */
const cmp = $('[data-cmp]');
if (cmp) {
  $('[data-cmp-diff]', cmp).addEventListener('change', (e) => { cmp.classList.toggle('only-diff', e.target.checked); ScrollTrigger.refresh(); });
  document.addEventListener('novam:m2', (e) => {
    $$('[data-cmp-m2]', cmp).forEach((el) => { el.textContent = e.detail; });
    $$('[data-cmp-tot]', cmp).forEach((el) => { el.textContent = `${fmt(e.detail * +el.dataset.cmpTot)} €`; });
  });
}

/* ---------- Comparator on phones: one package at a time ---------- */
const cmpm = $('[data-cmpm]');
if (cmpm) cmpm.addEventListener('change', (e) => { $$('[data-cmpm-pane]', cmpm).forEach((p) => (p.hidden = p.dataset.cmpmPane !== e.target.value)); ScrollTrigger.refresh(); });

/* ---------- Mobile menu ---------- */
const menuBtn = $('[data-menu-btn]');
if (menuBtn) {
  const menu = $('[data-menu]');
  const setMenu = (on) => { menuBtn.setAttribute('aria-expanded', String(on)); menu.hidden = !on; hdr.classList.toggle('is-open', on); };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
}

/* ---------- Map (Leaflet, loaded when the section gets close) ---------- */
const wmap = $('[data-wmap]');
if (wmap) {
  const io = new IntersectionObserver(async (en) => {
    if (!en[0].isIntersecting) return; io.disconnect();
    const [{ default: L }] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
    const pins = JSON.parse(wmap.dataset.pins);
    const box = $('[data-wmap-canvas]', wmap); box.innerHTML = '';
    const map = L.map(box, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView([45.06, 7.62], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, keepBuffer: 4, attribution: '&copy; OpenStreetMap', className: 'osm-dark' }).addTo(map);
    const markers = {};
    pins.forEach((p) => {
      const icon = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
      markers[p.slug] = L.marker([p.lat, p.lng], { icon, title: p.name }).addTo(map)
        .bindPopup(`${p.cover ? `<img src="${p.cover}" alt="">` : ''}<p><strong>${p.name}</strong><br>${p.zone}<br><a href="${p.url}">Apri la scheda</a></p>`);
    });
    const fixMap = () => map.invalidateSize();
    map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])).pad(0.18));
    requestAnimationFrame(fixMap);
    setTimeout(fixMap, 350);
    new ResizeObserver(fixMap).observe(box);
    map.on('moveend', fixMap);
    $$('[data-wmap-item]', wmap).forEach((b) => b.addEventListener('click', () => {
      const m = markers[b.dataset.wmapItem]; if (!m) return;
      $$('[data-wmap-item]', wmap).forEach((x) => x.classList.toggle('is-on', x === b));
      map.flyTo(m.getLatLng(), 15, { duration: 1.1 }); setTimeout(() => { fixMap(); m.openPopup(); }, 850);
    }));
  }, { rootMargin: '400px' });
  io.observe(wmap);
}
$$('[data-visit]').forEach((a) => a.addEventListener('click', () => { const k = $('[data-form-kind]'); if (k) k.value = 'visita-cantiere'; }));

/* ---------- X-ray (animated point-cloud canvas + laser curtain + filter modes) ---------- */
const xr = $('[data-xr]');
if (xr) {
  const stage = $('[data-xr-stage]', xr);
  const canvas = $('[data-xr-canvas]', xr);
  const handle = $('[data-xr-handle]', xr);
  const statusEl = $('[data-xr-status]', xr);
  const ctx = canvas ? canvas.getContext('2d') : null;
  let mode = 'scan';
  let scanPct = 56;
  let dragging = false;
  let autoSweep = motion;
  let dir = 1;
  let inView = false;
  let pts = [];

  const buildPts = (w, h) => {
    pts = [];
    for (let i = 0; i < 820; i++) {
      const r = Math.random();
      let x, y, c, sz;
      if (r < 0.34) { x = Math.random() * w; y = h * (0.72 + Math.random() * 0.28); c = '72,213,151'; sz = 1.1 + Math.random(); }
      else if (r < 0.64) { x = w * (0.08 + Math.random() * 0.42); y = h * (0.14 + Math.random() * 0.64); c = Math.random() < 0.35 ? '245,185,66' : '87,199,255'; sz = 1 + Math.random() * 1.1; }
      else if (r < 0.88) { x = w * (0.38 + Math.random() * 0.54); y = h * (0.24 + Math.random() * 0.54); c = Math.random() < 0.3 ? '255,107,107' : '87,199,255'; sz = 1 + Math.random() * 1.1; }
      else { x = Math.random() * w; y = h * (0.05 + Math.random() * 0.2); c = '226,52,59'; sz = 1 + Math.random(); }
      pts.push({ x, y, c, sz, ph: Math.random() * Math.PI * 2 });
    }
  };
  const resizeXr = () => {
    if (!canvas || !ctx) return;
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(r.width * dpr));
    canvas.height = Math.max(1, Math.floor(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildPts(r.width, r.height);
  };
  const setScan = (p) => {
    scanPct = Math.max(6, Math.min(94, p));
    stage.style.setProperty('--scan-x', `${scanPct.toFixed(2)}%`);
    if (handle) handle.setAttribute('aria-valuenow', String(Math.round(scanPct)));
  };
  let lastT = 0;
  const drawXr = (t) => {
    if (!inView || !canvas || !ctx) return;
    const dt = Math.min(40, t - lastT || 16); lastT = t;
    if (autoSweep && mode === 'scan' && !dragging) {
      scanPct += dir * (dt * 0.01);
      if (scanPct >= 82) dir = -1;
      if (scanPct <= 22) dir = 1;
      setScan(scanPct);
    }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(87,199,255,0.07)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 42) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 0; gy < h; gy += 42) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
    const bx = (scanPct / 100) * w;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const boost = Math.max(0, 1 - Math.abs(p.x - bx) / 90);
      const a = 0.2 + 0.22 * Math.sin(t * 0.002 + p.ph) + boost * 0.55;
      ctx.fillStyle = `rgba(${p.c},${Math.min(0.95, a).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.sz + boost, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(drawXr);
  };
  new IntersectionObserver((en) => {
    inView = en[0].isIntersecting;
    if (inView) { resizeXr(); lastT = performance.now(); requestAnimationFrame(drawXr); }
  }, { rootMargin: '120px' }).observe(stage);
  new ResizeObserver(resizeXr).observe(stage);

  if (handle) {
    const move = (cx) => { const r = stage.getBoundingClientRect(); setScan(((cx - r.left) / r.width) * 100); };
    handle.addEventListener('pointerdown', (e) => { dragging = true; autoSweep = false; handle.setPointerCapture(e.pointerId); move(e.clientX); });
    handle.addEventListener('pointermove', (e) => dragging && move(e.clientX));
    handle.addEventListener('pointerup', () => (dragging = false));
    handle.addEventListener('keydown', (e) => { autoSweep = false; if (e.key === 'ArrowLeft') setScan(scanPct - 5); if (e.key === 'ArrowRight') setScan(scanPct + 5); });
  }

  const LABELS = { scan: 'VISTA: SCHEMA', el: 'VISTA: SOLO ELETTRICO', water: 'VISTA: IDRAULICO E GUAINE', off: 'VISTA: CASA FINITA' };
  const setMode = (m) => {
    mode = m;
    xr.classList.remove('is-off', 'is-full', 'is-el', 'is-water');
    if (m === 'off') xr.classList.add('is-off');
    else if (m === 'el') xr.classList.add('is-full', 'is-el');
    else if (m === 'water') xr.classList.add('is-full', 'is-water');
    else { autoSweep = false; setScan(58); }
    $$('[data-xr-mode]', xr).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.xrMode === m)));
    if (statusEl) statusEl.textContent = LABELS[m] || '';
  };
  $$('[data-xr-mode]', xr).forEach((b) => b.addEventListener('click', () => setMode(b.dataset.xrMode)));

  const SPOT_X = [32, 72, 56, 66, 92];
  const pick = (i) => {
    $$('[data-xr-item]', xr).forEach((li) => li.classList.toggle('is-on', li.dataset.xrItem === String(i)));
    $$('.xr__spot', xr).forEach((s) => s.classList.toggle('is-on', s.dataset.xrSpot === String(i)));
    if (mode === 'scan') { autoSweep = false; setScan(SPOT_X[Number(i)] || 60); }
  };
  $$('[data-xr-spot]', xr).forEach((b) => b.addEventListener('click', () => pick(b.dataset.xrSpot)));
  setScan(56);
}

/* ---------- Six Fears -> Six Written Rules ---------- */
$$('[data-fear]').forEach((card) => {
  card.addEventListener('click', () => {
    const open = card.getAttribute('aria-pressed') === 'true';
    card.setAttribute('aria-pressed', String(!open));
    const tag = $('[data-fear-tag]', card);
    const cta = $('[data-fear-cta]', card);
    if (tag) tag.textContent = open ? 'Dubbio' : 'Regola Novam';
    if (cta) cta.textContent = open ? 'Apri la regola Novam' : 'Torna al dubbio';
  });
});

/* ---------- SAL Payment Milestones ---------- */
const sal = $('[data-sal]');
if (sal) {
  const btns = $$('[data-sal-btn]', sal);
  const panes = $$('[data-sal-pane]', sal);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
    panes.forEach((p, k) => (p.hidden = k !== i));
  }));
}

/* ---------- Diary (clickable without scroll-pin overlap) ---------- */
const diary = $('[data-diary]');
if (diary) {
  const btns = $$('[data-diary-step]', diary);
  const show = (i) => {
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    $$('[data-diary-pane]', diary).forEach((p, k) => (p.hidden = k !== i));
    const pct = $('[data-diary-step="' + i + '"] i', diary).style.getPropertyValue('--p');
    $('[data-diary-pct]', diary).textContent = pct; $('[data-diary-bar]', diary).style.setProperty('--p', pct);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
}

/* ---------- Cosa non facciamo: strike-through on scroll ---------- */
if (motion) {
  $$('[data-strike] span').forEach((s, i) => gsap.to(s, { '--k': 1, duration: 0.8, ease: 'expo.inOut', delay: i * 0.12, scrollTrigger: { trigger: '.nd__list', start: 'top 70%' } }));
}

/* ---------- Form (preview: no send) ---------- */
const form = $('[data-form]');
if (form) form.addEventListener('submit', (e) => { e.preventDefault(); const m = $('[data-form-msg]', form); m.hidden = false; });

/* ---------- Ready ---------- */
addEventListener('load', () => { ScrollTrigger.refresh(); restore(); });
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
