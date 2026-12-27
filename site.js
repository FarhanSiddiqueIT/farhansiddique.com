{
document.documentElement.classList.add('js');
const byId = id => document.getElementById(id);

/* menu */
const menuBtn = byId('menuBtn'), nav = byId('nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) nav.setAttribute('data-open', ''); else nav.removeAttribute('data-open');
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { menuBtn.setAttribute('aria-expanded', 'false'); nav.removeAttribute('data-open'); } });
}

/* reading progress */
const bar = byId('progress');
let ticking = false;
if (bar) addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const h = document.documentElement, k = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${Math.min(1, k)})`; ticking = false;
  });
}, {passive:true});

/* floating check button: shown after the first screen, hidden at the contact band */
const fl = byId('float'), end = byId('contact');
if (fl) {
  let nearEnd = false;
  const upd = () => fl.classList.toggle('off', scrollY < 520 || nearEnd);
  if (end) new IntersectionObserver(es => { es.forEach(e => { nearEnd = e.isIntersecting; }); upd(); }, {threshold:0.05}).observe(end);
  addEventListener('scroll', upd, {passive:true});
  upd();
}

/* count-up for big figures; the final text is always in the HTML first */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
window.fsCount = function (el, text, animate) {
  const m = text.match(/\d[\d,]*(\.\d+)?/);
  if (!m || !animate || reduce.matches) { el.textContent = text; return; }
  const raw = m[0], target = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length, comma = raw.includes(',');
  const pre = text.slice(0, m.index), post = text.slice(m.index + raw.length), t0 = performance.now(), dur = 800;
  const fmt = v => dec ? v.toFixed(dec) : comma ? Math.round(v).toLocaleString('en-GB') : String(Math.round(v));
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; el.textContent = pre + fmt(target * e) + post; if (k < 1) requestAnimationFrame(step); else el.textContent = text; };
  requestAnimationFrame(step);
};
window.fsReduce = reduce;
}
