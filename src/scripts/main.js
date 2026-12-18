// Novam: motion (Lenis + GSAP ScrollTrigger) and interactive modules. Content is in the HTML; motion only adds to it.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => Math.round(n).toLocaleString('it-IT');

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
  $$('a[href]:not([href^="#"])').forEach((a) => a.addEventListener('click', () => lenis.stop()));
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
addEventListener('scroll', () => {
  const y = scrollY;
  if (rib) document.documentElement.style.setProperty('--rib', `${Math.max(0, rib.offsetHeight - y)}px`);
  hdr.classList.toggle('is-solid', y > 40);
  hdr.classList.toggle('is-hidden', y > 300 && y > lastY + 4);
  if (y < lastY - 4) hdr.classList.remove('is-hidden');
  lastY = y;
}, { passive: true });

/* ---------- Hero intro: lines rise, the floor plan draws itself, then wipes away to the finished flat ---------- */
const plan = $('[data-plan]');
if (motion) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.hero h1 .ln > span', { y: 0, duration: 1.3, stagger: 0.12 }, 0.15)
    .to('.hero__lead, .hero__ctas, .proof', { opacity: 1, duration: 1, stagger: 0.1 }, 0.7);
  if (plan) {
    const strokes = $$('path', plan);
    strokes.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    gsap.set($$('text', plan), { opacity: 0 });
    tl.to(strokes, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.08 }, 0.2)
      .to($$('text', plan), { opacity: 1, duration: 0.6, stagger: 0.05 }, 1.2)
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
  const setOrdered = (on) => { state.textContent = on ? 'Con la regia di Lino' : 'Senza regia'; state.style.background = on ? '#141414' : ''; end.textContent = on ? 'Fine: settimana 10, scritta nel cronoprogramma' : 'Fine: settimana 14+'; };
  if (motion) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-gantt-wrap]', start: 'top 18%', end: '+=900', scrub: 0.8, pin: innerWidth > 900, onUpdate: (s) => setOrdered(s.progress > 0.6) } });
    bars.forEach((b, i) => {
      const [bs, bd] = b.dataset.b.split(',').map(Number);
      tl.to(b, { '--s': bs, '--d': bd, duration: 1, ease: 'power3.inOut' }, i * 0.08);
    });
    tl.to(bars, { backgroundColor: '#e2343b', duration: 0.3, stagger: 0.04 }, 0.9);
    // the "Senza regia" state wobbles bars slightly to read as chaos
    bars.forEach((b, i) => gsap.fromTo(b, { x: -4 }, { x: 4, duration: 0.9 + i * 0.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  } else setOrdered(true);
}


/* ---------- Method: pinned horizontal track ---------- */
const track = $('[data-method-track]');
if (track && motion) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '[data-method]', start: 'top top', end: () => `+=${dist()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true } });
    gsap.to('[data-method-bar]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-method]', start: 'top top', end: () => `+=${dist()}`, scrub: true } });
  });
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
    $('[data-cmp-m2]', cmp).textContent = e.detail;
    $$('[data-cmp-tot]', cmp).forEach((el) => { el.textContent = `${fmt(e.detail * +el.dataset.cmpTot)} €`; });
  });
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
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap', className: 'osm-dark' }).addTo(map);
    const markers = {};
    pins.forEach((p) => {
      const icon = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
      markers[p.slug] = L.marker([p.lat, p.lng], { icon, title: p.name }).addTo(map)
        .bindPopup(`${p.cover ? `<img src="${p.cover}" alt="">` : ''}<p><strong>${p.name}</strong><br>${p.zone}</p>`);
    });
    map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])).pad(0.15));
    $$('[data-wmap-item]', wmap).forEach((b) => b.addEventListener('click', () => {
      const m = markers[b.dataset.wmapItem]; if (!m) return;
      $$('[data-wmap-item]', wmap).forEach((x) => x.classList.toggle('is-on', x === b));
      map.flyTo(m.getLatLng(), 15, { duration: 1.2 }); setTimeout(() => m.openPopup(), 900);
    }));
  }, { rootMargin: '400px' });
  io.observe(wmap);
}
$$('[data-visit]').forEach((a) => a.addEventListener('click', () => { const k = $('[data-form-kind]'); if (k) k.value = 'visita-cantiere'; }));

/* ---------- X-ray ---------- */
const xr = $('[data-xr]');
if (xr) {
  const stage = $('[data-xr-stage]', xr);
  const R = () => Math.max(90, stage.offsetWidth * 0.16);
  let mode = 'lens';
  stage.addEventListener('pointermove', (e) => {
    if (mode !== 'lens') return;
    const r = stage.getBoundingClientRect();
    stage.style.setProperty('--mx', `${e.clientX - r.left}px`); stage.style.setProperty('--my', `${e.clientY - r.top}px`);
    stage.style.setProperty('--rad', `${R()}px`);
  });
  stage.addEventListener('pointerleave', () => mode === 'lens' && stage.style.setProperty('--rad', '0px'));
  const setMode = (m) => { mode = m; xr.classList.toggle('is-full', m === 'full'); xr.classList.toggle('is-off', m === 'off'); $$('[data-xr-mode]', xr).forEach((b) => b.setAttribute('aria-pressed', b.dataset.xrMode === m)); };
  $$('[data-xr-mode]', xr).forEach((b) => b.addEventListener('click', () => setMode(b.dataset.xrMode)));
  if (matchMedia('(hover: none)').matches) setMode('full');
  const pick = (i) => {
    $$('[data-xr-item]', xr).forEach((li) => li.classList.toggle('is-on', li.dataset.xrItem === String(i)));
    $$('.xr__spot', xr).forEach((s) => s.classList.toggle('is-on', s.dataset.xrSpot === String(i)));
    const s = $(`.xr__spot[data-xr-spot="${i}"]`, xr);
    if (s && mode === 'lens') { stage.style.setProperty('--mx', s.style.getPropertyValue('--x')); stage.style.setProperty('--my', s.style.getPropertyValue('--y')); stage.style.setProperty('--rad', `${R()}px`); }
  };
  $$('[data-xr-spot]', xr).forEach((b) => b.addEventListener('click', () => pick(b.dataset.xrSpot)));
  pick(0);
  if (motion) gsap.from('.xr__spot', { scale: 0, duration: 0.8, ease: 'back.out(2)', stagger: 0.12, scrollTrigger: { trigger: xr, start: 'top 70%' } });
}

/* ---------- Diary ---------- */
const diary = $('[data-diary]');
if (diary) {
  const btns = $$('[data-diary-step]', diary);
  const show = (i) => {
    btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $$('[data-diary-pane]', diary).forEach((p, k) => (p.hidden = k !== i));
    const pct = $('[data-diary-step="' + i + '"] i', diary).style.getPropertyValue('--p');
    $('[data-diary-pct]', diary).textContent = pct; $('[data-diary-bar]', diary).style.setProperty('--p', pct);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
  if (motion && innerWidth > 860) {
    ScrollTrigger.create({ trigger: diary, start: 'top 25%', end: '+=1200', pin: true, scrub: true, onUpdate: (s) => { const i = Math.min(btns.length - 1, Math.floor(s.progress * btns.length)); if (btns[i].getAttribute('aria-pressed') !== 'true') show(i); } });
  }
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
