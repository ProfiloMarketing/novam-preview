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
const stageEl = $('[data-stage]');
let lastY = 0;
const syncHeader = () => {
  const y = scrollY;
  if (rib) document.documentElement.style.setProperty('--rib', `${Math.max(0, rib.offsetHeight - y)}px`);
  const overStage = stageEl && stageEl.getBoundingClientRect().bottom > 90;
  hdr.classList.toggle('is-solid', y > 10 && !overStage);
  hdr.classList.toggle('is-glass', y > 10 && !!overStage);
  hdr.classList.toggle('is-hidden', y > 300 && y > lastY + 4);
  if (y < lastY - 4 || y <= 40) hdr.classList.remove('is-hidden');
  lastY = y;
};
addEventListener('scroll', syncHeader, { passive: true });
if (lenis) lenis.on('scroll', syncHeader);
syncHeader();

/* ---------- Reveals ---------- */
if (motion) {
  ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }) });
}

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
